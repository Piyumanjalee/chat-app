import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { io } from 'socket.io-client';

const ChatContext = createContext();

export const useChat = () => {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChat must be used within ChatProvider');
  }
  return context;
};

export const ChatProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [conversations, setConversations] = useState({});
  const [typingUsers, setTypingUsers] = useState(new Set());
  const [unreadCounts, setUnreadCounts] = useState({}); // Track unread messages per conversation
  const [archivedChats, setArchivedChats] = useState([]); // Track archived chats
  const [deletedChats, setDeletedChats] = useState(new Set()); // Track deleted chats
  const [wallpaper, setWallpaper] = useState('default'); // Track chat wallpaper

  // Define getConversationId first
  const getConversationId = useCallback((userId1, userId2) => {
    return [userId1, userId2].sort().join('_');
  }, []);

  useEffect(() => {
    const newSocket = io('http://localhost:3001');
    setSocket(newSocket);

    return () => newSocket.close();
  }, []);

  useEffect(() => {
    if (!socket) return;

    const handleReceiveMessage = (message) => {
      const conversationId = getConversationId(message.from, message.to);
      
      // Check if this chat was deleted
      const wasDeleted = deletedChats.has(message.from);
      
      if (wasDeleted) {
        // Chat was deleted - re-add the user but don't load old messages
        setDeletedChats(prev => {
          const next = new Set(prev);
          next.delete(message.from);
          return next;
        });
        
        // Re-add user to the list if not already there
        setUsers(prev => {
          const exists = prev.find(u => u.id === message.from);
          if (!exists) {
            // Fetch user info from backend
            fetch('http://localhost:3001/api/users')
              .then(res => res.json())
              .then(allUsers => {
                const user = allUsers.find(u => u.id === message.from);
                if (user && user.id !== currentUser?.id) {
                  setUsers(prevUsers => {
                    const stillNotExists = !prevUsers.find(u => u.id === user.id);
                    return stillNotExists ? [...prevUsers, user] : prevUsers;
                  });
                }
              })
              .catch(err => console.error('Error fetching user:', err));
          }
          return prev;
        });
        
        // Start fresh conversation with only new message
        setConversations(prev => ({
          ...prev,
          [conversationId]: [message]
        }));
      } else {
        // Normal flow - add message to existing conversation
        setConversations(prev => ({
          ...prev,
          [conversationId]: [...(prev[conversationId] || []), message]
        }));
      }
      
      // Only increment unread count if the user is NOT currently viewing this chat
      setUnreadCounts(prev => {
        // Check if the message sender's chat is currently active
        const isActiveChatOpen = activeChat && activeChat.id === message.from;
        
        if (isActiveChatOpen) {
          // Don't increment unread count, and mark as read immediately
          if (socket) {
            socket.emit('mark_as_read', {
              conversationId,
              userId: currentUser?.id
            });
          }
          return prev;
        }
        
        // Increment unread count
        return {
          ...prev,
          [message.from]: (prev[message.from] || 0) + 1
        };
      });
    };

    const handleMessageSent = (message) => {
      const conversationId = getConversationId(message.from, message.to);
      setConversations(prev => ({
        ...prev,
        [conversationId]: [...(prev[conversationId] || []), message]
      }));
    };

    const handleUserStatus = ({ userId, online }) => {
      setUsers(prev => prev.map(user => 
        user.id === userId ? { ...user, online } : user
      ));
    };

    const handleUserTyping = ({ userId }) => {
      setTypingUsers(prev => new Set(prev).add(userId));
    };

    const handleUserStopTyping = ({ userId }) => {
      setTypingUsers(prev => {
        const next = new Set(prev);
        next.delete(userId);
        return next;
      });
    };

    const handleMessageDeleted = ({ messageId, conversationId }) => {
      setConversations(prev => ({
        ...prev,
        [conversationId]: (prev[conversationId] || []).filter(msg => msg.id !== messageId)
      }));
    };

    const handleMessageRead = ({ messageId, conversationId }) => {
      setConversations(prev => {
        const updatedConversations = { ...prev };
        if (updatedConversations[conversationId]) {
          updatedConversations[conversationId] = updatedConversations[conversationId].map(msg =>
            msg.id === messageId ? { ...msg, status: 'read', read: true } : msg
          );
        }
        return updatedConversations;
      });
    };

    const handleUserAvatarUpdated = ({ userId, avatar }) => {
      setUsers(prev => prev.map(user => 
        user.id === userId ? { ...user, avatar } : user
      ));
      
      if (activeChat && activeChat.id === userId) {
        setActiveChat(prev => ({ ...prev, avatar }));
      }
    };

    const handleNewUser = (newUser) => {
      // Add new user to the list if not current user and not already in list
      setUsers(prev => {
        const exists = prev.find(u => u.id === newUser.id);
        if (!exists && newUser.id !== currentUser?.id) {
          return [...prev, newUser];
        }
        return prev;
      });
    };

    socket.on('receive_message', handleReceiveMessage);
    socket.on('message_sent', handleMessageSent);
    socket.on('user_status', handleUserStatus);
    socket.on('user_typing', handleUserTyping);
    socket.on('user_stop_typing', handleUserStopTyping);
    socket.on('message_deleted', handleMessageDeleted);
    socket.on('message_read', handleMessageRead);
    socket.on('user_avatar_updated', handleUserAvatarUpdated);
    socket.on('new_user', handleNewUser);

    return () => {
      socket.off('receive_message', handleReceiveMessage);
      socket.off('message_sent', handleMessageSent);
      socket.off('user_status', handleUserStatus);
      socket.off('user_typing', handleUserTyping);
      socket.off('user_stop_typing', handleUserStopTyping);
      socket.off('message_deleted', handleMessageDeleted);
      socket.off('message_read', handleMessageRead);
      socket.off('user_avatar_updated', handleUserAvatarUpdated);
      socket.off('new_user', handleNewUser);
    };
  }, [socket, getConversationId, activeChat, currentUser, deletedChats]);

  const login = useCallback(async (userId, avatar = null) => {
    console.log('Login called for userId:', userId, 'Socket connected:', !!socket);
    
    if (!socket) {
      console.error('Socket not connected yet');
      throw new Error('Connection not established. Please refresh the page.');
    }
    
    try {
      // Send avatar along with login if provided
      console.log('Emitting login event with data:', { userId, avatar });
      socket.emit('login', { userId, avatar });
      
      // Wait for server to process and create user
      await new Promise(resolve => setTimeout(resolve, 500));
      
      console.log('Fetching users from backend...');
      const response = await fetch('http://localhost:3001/api/users');
      
      if (!response.ok) {
        throw new Error(`Failed to fetch users: ${response.status}`);
      }
      
      const allUsers = await response.json();
      console.log('Fetched users:', allUsers);
      
      const user = allUsers.find(u => u.id === userId);
      if (user) {
        console.log('User found, logging in:', user);
        setCurrentUser(user);
        setUsers(allUsers.filter(u => u.id !== userId));
      } else {
        console.warn('User not found in API response, creating temporary user');
        // User might not be in the list yet, create a temporary user object
        const username = userId.replace('user_', '');
        const capitalizedName = username.charAt(0).toUpperCase() + username.slice(1);
        const tempUser = {
          id: userId,
          name: capitalizedName,
          avatar: avatar || '👤',
          status: 'Hey there! I am using Gonko Chat',
          online: true
        };
        setCurrentUser(tempUser);
        setUsers(allUsers);
      }
      
      console.log('Login completed successfully');
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  }, [socket]);

  const loadMessages = useCallback(async (conversationId) => {
    try {
      const response = await fetch(`http://localhost:3001/api/messages/${conversationId}`);
      const msgs = await response.json();
      setConversations(prev => ({
        ...prev,
        [conversationId]: msgs
      }));
    } catch (error) {
      console.error('Load messages error:', error);
    }
  }, []);

  const sendMessage = useCallback((to, text, image = null) => {
    if (!currentUser || (!text.trim() && !image) || !socket) return;
    
    socket.emit('send_message', {
      from: currentUser.id,
      to,
      text: text.trim(),
      image
    });
  }, [currentUser, socket]);

  const startTyping = useCallback((to) => {
    if (!currentUser || !socket) return;
    socket.emit('typing', { from: currentUser.id, to });
  }, [currentUser, socket]);

  const stopTyping = useCallback((to) => {
    if (!currentUser || !socket) return;
    socket.emit('stop_typing', { from: currentUser.id, to });
  }, [currentUser, socket]);

  const deleteMessage = useCallback((messageId, conversationId) => {
    if (!currentUser || !socket) return;
    socket.emit('delete_message', { 
      messageId, 
      conversationId, 
      userId: currentUser.id 
    });
  }, [currentUser, socket]);

  const markAsRead = useCallback((userId) => {
    if (!currentUser || !socket) return;
    
    setUnreadCounts(prev => ({
      ...prev,
      [userId]: 0
    }));
    
    // Notify backend that messages were read
    const conversationId = getConversationId(currentUser.id, userId);
    socket.emit('mark_as_read', {
      conversationId,
      userId: currentUser.id
    });
    
    // Update local state
    setConversations(prev => {
      const updatedConversations = { ...prev };
      if (updatedConversations[conversationId]) {
        updatedConversations[conversationId] = updatedConversations[conversationId].map(msg =>
          msg.to === currentUser.id && !msg.read
            ? { ...msg, status: 'read', read: true }
            : msg
        );
      }
      return updatedConversations;
    });
  }, [currentUser, socket, getConversationId]);

  const updateProfilePicture = useCallback((avatar) => {
    if (!currentUser || !socket) return;
    
    socket.emit('update_profile_picture', {
      userId: currentUser.id,
      avatar
    });
    
    // Update local current user
    setCurrentUser(prev => ({ ...prev, avatar }));
  }, [currentUser, socket]);

  const archiveChat = useCallback((userId) => {
    setArchivedChats(prev => {
      if (prev.includes(userId)) {
        // Unarchive
        return prev.filter(id => id !== userId);
      } else {
        // Archive
        return [...prev, userId];
      }
    });
  }, []);

  const deleteChat = useCallback((userId) => {
    if (!currentUser) return;
    
    // Remove from conversations
    const conversationId = getConversationId(currentUser.id, userId);
    setConversations(prev => {
      const updated = { ...prev };
      delete updated[conversationId];
      return updated;
    });
    
    // Clear unread count
    setUnreadCounts(prev => {
      const updated = { ...prev };
      delete updated[userId];
      return updated;
    });
    
    // Remove from archived if archived
    setArchivedChats(prev => prev.filter(id => id !== userId));
    
    // Mark as deleted
    setDeletedChats(prev => new Set(prev).add(userId));
    
    // Remove user from users list (hide the chat)
    setUsers(prev => prev.filter(user => user.id !== userId));
    
    // Close chat if it's currently active
    if (activeChat && activeChat.id === userId) {
      setActiveChat(null);
    }
  }, [currentUser, activeChat, getConversationId]);

  const logout = useCallback(() => {
    if (socket && currentUser) {
      // Disconnect socket
      socket.disconnect();
    }
    
    // Clear all state
    setCurrentUser(null);
    setUsers([]);
    setActiveChat(null);
    setConversations({});
    setTypingUsers(new Set());
    setUnreadCounts({});
    setArchivedChats([]);
    setDeletedChats(new Set());
    setWallpaper('default');
    
    console.log('Logged out successfully');
  }, [socket, currentUser]);

  const value = {
    currentUser,
    users,
    activeChat,
    setActiveChat,
    conversations,
    typingUsers,
    unreadCounts,
    archivedChats,
    wallpaper,
    setWallpaper,
    login,
    logout,
    loadMessages,
    sendMessage,
    startTyping,
    stopTyping,
    deleteMessage,
    markAsRead,
    updateProfilePicture,
    archiveChat,
    deleteChat,
    getConversationId
  };

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
};
