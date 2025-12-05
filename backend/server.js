import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import { initializeFirebase, getFirestore, isFirebaseConnected } from './config/firebase.js';

// Load environment variables
dotenv.config();

// Initialize Firebase
const db = initializeFirebase();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    methods: ["GET", "POST"]
  }
});

app.use(cors());
app.use(express.json());

// In-memory data storage
const users = new Map();
const messages = new Map(); // conversationId -> messages[]
const conversations = new Map(); // userId -> [conversationIds]

// Initialize mock users and load from Firebase
const initializeMockUsers = async () => {
  const mockUsers = [
    { userId: 'user1', name: 'Alice Johnson', username: 'alice', password: '123456', avatar: '👩', status: 'Hey there! I am using WhatsApp' },
    { userId: 'user2', name: 'Bob Smith', username: 'bob', password: '123456', avatar: '👨', status: 'Busy' },
    { userId: 'user3', name: 'Carol White', username: 'carol', password: '123456', avatar: '👱‍♀️', status: 'Available' },
    { userId: 'user4', name: 'David Brown', username: 'david', password: '123456', avatar: '🧔', status: 'At work' },
    { userId: 'user5', name: 'Emma Davis', username: 'emma', password: '123456', avatar: '👩‍🦰', status: 'Sleeping 😴' }
  ];

  if (isFirebaseConnected()) {
    // Load users from Firestore
    try {
      const usersSnapshot = await db.collection('users').get();
      usersSnapshot.forEach(doc => {
        const userData = doc.data();
        users.set(userData.userId, { ...userData, online: false, socketId: null });
      });
      console.log(`✅ Loaded ${usersSnapshot.size} users from Firestore`);
    } catch (error) {
      console.error('Error loading users from Firestore:', error);
    }
    
    // Add mock users if they don't exist
    for (const mockUser of mockUsers) {
      if (!users.has(mockUser.userId)) {
        try {
          await db.collection('users').doc(mockUser.userId).set(mockUser);
          users.set(mockUser.userId, { ...mockUser, online: false, socketId: null });
        } catch (error) {
          console.error(`Error creating mock user ${mockUser.userId}:`, error);
        }
      }
    }
  } else {
    // Fallback to in-memory only
    mockUsers.forEach(mockUser => {
      users.set(mockUser.userId, { ...mockUser, online: false, socketId: null });
    });
  }
  console.log('✅ Mock users initialized');
};

// Initialize mock users
initializeMockUsers();

// Helper: Get or create conversation ID
function getConversationId(userId1, userId2) {
  return [userId1, userId2].sort().join('_');
}

// POST route to register a new user
app.post('/api/auth/register', async (req, res) => {
  try {
    const { username, password, avatar } = req.body;
    
    // Validate required fields
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required' });
    }
    
    // Generate userId from username
    const userId = `user_${username.toLowerCase()}`;
    const capitalizedName = username.charAt(0).toUpperCase() + username.slice(1);
    
    if (isFirebaseConnected()) {
      // Check if user already exists
      const existingUser = await db.collection('users').doc(userId).get();
      
      if (existingUser.exists) {
        return res.status(400).json({ error: 'Username already exists' });
      }
      
      // Create new user object
      const newUser = {
        userId,
        name: capitalizedName,
        username: username.toLowerCase(),
        password, // In production, hash this password!
        avatar: avatar || '👤',
        status: 'Hey there! I am using Gonko Chat',
        online: false,
        socketId: null,
        createdAt: new Date().toISOString(),
        lastSeen: new Date().toISOString()
      };
      
      // Save to Firestore
      await db.collection('users').doc(userId).set(newUser);
      
      // Add to in-memory cache
      users.set(userId, newUser);
      
      res.status(201).json({ 
        message: 'Account created successfully',
        user: {
          userId: newUser.userId,
          name: newUser.name,
          username: newUser.username,
          avatar: newUser.avatar
        }
      });
    } else {
      // Fallback to in-memory storage
      if (users.has(userId)) {
        return res.status(400).json({ error: 'Username already exists' });
      }
      
      const newUser = {
        userId,
        name: capitalizedName,
        username: username.toLowerCase(),
        password,
        avatar: avatar || '👤',
        status: 'Hey there! I am using Gonko Chat',
        online: false,
        socketId: null
      };
      
      users.set(userId, newUser);
      
      res.status(201).json({ 
        message: 'Account created successfully',
        user: {
          userId: newUser.userId,
          name: newUser.name,
          username: newUser.username,
          avatar: newUser.avatar
        }
      });
    }
  } catch (error) {
    console.error('Error creating user:', error);
    res.status(500).json({ error: 'Failed to create account' });
  }
});

// POST route to login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    // Validate required fields
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required' });
    }
    
    const userId = `user_${username.toLowerCase()}`;
    
    if (isFirebaseConnected()) {
      // Get user from Firestore
      const userDoc = await db.collection('users').doc(userId).get();
      
      if (!userDoc.exists) {
        return res.status(401).json({ error: 'Invalid username or password' });
      }
      
      const userData = userDoc.data();
      
      // Check password
      if (userData.password !== password) {
        return res.status(401).json({ error: 'Invalid username or password' });
      }
      
      // Return user data (without password)
      res.status(200).json({
        message: 'Login successful',
        user: {
          userId: userData.userId,
          name: userData.name,
          username: userData.username,
          avatar: userData.avatar,
          status: userData.status
        }
      });
    } else {
      // Fallback to in-memory storage
      const user = users.get(userId);
      
      if (!user || user.password !== password) {
        return res.status(401).json({ error: 'Invalid username or password' });
      }
      
      res.status(200).json({
        message: 'Login successful',
        user: {
          userId: user.userId,
          name: user.name,
          username: user.username,
          avatar: user.avatar,
          status: user.status
        }
      });
    }
  } catch (error) {
    console.error('Error during login:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

// Legacy POST route to create a new user (keeping for backward compatibility)
app.post('/api/users', async (req, res) => {
  try {
    const { name, email, profilePic } = req.body;
    
    // Validate required fields
    if (!name || !email) {
      return res.status(400).json({ error: 'Name and email are required' });
    }
    
    // Generate userId from email
    const userId = email.split('@')[0].toLowerCase();
    
    if (isFirebaseConnected()) {
      // Check if user already exists
      const existingUser = await db.collection('users').doc(userId).get();
      
      if (existingUser.exists) {
        return res.status(400).json({ error: 'User already exists' });
      }
      
      // Create new user object
      const newUser = {
        userId,
        name,
        email,
        avatar: profilePic || '👤',
        status: 'Hey there! I am using Gonko Chat',
        online: false,
        socketId: null,
        createdAt: new Date().toISOString(),
        lastSeen: new Date().toISOString()
      };
      
      // Save to Firestore
      await db.collection('users').doc(userId).set(newUser);
      
      // Add to in-memory cache
      users.set(userId, newUser);
      
      res.status(201).json({ 
        message: 'User created successfully',
        user: {
          userId: newUser.userId,
          name: newUser.name,
          email: newUser.email,
          avatar: newUser.avatar
        }
      });
    } else {
      // Fallback to in-memory storage
      const userId = email.split('@')[0].toLowerCase();
      
      if (users.has(userId)) {
        return res.status(400).json({ error: 'User already exists' });
      }
      
      const newUser = {
        userId,
        name,
        email,
        avatar: profilePic || '👤',
        status: 'Hey there! I am using Gonko Chat',
        online: false,
        socketId: null
      };
      
      users.set(userId, newUser);
      
      res.status(201).json({ 
        message: 'User created successfully',
        user: {
          userId: newUser.userId,
          name: newUser.name,
          email: newUser.email,
          avatar: newUser.avatar
        }
      });
    }
  } catch (error) {
    console.error('Error creating user:', error);
    res.status(500).json({ error: 'Failed to create user' });
  }
});

// REST API endpoints
app.get('/api/users', async (req, res) => {
  try {
    if (isFirebaseConnected()) {
      // Load from Firestore and merge with in-memory online status
      const usersSnapshot = await db.collection('users').get();
      const userList = [];
      usersSnapshot.forEach(doc => {
        const userData = doc.data();
        const memoryUser = users.get(userData.userId);
        userList.push({
          id: userData.userId,
          userId: userData.userId,
          name: userData.name,
          avatar: userData.avatar,
          status: userData.status,
          online: memoryUser ? memoryUser.online : false
        });
      });
      res.json(userList);
    } else {
      // Fallback to in-memory
      const userList = Array.from(users.values()).map(({ socketId, ...user }) => ({
        ...user,
        id: user.userId
      }));
      res.json(userList);
    }
  } catch (error) {
    console.error('Error fetching users:', error);
    const userList = Array.from(users.values()).map(({ socketId, ...user }) => ({
      ...user,
      id: user.userId
    }));
    res.json(userList);
  }
});

app.get('/api/messages/:conversationId', async (req, res) => {
  try {
    const { conversationId } = req.params;
    
    if (isFirebaseConnected()) {
      // Load from Firestore
      const messagesSnapshot = await db.collection('messages')
        .where('conversationId', '==', conversationId)
        .orderBy('timestamp', 'asc')
        .get();
      
      const msgs = [];
      messagesSnapshot.forEach(doc => {
        const msgData = doc.data();
        msgs.push({
          id: msgData.messageId,
          from: msgData.from,
          to: msgData.to,
          text: msgData.text,
          image: msgData.image,
          timestamp: msgData.timestamp,
          status: msgData.status,
          read: msgData.read
        });
      });
      
      // Also update in-memory cache
      messages.set(conversationId, msgs);
      res.json(msgs);
    } else {
      // Fallback to in-memory
      const msgs = messages.get(conversationId) || [];
      res.json(msgs);
    }
  } catch (error) {
    console.error('Error fetching messages:', error);
    const msgs = messages.get(req.params.conversationId) || [];
    res.json(msgs);
  }
});

// Socket.IO connection
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('login', async (data) => {
    try {
      // Handle both old format (string) and new format (object with userId and avatar)
      const userId = typeof data === 'string' ? data : data.userId;
      const avatar = typeof data === 'object' ? data.avatar : null;
      
      let user;
      let isNewUser = false;
      
      if (isFirebaseConnected()) {
        // Check Firestore for user
        const userDoc = await db.collection('users').doc(userId).get();
        
        if (!userDoc.exists) {
          isNewUser = true;
          const username = userId.replace('user_', '');
          const capitalizedName = username.charAt(0).toUpperCase() + username.slice(1);
          
          user = {
            userId,
            name: capitalizedName,
            avatar: avatar || '👤',
            status: 'Hey there! I am using Gonko Chat',
            online: true,
            socketId: socket.id,
            createdAt: new Date().toISOString(),
            lastSeen: new Date().toISOString()
          };
          
          // Save to Firestore
          await db.collection('users').doc(userId).set(user);
          console.log('✅ New user created:', capitalizedName);
        } else {
          user = userDoc.data();
          if (avatar) {
            user.avatar = avatar;
            await db.collection('users').doc(userId).update({ avatar });
          }
          
          // Update online status
          await db.collection('users').doc(userId).update({
            online: true,
            socketId: socket.id,
            lastSeen: new Date().toISOString()
          });
        }
      } else {
        // Fallback to in-memory
        if (!users.has(userId)) {
          isNewUser = true;
          const username = userId.replace('user_', '');
          const capitalizedName = username.charAt(0).toUpperCase() + username.slice(1);
          
          user = {
            userId,
            name: capitalizedName,
            avatar: avatar || '👤',
            status: 'Hey there! I am using Gonko Chat',
            online: false,
            socketId: null
          };
          users.set(userId, user);
        } else {
          user = users.get(userId);
          if (avatar) {
            user.avatar = avatar;
          }
        }
      }
      
      user.online = true;
      user.socketId = socket.id;
      users.set(userId, user);
      
      socket.userId = userId;
      
      // Notify all clients about online status
      io.emit('user_status', { userId, online: true });
      
      // If new user was created, broadcast to all clients
      if (isNewUser) {
        io.emit('new_user', {
          id: user.userId,
          userId: user.userId,
          name: user.name,
          avatar: user.avatar,
          status: user.status,
          online: true
        });
      }
      
      console.log(`${user.name} logged in`);
    } catch (error) {
      console.error('Login error:', error);
      socket.emit('error', { message: 'Login failed' });
    }
  });

  socket.on('send_message', async (data) => {
    try {
      const { from, to, text, image } = data;
      const conversationId = getConversationId(from, to);
      
      const messageId = Date.now().toString();
      const timestamp = new Date();
      
      const recipientUser = users.get(to);
      const isRecipientOnline = recipientUser && recipientUser.online;
      
      const message = {
        id: messageId,
        from,
        to,
        text,
        image: image || null,
        timestamp: timestamp.toISOString(),
        status: isRecipientOnline ? 'delivered' : 'sent',
        read: false
      };
      
      // Save to Firestore
      if (isFirebaseConnected()) {
        await db.collection('messages').doc(messageId).set({
          messageId,
          conversationId,
          from,
          to,
          text,
          image: image || null,
          timestamp: timestamp.toISOString(),
          status: isRecipientOnline ? 'delivered' : 'sent',
          read: false
        });
      }
      
      // Also store in memory
      if (!messages.has(conversationId)) {
        messages.set(conversationId, []);
      }
      messages.get(conversationId).push(message);

      // Send to recipient if online
      const recipient = users.get(to);
      if (recipient && recipient.online) {
        io.to(recipient.socketId).emit('receive_message', message);
      }

      // Confirm to sender
      socket.emit('message_sent', message);
    } catch (error) {
      console.error('Send message error:', error);
      socket.emit('error', { message: 'Failed to send message' });
    }
  });

  socket.on('typing', (data) => {
    const { from, to } = data;
    const recipient = users.get(to);
    if (recipient && recipient.online) {
      io.to(recipient.socketId).emit('user_typing', { userId: from });
    }
  });

  socket.on('stop_typing', (data) => {
    const { from, to } = data;
    const recipient = users.get(to);
    if (recipient && recipient.online) {
      io.to(recipient.socketId).emit('user_stop_typing', { userId: from });
    }
  });

  socket.on('delete_message', async (data) => {
    try {
      const { messageId, conversationId, userId } = data;
      let message = null;
      
      // Delete from Firestore
      if (isFirebaseConnected()) {
        const msgDoc = await db.collection('messages').doc(messageId).get();
        if (msgDoc.exists) {
          const msgData = msgDoc.data();
          if (msgData.from === userId) {
            await db.collection('messages').doc(messageId).delete();
            message = msgData;
          }
        }
      }
      
      // Also delete from memory
      if (messages.has(conversationId)) {
        const conversationMessages = messages.get(conversationId);
        const messageIndex = conversationMessages.findIndex(msg => msg.id === messageId);
        
        if (messageIndex !== -1) {
          message = conversationMessages[messageIndex];
          
          if (message.from === userId) {
            conversationMessages.splice(messageIndex, 1);
          }
        }
      }
      
      if (message && message.from === userId) {
        // Notify both users about the deletion
        const recipient = users.get(message.to);
        if (recipient && recipient.online) {
          io.to(recipient.socketId).emit('message_deleted', { messageId, conversationId });
        }
        
        // Confirm to sender
        socket.emit('message_deleted', { messageId, conversationId });
      }
    } catch (error) {
      console.error('Delete message error:', error);
    }
  });

  socket.on('mark_as_read', async (data) => {
    try {
      const { conversationId, userId } = data;
      
      // Update in Firestore
      if (isFirebaseConnected()) {
        const messagesSnapshot = await db.collection('messages')
          .where('conversationId', '==', conversationId)
          .where('to', '==', userId)
          .where('read', '==', false)
          .get();
        
        const batch = db.batch();
        messagesSnapshot.forEach(doc => {
          batch.update(doc.ref, { read: true, status: 'read' });
        });
        await batch.commit();
      }
      
      // Update in memory
      if (messages.has(conversationId)) {
        const conversationMessages = messages.get(conversationId);
        conversationMessages.forEach(msg => {
          if (msg.to === userId && !msg.read) {
            msg.read = true;
            msg.status = 'read';
            
            // Notify sender that message was read
            const senderUser = users.get(msg.from);
            if (senderUser && senderUser.socketId) {
              io.to(senderUser.socketId).emit('message_read', {
                messageId: msg.id,
                conversationId
              });
            }
          }
        });
      }
    } catch (error) {
      console.error('Mark as read error:', error);
    }
  });

  socket.on('update_profile_picture', async (data) => {
    try {
      const { userId, avatar } = data;
      
      // Update in Firestore
      if (isFirebaseConnected()) {
        await db.collection('users').doc(userId).update({ avatar });
      }
      
      // Update in memory
      if (users.has(userId)) {
        users.get(userId).avatar = avatar;
      }
      
      // Notify all connected clients about the avatar change
      io.emit('user_avatar_updated', { userId, avatar });
    } catch (error) {
      console.error('Update profile picture error:', error);
    }
  });

  socket.on('disconnect', async () => {
    if (socket.userId) {
      try {
        // Update Firestore
        if (isFirebaseConnected()) {
          await db.collection('users').doc(socket.userId).update({
            online: false,
            socketId: null,
            lastSeen: new Date().toISOString()
          });
        }
        
        const user = users.get(socket.userId);
        if (user) {
          user.online = false;
          user.socketId = null;
          io.emit('user_status', { userId: socket.userId, online: false });
          console.log(`${user.name} disconnected`);
        }
      } catch (error) {
        console.error('Disconnect error:', error);
      }
    }
  });
});

const PORT = process.env.PORT || 3001;
httpServer.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});
