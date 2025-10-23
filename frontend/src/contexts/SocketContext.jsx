import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext();

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      // Create socket connection
      const newSocket = io('http://localhost:5000', {
        auth: {
          token: localStorage.getItem('token')
        }
      });

      // Connection events
      newSocket.on('connect', () => {
        console.log('Connected to server');
        setIsConnected(true);

        // Authenticate user
        newSocket.emit('authenticate', user.id);
      });

      newSocket.on('disconnect', () => {
        console.log('Disconnected from server');
        setIsConnected(false);
      });

      // Message events
      newSocket.on('new_message', (data) => {
        console.log('New message received:', data);
        // Emit custom event for components to listen to
        window.dispatchEvent(new CustomEvent('newMessage', { detail: data }));
      });

      newSocket.on('message_sent', (data) => {
        console.log('Message sent confirmation:', data);
        window.dispatchEvent(new CustomEvent('messageSent', { detail: data }));
      });

      newSocket.on('message_error', (data) => {
        console.error('Message error:', data);
        window.dispatchEvent(new CustomEvent('messageError', { detail: data }));
      });

      setSocket(newSocket);

      return () => {
        newSocket.close();
      };
    } else {
      // Clean up socket when user logs out
      if (socket) {
        socket.close();
        setSocket(null);
        setIsConnected(false);
      }
    }
  }, [user]);

  const sendMessage = (receiverId, content) => {
    if (socket && isConnected) {
      socket.emit('private_message', { receiverId, content });
    } else {
      console.error('Socket not connected');
    }
  };

  const value = {
    socket,
    isConnected,
    sendMessage
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};