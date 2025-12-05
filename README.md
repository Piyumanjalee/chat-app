# 💬 WhatsApp Clone - Real-time Chat Application

A fully functional WhatsApp-like chat application built with React, Node.js, Express, and Socket.IO.

## Features

✅ **Real-time messaging** - Instant message delivery using WebSockets  
✅ **Multiple conversations** - Chat with different users  
✅ **Online status** - See who's online/offline  
✅ **Typing indicators** - See when someone is typing  
✅ **Message timestamps** - Track when messages were sent  
✅ **WhatsApp-like UI** - Familiar and clean interface  
✅ **Responsive design** - Works on desktop and mobile  

## Tech Stack

**Frontend:**
- React 19
- Socket.IO Client
- Vite
- Context API for state management

**Backend:**
- Node.js
- Express
- Socket.IO
- In-memory data storage

## Getting Started

### Prerequisites

- Node.js 18+ installed
- npm or yarn

### Installation & Running

1. **Install Backend Dependencies**
   ```powershell
   cd backend
   npm install
   ```

2. **Install Frontend Dependencies**
   ```powershell
   cd ../frontend
   npm install
   ```

3. **Start the Backend Server** (in one terminal)
   ```powershell
   cd backend
   npm start
   ```
   Backend will run on `http://localhost:3001`

4. **Start the Frontend** (in another terminal)
   ```powershell
   cd frontend
   npm run dev
   ```
   Frontend will run on `http://localhost:5173`

5. **Open Multiple Browser Windows**
   - Open `http://localhost:5173` in 2+ browser windows
   - Select different users in each window
   - Start chatting!

## How to Use

1. **Login**: Select a user from the login screen
2. **Select Contact**: Click on a contact in the sidebar to open a chat
3. **Send Messages**: Type your message and press Enter or click Send
4. **See Real-time Updates**: 
   - Messages appear instantly in both windows
   - Online status updates automatically
   - Typing indicators show when someone is typing

## Project Structure

```
chat-app/
├── backend/
│   ├── server.js          # Main server with Socket.IO
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Sidebar.jsx        # Contacts list
│   │   │   ├── ChatWindow.jsx     # Messages display
│   │   │   └── Login.jsx          # User selection
│   │   ├── context/
│   │   │   └── ChatContext.jsx    # State management
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
└── README.md
```

## Demo Users

- 👩 Alice Johnson
- 👨 Bob Smith
- 👱‍♀️ Carol White
- 🧔 David Brown
- 👩‍🦰 Emma Davis

## Future Enhancements

- [ ] Persistent storage (MongoDB/PostgreSQL)
- [ ] File/image sharing
- [ ] Group chats
- [ ] Voice/video calls
- [ ] Message read receipts
- [ ] User authentication
- [ ] Search functionality
- [ ] Emoji picker
- [ ] Dark mode

## License

MIT
