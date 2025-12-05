import { useState } from 'react';
import { useChat } from '../context/ChatContext';
import './Login.css';

const Login = () => {
  const { login } = useChat();
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [avatar, setAvatar] = useState('👤');

  const avatars = ['👨', '👩', '👱‍♂️', '👱‍♀️', '🧔', '👩‍🦰', '👨‍🦱', '👩‍🦱', '🧑', '👴', '👵', '😀', '😎', '🤓', '😊'];

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (isLogin) {
      // Login - Check credentials from database
      if (!username || !password) {
        alert('Please enter username and password');
        return;
      }
      
      console.log('Attempting login for:', username);
      
      try {
        // Call login API to verify credentials
        const response = await fetch('http://localhost:3001/api/auth/login', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            username: username.toLowerCase(),
            password: password
          })
        });
        
        const data = await response.json();
        
        if (!response.ok) {
          // Login failed
          alert(data.error || 'Invalid username or password');
          return;
        }
        
        // Login successful - connect via socket
        console.log('Login successful:', data.user);
        await login(data.user.userId, data.user.avatar);
        console.log('Login complete');
        
      } catch (error) {
        console.error('Login failed:', error);
        alert('Login failed. Please check your connection and try again.');
      }
    } else {
      // Create Account - Register new user
      if (!username || !password || !confirmPassword) {
        alert('Please fill in all fields');
        return;
      }
      if (password !== confirmPassword) {
        alert('Passwords do not match');
        return;
      }
      if (password.length < 6) {
        alert('Password must be at least 6 characters long');
        return;
      }
      
      console.log('Creating account for:', username, 'with avatar:', avatar);
      
      try {
        // Call register API to create account
        const response = await fetch('http://localhost:3001/api/auth/register', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            username: username.toLowerCase(),
            password: password,
            avatar: avatar
          })
        });
        
        const data = await response.json();
        
        if (!response.ok) {
          // Registration failed
          alert(data.error || 'Failed to create account');
          return;
        }
        
        // Account created successfully - now login
        console.log('Account created successfully:', data.user);
        await login(data.user.userId, data.user.avatar);
        console.log('Account created and logged in');
        
      } catch (error) {
        console.error('Account creation failed:', error);
        alert('Failed to create account. Please try again.');
      }
    }
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <h1>💬 Gonko Chat Web</h1>
        <p className="subtitle">{isLogin ? 'Welcome back!' : 'Create your account'}</p>
        
        <div className="auth-tabs">
          <button 
            className={`tab ${isLogin ? 'active' : ''}`}
            onClick={() => setIsLogin(true)}
          >
            Login
          </button>
          <button 
            className={`tab ${!isLogin ? 'active' : ''}`}
            onClick={() => setIsLogin(false)}
          >
            Create Account
          </button>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          {!isLogin && (
            <div className="avatar-selector">
              <label>Choose Avatar</label>
              <div className="avatar-grid">
                {avatars.map((av) => (
                  <div
                    key={av}
                    className={`avatar-option ${avatar === av ? 'selected' : ''}`}
                    onClick={() => setAvatar(av)}
                  >
                    {av}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="form-group">
            <label>Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your username"
              autoFocus
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
            />
          </div>

          {!isLogin && (
            <div className="form-group">
              <label>Confirm Password</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm your password"
              />
            </div>
          )}

          <button type="submit" className="submit-btn">
            {isLogin ? 'Login' : 'Create Account'}
          </button>
        </form>

        <p className="switch-text">
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <span className="switch-link" onClick={() => setIsLogin(!isLogin)}>
            {isLogin ? 'Create one' : 'Login'}
          </span>
        </p>
      </div>
    </div>
  );
};

export default Login;
