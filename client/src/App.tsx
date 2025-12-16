import { useState, useEffect, useCallback } from 'react';
import { ChatList } from './components/ChatList';
import { ChatWindow } from './components/ChatWindow';
import { fetchChats, createChat, fetchChat, deleteChat, Chat, Message } from './lib/api';

export function App() {
  const [chats, setChats] = useState<Chat[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [activeMessages, setActiveMessages] = useState<Message[]>([]);

  const loadChats = useCallback(async () => {
    const data = await fetchChats();
    setChats(data);
  }, []);

  useEffect(() => {
    loadChats();
  }, [loadChats]);

  const handleSelectChat = async (id: string) => {
    const chat = await fetchChat(id);
    setActiveChatId(id);
    setActiveMessages(chat.messages);
  };

  const handleNewChat = async () => {
    const chat = await createChat();
    await loadChats();
    setActiveChatId(chat.id);
    setActiveMessages([]);
  };

  const handleDeleteChat = async (id: string) => {
    await deleteChat(id);
    await loadChats();
    if (activeChatId === id) {
      setActiveChatId(null);
      setActiveMessages([]);
    }
  };

  return (
    <div className="app">
      <aside className="sidebar">
        <h1>Assistant</h1>
        <ChatList
          chats={chats}
          activeChatId={activeChatId}
          onSelectChat={handleSelectChat}
          onNewChat={handleNewChat}
          onDeleteChat={handleDeleteChat}
        />
      </aside>
      <main className="main">
        {activeChatId ? (
          <ChatWindow chatId={activeChatId} initialMessages={activeMessages} />
        ) : (
          <div className="empty-state">
            <h2>Welcome to Assistant</h2>
            <p>Create a new chat or select an existing one to get started.</p>
            <button onClick={handleNewChat}>Start New Chat</button>
          </div>
        )}
      </main>
    </div>
  );
}
