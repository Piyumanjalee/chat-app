import { useRef, useState } from 'react';
import { useChat } from '../context/ChatContext';
import './ProfilePicture.css';

const ProfilePicture = () => {
  const { currentUser, updateProfilePicture, logout } = useChat();
  const fileInputRef = useRef(null);
  const [showMenu, setShowMenu] = useState(false);
  const [showProfileView, setShowProfileView] = useState(false);

  const handleImageSelect = (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => {
        updateProfilePicture(reader.result);
        setShowMenu(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAvatarClick = () => {
    setShowMenu(!showMenu);
  };

  const handleChangePhoto = () => {
    fileInputRef.current?.click();
    setShowMenu(false);
  };

  const handleViewProfile = () => {
    setShowProfileView(true);
    setShowMenu(false);
  };

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to logout?')) {
      logout();
      setShowMenu(false);
    }
  };

  const closeProfileView = () => {
    setShowProfileView(false);
  };

  if (!currentUser) return null;

  return (
    <>
      <div className="profile-picture-container">
        <input
          type="file"
          ref={fileInputRef}
          accept="image/*"
          onChange={handleImageSelect}
          style={{ display: 'none' }}
        />
        <div 
          className="profile-avatar-wrapper"
          onClick={handleAvatarClick}
          title="Click for options"
        >
          {currentUser.avatar.startsWith('data:image') ? (
            <img src={currentUser.avatar} alt={currentUser.name} className="profile-avatar-image" />
          ) : (
            <div className="profile-avatar-emoji">{currentUser.avatar}</div>
          )}
        </div>
        <div className="profile-info">
          <h3>{currentUser.name}</h3>
          <p className="profile-status">online</p>
        </div>

        {showMenu && (
          <div className="profile-menu">
            <div className="profile-menu-item" onClick={handleViewProfile}>
              <svg viewBox="0 0 24 24" width="20" height="20">
                <path fill="currentColor" d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z"/>
              </svg>
              View Profile
            </div>
            <div className="profile-menu-item" onClick={handleChangePhoto}>
              <svg viewBox="0 0 24 24" width="20" height="20">
                <path fill="currentColor" d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/>
              </svg>
              Change Profile Picture
            </div>
            <div className="profile-menu-item logout-item" onClick={handleLogout}>
              <svg viewBox="0 0 24 24" width="20" height="20">
                <path fill="currentColor" d="M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z"/>
              </svg>
              Logout
            </div>
          </div>
        )}
      </div>

      {showMenu && (
        <div className="profile-menu-backdrop" onClick={() => setShowMenu(false)} />
      )}

      {showProfileView && (
        <div className="profile-view-modal" onClick={closeProfileView}>
          <div className="profile-view-content" onClick={(e) => e.stopPropagation()}>
            <button className="profile-view-close" onClick={closeProfileView}>✕</button>
            <div className="profile-view-avatar">
              {currentUser.avatar.startsWith('data:image') ? (
                <img src={currentUser.avatar} alt={currentUser.name} />
              ) : (
                <div className="profile-view-emoji">{currentUser.avatar}</div>
              )}
            </div>
            <div className="profile-view-info">
              <h2>{currentUser.name}</h2>
              <p className="profile-view-status">Online</p>
              <div className="profile-view-details">
                <div className="profile-detail-item">
                  <span className="detail-label">Status</span>
                  <span className="detail-value">Available</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ProfilePicture;
