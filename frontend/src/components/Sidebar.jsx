import { useState } from 'react';
import { useChat } from '../context/ChatContext';
import ProfilePicture from './ProfilePicture';
import './Sidebar.css';

const Sidebar = () => {
  const { currentUser, users, activeChat, setActiveChat, conversations, getConversationId, unreadCounts, markAsRead, archiveChat, deleteChat, archivedChats } = useChat();
  const [searchQuery, setSearchQuery] = useState('');
  const [contextMenu, setContextMenu] = useState(null);
  const [showArchived, setShowArchived] = useState(false);

  const getLastMessage = (userId) => {
    const conversationId = getConversationId(currentUser?.id, userId);
    const msgs = conversations[conversationId] || [];
    return msgs[msgs.length - 1];
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  // Filter users based on search query and archive status
  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchQuery.toLowerCase());
    const isArchived = archivedChats.includes(user.id);
    return matchesSearch && (showArchived ? isArchived : !isArchived);
  });

  const handleSingleClick = (e, user) => {
    e.preventDefault();
    e.stopPropagation();
    
    // If right-click or context menu should open
    if (e.type === 'contextmenu') {
      setContextMenu({
        userId: user.id,
        userName: user.name,
        x: e.clientX,
        y: e.clientY
      });
    }
  };

  const handleClick = (user) => {
    // Regular click - open chat
    setActiveChat(user);
    markAsRead(user.id);
    setContextMenu(null);
  };

  const handleDoubleClick = (user) => {
    setActiveChat(user);
    markAsRead(user.id);
    setContextMenu(null);
  };

  const handleArchive = (userId) => {
    archiveChat(userId);
    setContextMenu(null);
  };

  const handleDelete = (userId) => {
    if (window.confirm('Delete this chat? All messages will be removed.')) {
      deleteChat(userId);
      setContextMenu(null);
    }
  };

  const closeContextMenu = () => {
    setContextMenu(null);
  };

  if (!currentUser) return null;

  return (
    <div className="sidebar" onClick={closeContextMenu}>
      <ProfilePicture />

      <div className="search-box">
        <input 
          type="text" 
          placeholder="Search or start new chat" 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <div className="archive-toggle">
        <button 
          className={`archive-btn ${showArchived ? 'active' : ''}`}
          onClick={() => setShowArchived(!showArchived)}
        >
          📁 {showArchived ? 'All Chats' : 'Archived'} {showArchived ? '' : `(${archivedChats.length})`}
        </button>
      </div>

      <div className="contacts-list">
        {filteredUsers.length === 0 ? (
          <div className="no-results">
            <p>No users found</p>
          </div>
        ) : (
          filteredUsers.map(user => {
          const lastMsg = getLastMessage(user.id);
          const unreadCount = unreadCounts[user.id] || 0;
          
          return (
            <div
              key={user.id}
              className={`contact-item ${activeChat?.id === user.id ? 'active' : ''}`}
              onClick={() => handleClick(user)}
              onContextMenu={(e) => handleSingleClick(e, user)}
            >
              <div className="avatar-container">
                <div className="avatar">
                  {user.avatar.startsWith('data:image') ? (
                    <img src={user.avatar} alt={user.name} className="avatar-image" />
                  ) : (
                    user.avatar
                  )}
                </div>
                {user.online && <span className="online-indicator"></span>}
              </div>
              <div className="contact-info">
                <div className="contact-header">
                  <h4>{user.name}</h4>
                  {lastMsg && <span className="time">{formatTime(lastMsg.timestamp)}</span>}
                </div>
                <p className="last-message">
                  {lastMsg ? (
                    <>
                      {lastMsg.from === currentUser.id && (
                        <span className={`message-status ${lastMsg.status === 'read' ? 'read' : ''}`}>
                          {lastMsg.status === 'delivered' || lastMsg.status === 'read' ? '✓✓ ' : '✓ '}
                        </span>
                      )}
                      {lastMsg.image ? (
                        <>
                          <span className="photo-icon">📷</span> Photo
                        </>
                      ) : (
                        lastMsg.text
                      )}
                    </>
                  ) : (
                    <span className="no-messages">No messages yet</span>
                  )}
                </p>
              </div>
              {unreadCount > 0 && (
                <div className="unread-badge">{unreadCount}</div>
              )}
            </div>
          );
        })
        )}
      </div>

      {contextMenu && (
        <div
          className="context-menu"
          style={{ top: contextMenu.y, left: contextMenu.x }}
          onClick={(e) => e.stopPropagation()}
        >
          <button onClick={() => handleArchive(contextMenu.userId)}>
            📁 {showArchived ? 'Unarchive Chat' : 'Archive Chat'}
          </button>
          <button onClick={() => handleDelete(contextMenu.userId)} className="delete-option">
            🗑️ Delete Chat
          </button>
        </div>
      )}
    </div>
  );
};

export default Sidebar;
