import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import StatusBar from '../../components/StatusBar.jsx'
import BottomNav from '../../components/BottomNav.jsx'
import Icon from '../../components/Icon.jsx'
import { useI18n } from '../../i18n.jsx'

const languages = [
  { code: 'English', label: 'English', subtext: 'English (US)' },
  { code: 'Filipino', label: 'Filipino', subtext: 'Wikang Filipino' },
  { code: 'Cebuano', label: 'Bisaya', subtext: 'Binisaya (Cebuano)' },
]

export default function RiderLanguage() {
  const navigate = useNavigate()
  const [selectedLanguage, setSelectedLanguage] = useState('English')
  const { setLanguage } = useI18n()

  useEffect(() => {
    const saved = localStorage.getItem('aquatrack_language')
    if (saved) setSelectedLanguage(saved)
  }, [])

  const handleSave = () => {
    localStorage.setItem('aquatrack_language', selectedLanguage)
    setLanguage(selectedLanguage)
    navigate('/rider/settings')
  }

  return (
    <div className="screen with-nav profile-screen">
      <StatusBar />

      <div className="edit-header">
        <button
          type="button"
          className="edit-back-btn"
          onClick={() => navigate(-1)}
          aria-label="Back"
        >
          <Icon name="arrow-left" size={18} color="#0b6e99" />
        </button>
        <h1 className="edit-header-title">Language</h1>
      </div>

      <div className="edit-scroll-content">
        <div className="profile-card">
          {languages.map((language) => (
            <div key={language.code} className="language-row">
              <div className="language-content">
                <span className="language-label">{language.label}</span>
                <span className="language-subtext">{language.subtext}</span>
              </div>
              <label className="language-radio">
                <input
                  type="radio"
                  name="rider-language"
                  value={language.code}
                  checked={selectedLanguage === language.code}
                  onChange={() => setSelectedLanguage(language.code)}
                />
              </label>
            </div>
          ))}
        </div>

        <div className="edit-actions">
          <button
            type="button"
            className="edit-btn-cancel"
            onClick={() => navigate(-1)}
          >
            Cancel
          </button>
          <button type="button" className="edit-btn-save" onClick={handleSave}>
            Save language
          </button>
        </div>
      </div>

      <BottomNav />
    </div>
  )
}
