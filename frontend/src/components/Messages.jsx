import React, { useState, useEffect } from 'react';
import { textContent } from '../constants';
import { FaComments, FaUser } from 'react-icons/fa';
import { useAuth } from '../contexts/AuthContext';
import { useSocket } from '../contexts/SocketContext';
import MessageList from './Messages/MessageList';
import ChatWindow from './Messages/ChatWindow';
import MessageInput from './Messages/MessageInput';

const Messages = () => {
  const { user } = useAuth();
  const { sendMessage, isConnected } = useSocket();
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);

  // Load conversations and messages
  useEffect(() => {
    if (user) {
      loadConversations();
    }
  }, [user]);

  // Listen for real-time messages
  useEffect(() => {
    const handleNewMessage = (event) => {
      const { message, conversationId } = event.detail;

      // Add message to current conversation if it's the active one
      if (selectedConversation && selectedConversation.id === conversationId) {
        setMessages(prev => [...prev, message]);
      }

      // Update conversation list to show new message
      setConversations(prev =>
        prev.map(conv =>
          conv.id === conversationId
            ? { ...conv, lastMessage: message.content, timestamp: message.timestamp, unread: conv.unread + 1 }
            : conv
        )
      );
    };

    window.addEventListener('newMessage', handleNewMessage);

    return () => {
      window.removeEventListener('newMessage', handleNewMessage);
    };
  }, [selectedConversation]);

  const loadConversations = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');

      if (!token) {
        console.error('No auth token found');
        return;
      }

      const response = await fetch('http://localhost:5000/api/messages/conversations', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (data.success) {
        // Transform backend data to frontend format
        const transformedConversations = data.data.conversations.map(conv => ({
          id: conv.conversationId,
          name: conv.otherUser.name,
          userType: conv.otherUser.userType,
          lastMessage: conv.lastMessage.content,
          timestamp: conv.lastMessage.createdAt,
          unread: conv.unreadCount,
          otherUserId: conv.otherUser._id
        }));

        setConversations(transformedConversations);

        // Auto-select first conversation if available
        if (transformedConversations.length > 0 && !selectedConversation) {
          await loadConversationMessages(transformedConversations[0]);
        }
      } else {
        console.error('Failed to load conversations:', data.message);
      }
    } catch (error) {
      console.error('Error loading conversations:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadConversationMessages = async (conversation) => {
    try {
      const token = localStorage.getItem('token');

      const response = await fetch(`http://localhost:5000/api/messages/conversation/${conversation.otherUserId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (data.success) {
        // Transform messages to frontend format
        const transformedMessages = data.data.messages.map(msg => ({
          id: msg._id,
          senderId: msg.sender._id,
          sender: msg.sender.name,
          content: msg.content,
          timestamp: msg.createdAt
        }));

        setSelectedConversation(conversation);
        setMessages(transformedMessages);
      } else {
        console.error('Failed to load messages:', data.message);
      }
    } catch (error) {
      console.error('Error loading conversation messages:', error);
    }
  };

  const handleSelectConversation = async (conversation) => {
    await loadConversationMessages(conversation);
  };

  const handleSendMessage = async (messageContent) => {
    if (!messageContent.trim() || !selectedConversation) return;

    try {
      // Try real-time sending first
      if (isConnected) {
        sendMessage(selectedConversation.otherUserId, messageContent);
      } else {
        // Fallback to HTTP API
        const token = localStorage.getItem('token');

        const response = await fetch('http://localhost:5000/api/messages', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify({
            receiver: selectedConversation.otherUserId,
            content: messageContent,
          }),
        });

        const data = await response.json();

        if (data.success) {
          // Add the new message to local state
          const newMessage = {
            id: data.data.message._id,
            senderId: user.id,
            sender: user.name,
            content: messageContent,
            timestamp: data.data.message.createdAt
          };

          const updatedMessages = [...messages, newMessage];
          setMessages(updatedMessages);

          // Update conversation in list
          const updatedConversation = {
            ...selectedConversation,
            lastMessage: messageContent,
            timestamp: new Date().toISOString()
          };

          setConversations(prev =>
            prev.map(conv =>
              conv.id === selectedConversation.id ? updatedConversation : conv
            )
          );

          // Refresh conversations to get updated data
          await loadConversations();
        } else {
          console.error('Failed to send message:', data.message);
        }
      }
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };


  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              {textContent.messages.title}
            </h1>
            <p className="text-xl text-gray-600">
              {textContent.messages.description}
            </p>
          </div>
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <FaUser size={48} className="text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Please Login</h3>
            <p className="text-gray-600">You need to be logged in to view your messages.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-[#111b21] flex flex-col overflow-hidden">
      {/* Messages Container */}
      <div className="flex-1 flex overflow-hidden">
        <MessageList
          conversations={conversations}
          selectedConversation={selectedConversation}
          onSelectConversation={handleSelectConversation}
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
        />

        <div className="flex-1 flex flex-col min-h-0">
          <ChatWindow
            conversation={selectedConversation}
            messages={messages}
            currentUser={user}
          />

          {selectedConversation && (
            <MessageInput
              onSendMessage={handleSendMessage}
              disabled={loading}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default Messages;