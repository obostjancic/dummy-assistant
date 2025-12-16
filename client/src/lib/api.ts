const API_BASE = '/api';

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

export interface ChatWithMessages extends Chat {
  messages: Message[];
}

export async function fetchChats(): Promise<Chat[]> {
  const response = await fetch(`${API_BASE}/chats`);
  if (!response.ok) throw new Error('Failed to fetch chats');
  return response.json();
}

export async function createChat(title?: string): Promise<Chat> {
  const response = await fetch(`${API_BASE}/chats`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title }),
  });
  if (!response.ok) throw new Error('Failed to create chat');
  return response.json();
}

export async function fetchChat(id: string): Promise<ChatWithMessages> {
  const response = await fetch(`${API_BASE}/chats/${id}`);
  if (!response.ok) throw new Error('Failed to fetch chat');
  return response.json();
}

export async function deleteChat(id: string): Promise<void> {
  const response = await fetch(`${API_BASE}/chats/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) throw new Error('Failed to delete chat');
}
