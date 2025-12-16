import { useChat, UIMessage } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
import { useEffect, useMemo } from 'react';
import { MessageList } from './MessageList';
import { MessageInput } from './MessageInput';
import { Message } from '../lib/api';

interface ChatWindowProps {
  chatId: string;
  initialMessages: Message[];
}

export function ChatWindow({ chatId, initialMessages }: ChatWindowProps) {
  const transport = useMemo(
    () => new DefaultChatTransport({ api: `/api/chats/${chatId}/messages` }),
    [chatId]
  );

  const { messages, sendMessage, status, setMessages } = useChat({
    transport,
    id: chatId,
  });

  const isLoading = status === 'streaming' || status === 'submitted';

  // Load initial messages when chat changes
  useEffect(() => {
    const formatted: UIMessage[] = initialMessages.map((m) => ({
      id: m.id,
      role: m.role as 'user' | 'assistant',
      parts: [{ type: 'text' as const, text: m.content }],
    }));
    setMessages(formatted);
  }, [chatId, initialMessages, setMessages]);

  const handleSend = (message: string) => {
    sendMessage({
      role: 'user',
      parts: [{ type: 'text', text: message }],
    });
  };

  return (
    <div className="chat-window">
      <MessageList messages={messages} isLoading={isLoading} />
      <MessageInput onSend={handleSend} disabled={isLoading} />
    </div>
  );
}
