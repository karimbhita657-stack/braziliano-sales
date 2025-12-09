import React, { useState, useEffect, useRef } from 'react';
import { db } from '../services/dataService';
import type { ChatMessage, SystemUser } from '../types';
import { Send, Trash2, MessageSquare, User, Clock } from 'lucide-react';

const TeamChat: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [currentUser, setCurrentUser] = useState<SystemUser | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setCurrentUser(db.getCurrentUser());
    const loadMessages = () => {
      setMessages(db.getChatMessages());
    };

    // Initial Load
    loadMessages();

    // Polling for new messages (simulate real-time)
    const interval = setInterval(loadMessages, 2000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    // Scroll to bottom on new message
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = () => {
    if (!input.trim()) return;
    db.sendChatMessage(input);
    setMessages(db.getChatMessages());
    setInput('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSend();
  };

  const handleClearChat = () => {
    if (confirm('هل أنت متأكد من مسح جميع الرسائل؟')) {
      db.clearChat();
      setMessages([]);
    }
  };

  return (
    <div className="h-[calc(100vh-140px)] flex flex-col bg-gray-100 rounded-xl overflow-hidden border shadow-sm">
      {/* Header */}
      <div className="bg-white p-4 border-b flex justify-between items-center shadow-sm z-10">
        <div>
          <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            <MessageSquare className="text-emerald-600" /> محادثة الفريق والمخزن
          </h3>
          <p className="text-gray-500 text-sm">لتنسيق طلبات التجهيز والتواصل الداخلي</p>
        </div>
        {currentUser?.role === 'admin' && (
          <button
            onClick={handleClearChat}
            className="text-red-500 hover:bg-red-50 p-2 rounded-lg flex items-center gap-2 text-sm font-bold"
          >
            <Trash2 size={18} /> مسح المحادثة
          </button>
        )}
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#e5ddd5]">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-400">
            <MessageSquare size={48} className="mb-2 opacity-50" />
            <p>لا توجد رسائل بعد. ابدأ المحادثة لتنسيق العمل.</p>
          </div>
        ) : (
          messages.map((msg) => {
            const isMe = msg.senderId === currentUser?.id;
            return (
              <div key={msg.id} className={`flex w-full ${isMe ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[70%] rounded-lg p-3 shadow-sm relative ${
                    isMe ? 'bg-[#d9fdd3] rounded-tl-none' : 'bg-white rounded-tr-none'
                  }`}
                >
                  {!isMe && (
                    <div className="text-xs font-bold text-orange-800 mb-1 flex items-center gap-1">
                      {msg.senderName}
                      <span className="bg-gray-100 text-gray-500 px-1 rounded text-[10px] font-normal">
                        {msg.role}
                      </span>
                    </div>
                  )}
                  <p className="text-gray-800 text-sm whitespace-pre-wrap leading-relaxed">
                    {msg.content}
                  </p>
                  <div className="text-[10px] text-gray-400 text-left mt-1 flex items-center gap-1">
                    {new Date(msg.timestamp).toLocaleTimeString('ar-EG', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                    {isMe && <CheckCircleIcon />}
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input Area */}
      <div className="bg-white p-4 border-t flex gap-3 items-center">
        <input
          type="text"
          className="flex-1 bg-gray-100 border-0 rounded-full px-5 py-3 focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
          placeholder="اكتب رسالة للمخزن..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
        />
        <button
          onClick={handleSend}
          className="bg-emerald-600 text-white p-3 rounded-full hover:bg-emerald-700 shadow-lg transition-transform hover:scale-105 active:scale-95"
        >
          <Send size={20} className={input ? 'ml-1' : ''} />
        </button>
      </div>
    </div>
  );
};

// Small icon component for read status style
const CheckCircleIcon = () => (
  <svg
    width="12"
    height="12"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="text-blue-500"
  >
    <polyline points="20 6 9 17 4 12"></polyline>
  </svg>
);

export default TeamChat;
