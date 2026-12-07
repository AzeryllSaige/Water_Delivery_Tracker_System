import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useI18n } from '../i18n.jsx';

export default function Language() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { setLanguage } = useI18n();
  const [selectedLanguage, setSelectedLanguage] = useState(user?.language || 'English');
  const languages = [
    { code: 'English', label: 'English', subtext: 'English' },
    { code: 'Filipino', label: 'Filipino', subtext: 'Wikang Filipino' },
    { code: 'Cebuano', label: 'Bisaya', subtext: 'Binisaya (Cebuano)' }
  ];

  useEffect(() => {
    const saved = localStorage.getItem('aquatrack_language');
    if (saved) setSelectedLanguage(saved);
  }, []);

  const handleSave = () => {
    localStorage.setItem('aquatrack_language', selectedLanguage);
    setLanguage(selectedLanguage);
    navigate('/profile');
  };

  return (
    <div className="screen with-nav profile-screen">
      <div className="edit-header">
        <button
          className="edit-back-btn"
          onClick={() => navigate('/profile')}
          aria-label="Back"
        >
          <Icon name="arrow-left" size={18} color="#0b6e99" />
        </button>
        <h1 className="edit-header-title">Language</h1>
      </div>

      <div className="edit-scroll-content">
        <div className="profile-card">
          {languages.map((lang) => (
            <div key={lang.code} className="language-row">
              <div className="language-content">
                <span className="language-label">{lang.label}</span>
                <span className="language-subtext">{lang.subtext}</span>
              </div>
              <label className="language-radio">
                <input
                  type="radio"
                  name="language"
                  value={lang.code}
                  checked={selectedLanguage === lang.code}
                  onChange={() => setSelectedLanguage(lang.code)}
                />
              </label>
            </div>
          ))}
        </div>

        <div className="edit-actions">
          <button className="edit-btn-cancel" onClick={() => navigate('/profile')}>
            Cancel
          </button>
          <button className="edit-btn-save" onClick={handleSave}>
            Save language
          </button>
        </div>
      </div>
    </div>
  );
}