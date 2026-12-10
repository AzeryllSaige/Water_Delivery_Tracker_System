import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import { getSavedTheme, persistTheme } from '../utils/theme.js';

export default function ApplicationSettings() {
  const navigate = useNavigate();
  const [darkMode, setDarkMode] = useState(getSavedTheme);
  const [pushNotifications, setPushNotifications] = useState(true);
  const [emailDigests, setEmailDigests] = useState(true);

  const toggleDarkMode = () => {
    const newDarkMode = !darkMode;
    setDarkMode(newDarkMode);
    persistTheme(newDarkMode);
  };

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
          <div className="profile-card application-setting-card">
            <div className="application-setting-main">
              <span className="application-setting-icon">
                <Icon name="moon" size={20} color="#0b6e99" />
              </span>
              <span className="application-setting-copy">
                <span className="profile-card-label">Dark mode</span>
                <span className="toggle-description">
                  Switch app appearance
                </span>
              </span>
            </div>
            <label className="toggle-label">
              <input
                type="checkbox"
                checked={darkMode}
                onChange={toggleDarkMode}
                className="toggle-switch"
                aria-label="Dark mode"
              />
              <span className="toggle-slider"></span>
            </label>
          </div>
        </div>

        {/* NOTIFICATIONS Section */}
        <div className="profile-section">
          <h2 className="profile-section-title">NOTIFICATIONS</h2>
          <div className="profile-card application-setting-card">
            <div className="application-setting-main">
              <span className="application-setting-icon">
                <Icon name="bell" size={20} color="#0b6e99" />
              </span>
              <span className="application-setting-copy">
                <span className="profile-card-label">Push Notifications</span>
                <span className="notification-description">
                  Order updates and promos
                </span>
              </span>
            </div>
            <label className="toggle-label">
              <input
                type="checkbox"
                checked={pushNotifications}
                onChange={() => setPushNotifications(!pushNotifications)}
                className="toggle-switch"
                aria-label="Push Notifications"
              />
              <span className="toggle-slider"></span>
            </label>
          </div>
          <div className="profile-card application-setting-card">
            <div className="application-setting-main">
              <span className="application-setting-icon">
                <Icon name="envelope" size={20} color="#0b6e99" />
              </span>
              <span className="application-setting-copy">
                <span className="profile-card-label">Email Digests</span>
                <span className="notification-description">
                  Daily summary at 8:00 PM
                </span>
              </span>
            </div>
            <label className="toggle-label">
              <input
                type="checkbox"
                checked={emailDigests}
                onChange={() => setEmailDigests(!emailDigests)}
                className="toggle-switch"
                aria-label="Email Digests"
              />
              <span className="toggle-slider"></span>
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}