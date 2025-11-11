
import React, { useState, useRef, useEffect } from 'react';
import { SendIcon, CloseIcon } from './icons';

type ChatMessage = {
  role: 'user' | 'model';
  parts: [{ text: string }];
};

interface ChatInterfaceProps {
  history: ChatMessage[];
  isSending: boolean;
  onSendMessage: (message: string) => void;
  onClose: () => void;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ history, isSending, onSendMessage, onClose }) => {
  const [input, setInput] = useState('');
  const chatContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Scroll to bottom when new messages appear or while waiting for a response
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [history, isSending]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isSending) {
      onSendMessage(input.trim());
      setInput('');
    }
  };

  return (
    <div className="mt-4 border border-gray-700 rounded-lg bg-gray-800/50 shadow-lg w-full">
      <div className="flex justify-between items-center p-3 bg-gray-800 border-b border-gray-700 rounded-t-lg">
        <h4 className="font-semibold text-cyan-300">Discuss with AI</h4>
        <button onClick={onClose} className="text-gray-400 hover:text-white focus:outline-none focus:ring-2 focus:ring-gray-500 rounded-full p-1">
          <CloseIcon className="h-5 w-5" />
        </button>
      </div>

      <div ref={chatContainerRef} className="p-4 h-72 overflow-y-auto space-y-4">
        {history.map((msg, index) => (
          <div key={index} className={`flex items-end ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-xs md:max-w-md lg:max-w-lg px-4 py-2 rounded-xl prose prose-invert max-w-none prose-p:text-gray-200 prose-p:my-0 ${
              msg.role === 'user'
                ? 'bg-cyan-600 text-white rounded-br-none'
                : 'bg-gray-700 text-gray-200 rounded-bl-none'
            }`}>
              <p>{msg.parts[0].text}</p>
            </div>
          </div>
        ))}
        {isSending && (
          <div className="flex justify-start">
             <div className="bg-gray-700 text-gray-200 rounded-xl rounded-bl-none px-4 py-3">
                <div className="flex items-center justify-center space-x-2">
                    <div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse"></div>
                    <div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse [animation-delay:0.2s]"></div>
                    <div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse [animation-delay:0.4s]"></div>
                </div>
            </div>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="p-3 border-t border-gray-700 flex items-center bg-gray-800 rounded-b-lg">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a question about the report..."
          className="flex-grow bg-gray-700 text-gray-200 rounded-l-md p-2 focus:outline-none focus:ring-2 focus:ring-cyan-500 border-none"
          disabled={isSending}
        />
        <button
          type="submit"
          disabled={isSending || !input.trim()}
          className="bg-cyan-600 text-white p-2 rounded-r-md hover:bg-cyan-500 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors"
          aria-label="Send message"
        >
          <SendIcon className="h-5 w-5" />
        </button>
      </form>
    </div>
  );
};

export default ChatInterface;
