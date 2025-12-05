import { useEffect, useRef, useState } from 'react';
import { useChat } from '../context/ChatContext';
import './ChatWindow.css';

const ChatWindow = () => {
  const { currentUser, activeChat, conversations, getConversationId, sendMessage, loadMessages, startTyping, stopTyping, typingUsers, deleteMessage, wallpaper, setWallpaper } = useChat();
  const [messageText, setMessageText] = useState('');
  const [selectedImage, setSelectedImage] = useState(null);
  const [showProfileView, setShowProfileView] = useState(false);
  const [showWallpaperMenu, setShowWallpaperMenu] = useState(false);
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const fileInputRef = useRef(null);
  const wallpaperInputRef = useRef(null);

  const conversationId = currentUser && activeChat ? getConversationId(currentUser.id, activeChat.id) : null;
  const messages = conversationId ? (conversations[conversationId] || []) : [];

  useEffect(() => {
    if (conversationId) {
      loadMessages(conversationId);
    }
  }, [conversationId, loadMessages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = (e) => {
    e.preventDefault();
    if ((messageText.trim() || selectedImage) && activeChat) {
      sendMessage(activeChat.id, messageText, selectedImage);
      setMessageText('');
      setSelectedImage(null);
      stopTyping(activeChat.id);
    }
  };

  const handleImageSelect = (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setSelectedImage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleTyping = (e) => {
    setMessageText(e.target.value);
    
    if (e.target.value && activeChat) {
      startTyping(activeChat.id);
      
      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = setTimeout(() => {
        stopTyping(activeChat.id);
      }, 1000);
    }
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  const handleDeleteMessage = (messageId) => {
    if (window.confirm('Delete this message?')) {
      deleteMessage(messageId, conversationId);
    }
  };

  const wallpapers = [
    { id: 'default', name: 'Default', color: '#efeae2', pattern: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iYSIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIj48cGF0aCBmaWxsPSJub25lIiBzdHJva2U9IiNkZGQ4Y2MiIHN0cm9rZS13aWR0aD0iMC41IiBkPSJNMCAyMGgyME0yMCAwdjIwIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2EpIi8+PC9zdmc+' },
    { id: 'dark', name: 'Dark', color: '#0d1418', pattern: null },
    { id: 'blue', name: 'Ocean Blue', color: '#1e3a5f', pattern: null },
    { id: 'green', name: 'Nature Green', color: '#1a3d2e', pattern: null },
    { id: 'purple', name: 'Purple Dream', color: '#2d1b3d', pattern: null },
    { id: 'pink', name: 'Rose Pink', color: '#3d1f2e', pattern: null },
  ];

  const solidColors = [
    '#FFFFFF', '#F0F0F0', '#E0E0E0', '#D0D0D0',
    '#FFE4E1', '#FFB6C1', '#FF69B4', '#FF1493',
    '#E6E6FA', '#D8BFD8', '#DA70D6', '#BA55D3',
    '#B0E0E6', '#87CEEB', '#4682B4', '#1E90FF',
    '#98FB98', '#90EE90', '#00FA9A', '#00FF7F',
    '#FFFFE0', '#FFFF00', '#FFD700', '#FFA500',
    '#FFE4B5', '#FFDEAD', '#F4A460', '#D2691E',
    '#000000', '#2F4F4F', '#696969', '#A9A9A9',
  ];

  const handleWallpaperChange = (wallpaperId) => {
    setWallpaper(wallpaperId);
    setShowWallpaperMenu(false);
  };

  const handleColorChange = (color) => {
    setWallpaper(color);
  };

  const handleCustomWallpaper = (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setWallpaper(reader.result);
        setShowWallpaperMenu(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const getWallpaperStyle = () => {
    const selected = wallpapers.find(w => w.id === wallpaper);
    if (selected) {
      return {
        background: selected.color,
        backgroundImage: selected.pattern ? `url('${selected.pattern}')` : 'none'
      };
    }
    // Check if it's a hex color
    if (wallpaper.startsWith('#')) {
      return {
        background: wallpaper,
        backgroundImage: 'none'
      };
    }
    // Custom wallpaper (image)
    return {
      backgroundImage: `url('${wallpaper}')`,
      backgroundSize: 'cover',
      backgroundPosition: 'center'
    };
  };

  if (!activeChat) {
    return (
      <div className="chat-window empty">
        <div className="empty-state">
          <h2>💬 Gonko Chat</h2>
          <p>Select a chat to start messaging</p>
        </div>
      </div>
    );
  }

  const isTyping = typingUsers.has(activeChat.id);

  return (
    <>
      <div className="chat-window">
        <div className="chat-header">
          <div className="chat-user-info">
            <div 
              className="avatar clickable" 
              onClick={() => setShowProfileView(true)}
              title="View profile"
            >
              {activeChat.avatar.startsWith('data:image') ? (
                <img src={activeChat.avatar} alt={activeChat.name} className="avatar-image" />
              ) : (
                activeChat.avatar
              )}
            </div>
            <div>
              <h3>{activeChat.name}</h3>
              <p className="online-status">
                {activeChat.online ? 'online' : 'offline'}
              </p>
            </div>
          </div>
          <div className="header-actions">
            <button 
              className="call-btn" 
              onClick={() => alert('Voice call feature coming soon!')}
              title="Voice call"
            >
              📞
            </button>
            <button 
              className="wallpaper-btn" 
              onClick={() => setShowWallpaperMenu(!showWallpaperMenu)}
              title="Change wallpaper"
            >
              🎨
            </button>
          </div>
        </div>

      <div className="messages-container" style={getWallpaperStyle()}>
        {messages.map(msg => (
          <div
            key={msg.id}
            className={`message ${msg.from === currentUser.id ? 'sent' : 'received'}`}
          >
            <div className="message-content">
              {msg.image && (
                <div className="message-image">
                  <img src={msg.image} alt="Shared" />
                </div>
              )}
              {msg.text && <p>{msg.text}</p>}
              <span className="message-time">
                {formatTime(msg.timestamp)}
                {msg.from === currentUser.id && (
                  <span className={`message-status ${msg.status === 'read' ? 'read' : ''}`}>
                    {msg.status === 'sent' && (
                      <svg viewBox="0 0 16 15" width="16" height="15">
                        <path fill="currentColor" d="M15.01 3.316l-.478-.372a.365.365 0 0 0-.51.063L8.666 9.879a.32.32 0 0 1-.484.033l-.358-.325a.319.319 0 0 0-.484.032l-.378.483a.418.418 0 0 0 .036.541l1.32 1.266c.143.14.361.125.484-.033l6.272-8.048a.366.366 0 0 0-.064-.512z"/>
                      </svg>
                    )}
                    {msg.status === 'delivered' && (
                      <svg viewBox="0 0 16 15" width="16" height="15">
                        <path fill="currentColor" d="M15.01 3.316l-.478-.372a.365.365 0 0 0-.51.063L8.666 9.879a.32.32 0 0 1-.484.033l-.358-.325a.319.319 0 0 0-.484.032l-.378.483a.418.418 0 0 0 .036.541l1.32 1.266c.143.14.361.125.484-.033l6.272-8.048a.366.366 0 0 0-.064-.512zm-4.1 0l-.478-.372a.365.365 0 0 0-.51.063L4.566 9.879a.32.32 0 0 1-.484.033L1.891 7.769a.366.366 0 0 0-.515.006l-.423.433a.364.364 0 0 0 .006.514l3.258 3.185c.143.14.361.125.484-.033l6.272-8.048a.365.365 0 0 0-.063-.51z"/>
                      </svg>
                    )}
                    {msg.status === 'read' && (
                      <svg viewBox="0 0 16 15" width="16" height="15">
                        <path fill="currentColor" d="M15.01 3.316l-.478-.372a.365.365 0 0 0-.51.063L8.666 9.879a.32.32 0 0 1-.484.033l-.358-.325a.319.319 0 0 0-.484.032l-.378.483a.418.418 0 0 0 .036.541l1.32 1.266c.143.14.361.125.484-.033l6.272-8.048a.366.366 0 0 0-.064-.512zm-4.1 0l-.478-.372a.365.365 0 0 0-.51.063L4.566 9.879a.32.32 0 0 1-.484.033L1.891 7.769a.366.366 0 0 0-.515.006l-.423.433a.364.364 0 0 0 .006.514l3.258 3.185c.143.14.361.125.484-.033l6.272-8.048a.365.365 0 0 0-.063-.51z"/>
                      </svg>
                    )}
                  </span>
                )}
              </span>
              {msg.from === currentUser.id && (
                <button 
                  className="delete-btn" 
                  onClick={() => handleDeleteMessage(msg.id)}
                  aria-label="Delete message"
                  title="Delete message"
                >
                  ✕
                </button>
              )}
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="typing-indicator">
            <div className="typing-dots">
              <span></span>
              <span></span>
              <span></span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {showWallpaperMenu && (
        <div className="wallpaper-menu">
          <h4>Choose Wallpaper</h4>
          
          <div className="wallpaper-section">
            <h5>Presets</h5>
            <div className="wallpaper-grid">
              {wallpapers.map(wp => (
                <div
                  key={wp.id}
                  className={`wallpaper-option ${wallpaper === wp.id ? 'active' : ''}`}
                  onClick={() => handleWallpaperChange(wp.id)}
                  style={{ 
                    background: wp.color,
                    backgroundImage: wp.pattern ? `url('${wp.pattern}')` : 'none'
                  }}
                >
                  <span className="wallpaper-name">{wp.name}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="wallpaper-section">
            <h5>Solid Colors</h5>
            <div className="color-grid">
              {solidColors.map((color, index) => (
                <div
                  key={index}
                  className={`color-option ${wallpaper === color ? 'active' : ''}`}
                  onClick={() => handleColorChange(color)}
                  style={{ background: color }}
                  title={color}
                />
              ))}
            </div>
          </div>

          <div className="wallpaper-section">
            <button className="custom-wallpaper-btn" onClick={() => wallpaperInputRef.current?.click()}>
              📁 Upload Custom Image
            </button>
          </div>

          <input
            type="file"
            ref={wallpaperInputRef}
            accept="image/*"
            onChange={handleCustomWallpaper}
            style={{ display: 'none' }}
          />
        </div>
      )}

      <form className="message-input" onSubmit={handleSend}>
        {selectedImage && (
          <div className="image-preview">
            <img src={selectedImage} alt="Preview" />
            <button type="button" className="remove-image" onClick={removeImage}>✕</button>
          </div>
        )}
        <div className="input-row">
          <input
            type="file"
            ref={fileInputRef}
            accept="image/*"
            onChange={handleImageSelect}
            style={{ display: 'none' }}
          />
          <button 
            type="button" 
            className="attach-btn"
            onClick={() => fileInputRef.current?.click()}
            title="Attach image"
          >
            <svg viewBox="0 0 24 24" width="24" height="24">
              <path fill="currentColor" d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/>
            </svg>
          </button>
          <input
            type="text"
            value={messageText}
            onChange={handleTyping}
            placeholder="Type a message"
            autoFocus
          />
          <button type="submit" disabled={!messageText.trim() && !selectedImage}>
            <svg viewBox="0 0 24 24" width="24" height="24">
              <path fill="currentColor" d="M2 21l21-9L2 3v7l15 2-15 2z"/>
            </svg>
          </button>
        </div>
      </form>
    </div>

    {showProfileView && (
      <div className="profile-view-modal" onClick={() => setShowProfileView(false)}>
        <div className="profile-view-content" onClick={(e) => e.stopPropagation()}>
          <button className="profile-view-close" onClick={() => setShowProfileView(false)}>✕</button>
          <div className="profile-view-avatar">
            {activeChat.avatar.startsWith('data:image') ? (
              <img src={activeChat.avatar} alt={activeChat.name} />
            ) : (
              <div className="profile-view-emoji">{activeChat.avatar}</div>
            )}
          </div>
          <div className="profile-view-info">
            <h2>{activeChat.name}</h2>
            <p className="profile-view-status">{activeChat.online ? 'Online' : 'Offline'}</p>
            <div className="profile-view-details">
              <div className="profile-detail-item">
                <span className="detail-label">Status</span>
                <span className="detail-value">{activeChat.online ? 'Available' : 'Away'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    )}
    </>
  );
};

export default ChatWindow;
