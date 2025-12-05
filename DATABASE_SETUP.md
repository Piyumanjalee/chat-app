# Chat App - Database Setup Guide

## Database Integration Completed! ✅

Your chat app now saves all user accounts and messages to a MongoDB database.

## What's Been Added:

1. **Database Models:**
   - `User.js` - Stores user accounts (userId, name, avatar, status, online status)
   - `Message.js` - Stores all chat messages with timestamps and read status

2. **Features:**
   - ✅ User registration saved to database
   - ✅ All messages persisted in database
   - ✅ User avatars and profiles saved
   - ✅ Message history maintained
   - ✅ Online/offline status tracking

## Setup Options:

### Option 1: MongoDB Atlas (Cloud - Recommended, Easy Setup)

1. Go to https://www.mongodb.com/cloud/atlas/register
2. Create a free account
3. Create a free cluster (M0 Free tier)
4. Click "Connect" → "Connect your application"
5. Copy the connection string (looks like: `mongodb+srv://username:password@cluster.mongodb.net/chat-app`)
6. Open `backend/.env` file
7. Replace the `MONGODB_URI` line with your connection string:
   ```
   MONGODB_URI=mongodb+srv://your-username:your-password@cluster.mongodb.net/chat-app
   ```
8. Restart the server

### Option 2: Local MongoDB (Requires Installation)

1. Download MongoDB Community Server from: https://www.mongodb.com/try/download/community
2. Install MongoDB on your computer
3. Start MongoDB service:
   ```powershell
   mongod --dbpath C:\data\db
   ```
4. The default connection string in `.env` should work:
   ```
   MONGODB_URI=mongodb://localhost:27017/chat-app
   ```
5. Restart the server

## Current Status:

- ✅ Database code integrated
- ✅ Models created (User, Message)
- ✅ Environment variables configured
- ⏳ Waiting for MongoDB connection

## To Start Your App:

**Backend:**
```powershell
cd backend
npm start
```

**Frontend:**
```powershell
cd frontend
npm run dev
```

## How It Works:

1. **User Registration:**
   - When someone logs in, their account is automatically created in the database
   - User details (name, avatar, status) are saved permanently

2. **Messages:**
   - Every message sent is saved to the database
   - Messages persist even if the server restarts
   - Full chat history is maintained

3. **Profile Updates:**
   - Avatar changes are saved to the database
   - Status updates are persisted

## Testing:

Once MongoDB is connected:
1. Create a new user account
2. Send messages
3. Restart the server
4. Log back in - your account and messages should still be there!

## Troubleshooting:

**Error: "MongoDB connection error"**
- Check your `MONGODB_URI` in `.env` file
- For Atlas: Make sure your IP is whitelisted in Network Access
- For Local: Make sure MongoDB service is running

**Error: "Authentication failed"**
- Check username and password in connection string
- For Atlas: Create a database user in Database Access

## Environment Variables:

Your `.env` file contains:
- `MONGODB_URI` - Database connection string
- `PORT` - Server port (default: 3001)
- `FRONTEND_URL` - Frontend URL for CORS (default: http://localhost:5173)
