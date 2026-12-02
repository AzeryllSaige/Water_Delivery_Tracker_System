import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function ApplicationSettings() {
  const navigate = useNavigate();
  const { user, login } = useAuth();
  const [darkMode, setDarkMode] = useState(false);
  const [pushNotifications, setPushNotifications] = useState(true);
  const [emailDigests, setEmailDigests] = useState(true);

  const toggleDarkMode = () => {
    const newDarkMode = !darkMode;
    setDarkMode(newDarkMode);
    // Persist dark mode to localStorage
    localStorage.setItem('aquatrack_dark_mode', newDarkMode.toString());
    // Apply dark mode class to body
    document.body.classList.toggle('dark-mode', newDarkMode);
  };

  // Restore dark mode state on mount
  useEffect(() => {
    const saved = localStorage.getItem('aquatrack_dark_mode');
    if (saved !== null) {
      const isDark = JSON.parse(saved);
      setDarkMode(isDark);
      document.body.classList.toggle('dark-mode', isDark);
    }
  }, []);

  return (
    <div className="screen with-nav profile-screen">
      <div className="profile-header">
        <button
          className="back-btn"
          onClick={() => navigate('/profile')}
          aria-label="Back"
        >
          <Icon name="arrow-left" size={18} color="#0b6e99" />
        </button>
        <h1 className="profile-header-title">Application Settings</h1>
      </div>

      <div className="profile-scroll-content">
        {/* APPEARANCE Section */}
        <div className="profile-section">
          <h2 className="profile-section-title">APPEARANCE</h2>
          <div className="profile-card">
            <div className="profile-card-header">
              <Icon name="moon" size={18} color="#0b6e99" />
              <span className="profile-card-label">Dark mode</span>
            </div>
            <div className="profile-card-content">
              <label className="toggle-label">
                <input
                  type="checkbox"
                  checked={darkMode}
                  onChange={toggleDarkMode}
                  className="toggle-switch"
                />
                <span className="toggle-slider"></span>
              </label>
              <span className="toggle-description">Switch app appearance</span>
            </div>
          </div>
        </div>

        {/* NOTIFICATIONS Section */}
        <div className="profile-section">
          <h2 className="profile-section-title">NOTIFICATIONS</h2>
          <div className="profile-card">
            <div className="profile-card-header">
              <Icon name="bell" size={18} color="#0b6e99" />
              <span className="profile-card-label">Push Notifications</span>
            </div>
            <div className="profile-card-content">
              <label className="toggle-label">
                <input
                  type="checkbox"
                  checked={pushNotifications}
                  onChange={() => setPushNotifications(!pushNotifications)}
                  className="toggle-switch"
                />
                <span className="toggle-slider"></span>
              </label>
              <span className="notification-description">Order updates and promos</span>
            </div>
          </div>
          <div className="profile-card">
            <div className="profile-card-header">
              <Icon name="envelope" size={18} color="#0b6e99" />
              <span className="profile-card-label">Email Digests</span>
            </div>
            <div className="profile-card-content">
              <label className="toggle-label">
                <input
                  type="checkbox"
                  checked={emailDigests}
                  onChange={() => setEmailDigests(!emailDigests)}
                  className="toggle-switch"
                />
                <span className="toggle-slider"></span>
              </label>
              <span className="notification-description">Daily summary at 8:00 PM</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}