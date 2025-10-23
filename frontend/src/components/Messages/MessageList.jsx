import React from 'react';
import { FaUser, FaSearch } from 'react-icons/fa';

const MessageList = ({ conversations, selectedConversation, onSelectConversation, searchTerm, onSearchChange }) => {
  const filteredConversations = conversations.filter(conversation =>
    conversation.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    conversation.lastMessage.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;

    if (diff < 60000) return 'now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h`;
    if (diff < 604800000) return date.toLocaleDateString([], { weekday: 'short' });
    return date.toLocaleDateString();
  };

  return (
    <div className="w-1/3 bg-[#111b21] border-r border-[#2a3942] flex flex-col h-full">
      {/* Header */}
      <div className="bg-[#202c33] px-4 py-3 border-b border-[#2a3942]">
        <h2 className="text-[#e9edef] text-lg font-medium">LocalSkills Messages</h2>
      </div>

      {/* Search */}
      <div className="p-2 bg-[#111b21]">
        <div className="relative bg-[#202c33] rounded-lg">
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[#8696a0]">
            <FaSearch size={14} />
          </div>
          <input
            type="text"
            placeholder="Search conversations..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-transparent text-[#e9edef] placeholder-[#8696a0] text-sm focus:outline-none"
          />
        </div>
      </div>

      {/* Conversations List */}
      <div className="flex-1 overflow-y-auto">
        {filteredConversations.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-[#8696a0]">
            <FaUser size={48} className="mb-4 text-[#8696a0]" />
            <p className="text-center">No conversations yet</p>
            <p className="text-sm text-center mt-2">Connect with service providers and clients</p>
          </div>
        ) : (
          filteredConversations.map(conversation => (
            <div
              key={conversation.id}
              onClick={() => onSelectConversation(conversation)}
              className={`px-4 py-3 cursor-pointer hover:bg-[#2a3942] border-b border-[#2a3942] ${
                selectedConversation?.id === conversation.id ? 'bg-[#2a3942]' : ''
              }`}
            >
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-[#6b7b8c] rounded-full flex items-center justify-center flex-shrink-0">
                  <FaUser className="text-[#e9edef]" size={16} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="text-[#e9edef] text-sm font-medium truncate">
                      {conversation.name}
                    </h3>
                    <span className="text-[#8696a0] text-xs">
                      {formatTime(conversation.timestamp)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-[#8696a0] text-sm truncate flex-1">
                      {conversation.lastMessage}
                    </p>
                    {conversation.unread > 0 && (
                      <div className="bg-[#00a884] text-white text-xs rounded-full h-5 w-5 flex items-center justify-center ml-2 flex-shrink-0">
                        {conversation.unread > 99 ? '99+' : conversation.unread}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default MessageList;