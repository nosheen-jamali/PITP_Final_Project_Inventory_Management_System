import React, { useEffect, useRef } from 'react';
import { FaUser, FaPhone, FaVideo, FaSearch, FaEllipsisV } from 'react-icons/fa';
import MessageBubble from './MessageBubble';

const ChatWindow = ({ conversation, messages, currentUser }) => {
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  if (!conversation) {
    return (
      <div className="flex-1 flex items-center justify-center bg-[#0b141a]">
        <div className="text-center">
          <div className="w-24 h-24 bg-[#202c33] rounded-full flex items-center justify-center mx-auto mb-6">
            <FaUser size={32} className="text-[#8696a0]" />
          </div>
          <h3 className="text-[#e9edef] text-2xl font-light mb-2">LocalSkills Messages</h3>
          <p className="text-[#8696a0] text-sm max-w-xs">
            Connect with service providers and clients in your area.
            <br />
            <br />
            Send and receive messages securely through our platform.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-[#0b141a] h-full">
      {/* Chat Header */}
      <div className="bg-[#202c33] px-4 py-3 flex items-center justify-between border-l border-[#2a3942]">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-[#6b7b8c] rounded-full flex items-center justify-center">
            <FaUser className="text-[#e9edef]" size={16} />
          </div>
          <div>
            <h3 className="text-[#e9edef] text-base font-medium">
              {conversation.name}
            </h3>
            <p className="text-[#8696a0] text-xs">
              {conversation.userType === 'worker' ? 'Service Provider' : 'Client'}
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-4">
          <button className="text-[#8696a0] hover:text-[#e9edef] transition-colors">
            <FaSearch size={16} />
          </button>
          <button className="text-[#8696a0] hover:text-[#e9edef] transition-colors">
            <FaPhone size={16} />
          </button>
          <button className="text-[#8696a0] hover:text-[#e9edef] transition-colors">
            <FaVideo size={16} />
          </button>
          <button className="text-[#8696a0] hover:text-[#e9edef] transition-colors">
            <FaEllipsisV size={16} />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 bg-[#0b141a] bg-opacity-50">
        <div className="max-w-4xl mx-auto">
          {messages.map((message, index) => {
            const isMine = message.senderId === currentUser?.id;
            const nextMessage = messages[index + 1];
            const showTimestamp = !nextMessage || nextMessage.senderId !== message.senderId;

            return (
              <div key={message.id} className="mb-2">
                <MessageBubble
                  message={message}
                  isMine={isMine}
                />
                {showTimestamp && (
                  <div className="text-center my-4">
                    <span className="bg-[#202c33] text-[#8696a0] text-xs px-3 py-1 rounded-full">
                      {new Date(message.timestamp).toLocaleDateString()}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>
      </div>
    </div>
  );
};

export default ChatWindow;