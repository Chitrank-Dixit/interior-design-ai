import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, GroundingLink } from '../types';
import { SendIcon, SparklesIcon, LoadingSpinner } from './Icons';

interface ChatInterfaceProps {
  messages: ChatMessage[];
  onSendMessage: (message: string, mode: 'chat' | 'design') => void;
  isTyping: boolean;
}

export const ChatInterface: React.FC<ChatInterfaceProps> = ({ messages, onSendMessage, isTyping }) => {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSubmit = (e: React.FormEvent, mode: 'chat' | 'design') => {
    e.preventDefault();
    if (!input.trim()) return;
    onSendMessage(input, mode);
    setInput('');
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-100 bg-gray-50 flex items-center gap-2">
        <SparklesIcon className="text-purple-600" />
        <h3 className="font-serif font-semibold text-gray-800">Design Assistant</h3>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-white">
        {messages.length === 0 && (
          <div className="text-center text-gray-400 mt-10 p-4">
            <p className="text-sm">Ask for advice or type a command to change the room.</p>
            <p className="text-xs mt-2">e.g., "Make the walls sage green" or "Where can I buy that rug?"</p>
          </div>
        )}
        
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
              msg.role === 'user' 
                ? 'bg-gray-900 text-white rounded-br-none' 
                : 'bg-gray-100 text-gray-800 rounded-bl-none'
            }`}>
              <p className="whitespace-pre-wrap">{msg.text}</p>
              
              {/* Grounding Links */}
              {msg.groundingLinks && msg.groundingLinks.length > 0 && (
                <div className="mt-3 pt-3 border-t border-gray-200/50">
                  <p className="text-xs font-semibold text-gray-500 mb-2 uppercase tracking-wider">Sources & Products</p>
                  <div className="flex flex-wrap gap-2">
                    {msg.groundingLinks.map((link, i) => (
                      <a 
                        key={i} 
                        href={link.url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-xs bg-white border border-gray-200 text-blue-600 px-2 py-1 rounded hover:bg-blue-50 hover:border-blue-200 transition-colors flex items-center gap-1 truncate max-w-full"
                      >
                        <span className="truncate max-w-[150px]">{link.title}</span>
                        <span className="text-gray-400">↗</span>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
        
        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-gray-100 rounded-2xl rounded-bl-none px-4 py-3 flex items-center space-x-2">
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 border-t border-gray-100 bg-gray-50">
        <form 
            className="flex gap-2"
            onSubmit={(e) => handleSubmit(e, 'chat')} // Default to chat behavior if enter is pressed
        >
            <div className="relative flex-1">
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Describe a change or ask a question..."
                    className="w-full pl-4 pr-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none text-sm shadow-sm"
                />
            </div>
            
            {/* Split Action Buttons */}
            <button 
                type="button"
                onClick={(e) => handleSubmit(e, 'design')}
                disabled={!input.trim() || isTyping}
                className="px-4 py-2 bg-purple-600 text-white rounded-xl hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium text-sm flex items-center gap-1 shadow-sm"
                title="Generate new image"
            >
                <SparklesIcon className="w-4 h-4" />
                <span className="hidden sm:inline">Visualize</span>
            </button>

            <button 
                type="submit"
                disabled={!input.trim() || isTyping}
                className="px-4 py-2 bg-gray-900 text-white rounded-xl hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium text-sm flex items-center gap-1 shadow-sm"
                title="Chat and ask questions"
            >
                <SendIcon className="w-4 h-4" />
                <span className="hidden sm:inline">Chat</span>
            </button>
        </form>
        <div className="text-center mt-2">
            <span className="text-[10px] text-gray-400 uppercase tracking-wider">
                <span className="font-bold text-purple-600">Visualize</span> generates image • <span className="font-bold text-gray-700">Chat</span> gives advice
            </span>
        </div>
      </div>
    </div>
  );
};
