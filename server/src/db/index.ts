import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

const DATA_DIR = path.join(process.cwd(), 'data');
const CHATS_FILE = path.join(DATA_DIR, 'chats.json');
const MESSAGES_FILE = path.join(DATA_DIR, 'messages.json');

export interface Chat {
  id: string;
  title: string;
  created_at: number;
  updated_at: number;
}

export interface Message {
  id: string;
  chat_id: string;
  role: 'user' | 'assistant';
  content: string;
  tool_invocations: string | null;
  created_at: number;
}

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readChats(): Chat[] {
  ensureDataDir();
  if (!fs.existsSync(CHATS_FILE)) {
    return [];
  }
  return JSON.parse(fs.readFileSync(CHATS_FILE, 'utf-8'));
}

function writeChats(chats: Chat[]): void {
  ensureDataDir();
  fs.writeFileSync(CHATS_FILE, JSON.stringify(chats, null, 2));
}

function readMessages(): Message[] {
  ensureDataDir();
  if (!fs.existsSync(MESSAGES_FILE)) {
    return [];
  }
  return JSON.parse(fs.readFileSync(MESSAGES_FILE, 'utf-8'));
}

function writeMessages(messages: Message[]): void {
  ensureDataDir();
  fs.writeFileSync(MESSAGES_FILE, JSON.stringify(messages, null, 2));
}

export function createChat(title: string): Chat {
  const id = crypto.randomUUID();
  const now = Date.now();
  const chat: Chat = { id, title, created_at: now, updated_at: now };

  const chats = readChats();
  chats.push(chat);
  writeChats(chats);

  return chat;
}

export function getChats(): Chat[] {
  return readChats().sort((a, b) => b.updated_at - a.updated_at);
}

export function getChat(id: string): Chat | undefined {
  return readChats().find(chat => chat.id === id);
}

export function updateChatTitle(id: string, title: string): void {
  const chats = readChats();
  const chat = chats.find(c => c.id === id);
  if (chat) {
    chat.title = title;
    chat.updated_at = Date.now();
    writeChats(chats);
  }
}

export function deleteChat(id: string): void {
  const chats = readChats().filter(c => c.id !== id);
  writeChats(chats);

  const messages = readMessages().filter(m => m.chat_id !== id);
  writeMessages(messages);
}

export function getMessages(chatId: string): Message[] {
  return readMessages()
    .filter(m => m.chat_id === chatId)
    .sort((a, b) => a.created_at - b.created_at);
}

export function createMessage(
  chatId: string,
  role: 'user' | 'assistant',
  content: string,
  toolInvocations?: unknown[]
): Message {
  const id = crypto.randomUUID();
  const now = Date.now();
  const toolInvocationsJson = toolInvocations ? JSON.stringify(toolInvocations) : null;

  const message: Message = {
    id,
    chat_id: chatId,
    role,
    content,
    tool_invocations: toolInvocationsJson,
    created_at: now,
  };

  const messages = readMessages();
  messages.push(message);
  writeMessages(messages);

  // Update chat's updated_at
  const chats = readChats();
  const chat = chats.find(c => c.id === chatId);
  if (chat) {
    chat.updated_at = now;
    writeChats(chats);
  }

  return message;
}
