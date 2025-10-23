import React, { useState } from 'react';
import { FaPaperPlane, FaMicrophone, FaSmile } from 'react-icons/fa';

const MessageInput = ({ onSendMessage, disabled = false }) => {
  const [message, setMessage] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (message.trim() && !disabled) {
      onSendMessage(message.trim());
      setMessage('');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <div className="bg-[#202c33] px-4 py-3 flex items-end space-x-3">
      <button className="text-[#8696a0] hover:text-[#e9edef] transition-colors p-2">
        <FaSmile size={20} />
      </button>

      <div className="flex-1 relative">
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Type your message..."
          disabled={disabled}
          className="w-full px-4 py-3 bg-[#2a3942] text-[#e9edef] placeholder-[#8696a0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00a884] disabled:opacity-50 disabled:cursor-not-allowed"
        />
      </div>

      <button
        type="submit"
        disabled={!message.trim() || disabled}
        onClick={handleSubmit}
        className="bg-[#00a884] text-white p-3 rounded-full hover:bg-[#029b79] transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-[#00a884]"
      >
        {message.trim() ? <FaPaperPlane size={16} /> : <FaMicrophone size={16} />}
      </button>
    </div>
  );
};

export default MessageInput;