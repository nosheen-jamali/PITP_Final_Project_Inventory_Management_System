import React from 'react';

const MessageBubble = ({ message, isMine }) => {
  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className={`flex mb-1 ${isMine ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-xs lg:max-w-md px-3 py-2 rounded-lg relative ${
          isMine
            ? 'bg-[#005c4b] text-white rounded-br-md'
            : 'bg-[#202c33] text-[#e9edef] rounded-bl-md'
        }`}
      >
        <p className="text-sm leading-relaxed break-words">{message.content}</p>
        <div className={`flex items-center justify-end mt-1 space-x-1`}>
          <span className={`text-xs ${isMine ? 'text-[#8bb5a3]' : 'text-[#8696a0]'}`}>
            {formatTime(message.timestamp)}
          </span>
          {isMine && (
            <svg className="w-4 h-4 text-[#005c4b]" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
          )}
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;