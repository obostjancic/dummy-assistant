import { Router, Request, Response } from 'express';
import { createChat, getChats, getChat, deleteChat, getMessages, createMessage, updateChatTitle } from '../db/index.js';
import { chat } from '../agent.js';
import { UIMessage, convertToModelMessages } from 'ai';
import { runWithConversationId } from '../instrument.js';

const router: Router = Router();

// List all chats
router.get('/chats', (_req: Request, res: Response) => {
  const chats = getChats();
  res.json(chats);
});

// Create new chat
router.post('/chats', (req: Request, res: Response) => {
  const { title } = req.body;
  const newChat = createChat(title || 'New Chat');
  res.status(201).json(newChat);
});

// Get single chat with messages
router.get('/chats/:id', (req: Request, res: Response) => {
  const chatData = getChat(req.params.id);
  if (!chatData) {
    res.status(404).json({ error: 'Chat not found' });
    return;
  }

  const messages = getMessages(req.params.id);
  res.json({ ...chatData, messages });
});

// Delete chat
router.delete('/chats/:id', (req: Request, res: Response) => {
  const chatData = getChat(req.params.id);
  if (!chatData) {
    res.status(404).json({ error: 'Chat not found' });
    return;
  }

  deleteChat(req.params.id);
  res.status(204).send();
});

// Send message and get streaming response
router.post('/chats/:id/messages', async (req: Request, res: Response) => {
  const chatData = getChat(req.params.id);
  if (!chatData) {
    res.status(404).json({ error: 'Chat not found' });
    return;
  }

  const { messages } = req.body as { messages: UIMessage[] };
  if (!messages || !Array.isArray(messages)) {
    res.status(400).json({ error: 'Messages array required' });
    return;
  }

  // Get the last user message to store
  const lastUserMessage = messages[messages.length - 1];
  if (lastUserMessage && lastUserMessage.role === 'user') {
    // Extract text content from UIMessage parts
    const content = lastUserMessage.parts
      .filter((part): part is { type: 'text'; text: string } => part.type === 'text')
      .map((part) => part.text)
      .join('');

    createMessage(req.params.id, 'user', content);

    // Auto-generate title from first message
    if (chatData.title === 'New Chat') {
      const title = content.length > 50 ? content.substring(0, 50) + '...' : content;
      updateChatTitle(req.params.id, title);
    }
  }

  try {
    // Run AI call within conversation context for Sentry span propagation
    await runWithConversationId(req.params.id, async () => {
      // Convert UIMessage to ModelMessage for the AI SDK
      const modelMessages = convertToModelMessages(messages);
      const result = await chat(modelMessages, req.params.id);
      const response = result.toUIMessageStreamResponse();

      // Copy headers and stream the response
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.setHeader('Transfer-Encoding', 'chunked');

      const reader = response.body?.getReader();
      if (!reader) {
        res.status(500).json({ error: 'Failed to create stream' });
        return;
      }

      let fullContent = '';
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        res.write(chunk);

        // Extract text content from SSE stream (AI SDK v5 format)
        const lines = chunk.split('\n');
        for (const line of lines) {
          if (line.startsWith('data:')) {
            try {
              const data = JSON.parse(line.slice(5).trim());
              // Handle various text delta formats
              if (data.type === 'text' && data.text) {
                fullContent += data.text;
              } else if (data.type === 'text-delta' && data.delta) {
                fullContent += data.delta;
              } else if (data.delta && typeof data.delta === 'string') {
                fullContent += data.delta;
              }
            } catch {
              // Ignore parse errors
            }
          }
        }
      }

      res.end();

      // Store assistant message after streaming completes
      if (fullContent) {
        createMessage(req.params.id, 'assistant', fullContent);
      }
    });
  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ error: 'Failed to process message' });
  }
});

export default router;
