import { ChatProvider, useChat } from './context/ChatContext';
import Sidebar from './components/Sidebar';
import ChatWindow from './components/ChatWindow';
import Login from './components/Login';
import './App.css';

function ChatApp() {
  const { currentUser } = useChat();

  if (!currentUser) {
    return <Login />;
  }

  return (
    <div className="app-container">
      <Sidebar />
      <ChatWindow />
    </div>
  );
}

function App() {
  return (
    <ChatProvider>
      <ChatApp />
    </ChatProvider>
  );
}

export default App;
