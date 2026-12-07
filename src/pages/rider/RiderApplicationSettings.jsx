import { useState, useEffect } from 'react'
import StatusBar from '../../components/StatusBar.jsx'
import BottomNav from '../../components/BottomNav.jsx'
import Icon from '../../components/Icon.jsx'
import { useI18n } from '../../i18n.jsx'

export default function RiderApplicationSettings() {
  const [darkMode, setDarkMode] = useState(false)
  const [pushNotifications, setPushNotifications] = useState(true)
  const [emailDigests, setEmailDigests] = useState(true)
  const [language, setLanguage] = useState('English')
  const [languageOpen, setLanguageOpen] = useState(false)
  const { setLanguage: setGlobalLanguage } = useI18n()

  // Load settings from localStorage
  useEffect(() => {
    const savedDarkMode =
      localStorage.getItem('aquatrack_dark_mode') ??
      localStorage.getItem('rider_dark_mode')
    const savedPush =
      localStorage.getItem('aquatrack_push_notifications') ??
      localStorage.getItem('rider_push_notifications')
    const savedEmail =
      localStorage.getItem('aquatrack_email_digests') ??
      localStorage.getItem('rider_email_digests')
    const savedLanguage = localStorage.getItem('aquatrack_language')

    if (savedDarkMode !== null) {
      const enabled = savedDarkMode === 'true'
      setDarkMode(enabled)
      document.documentElement.dataset.theme = enabled ? 'dark' : 'light'
      document.body.classList.toggle('dark-mode', enabled)
    }
    if (savedPush !== null) setPushNotifications(savedPush === 'true')
    if (savedEmail !== null) setEmailDigests(savedEmail === 'true')
    if (savedLanguage) setLanguage(savedLanguage)
  }, [])

  // Save settings to localStorage
  const handleDarkModeChange = (checked) => {
    setDarkMode(checked)
    localStorage.setItem('aquatrack_dark_mode', checked.toString())
    localStorage.setItem('rider_dark_mode', checked.toString())
    document.documentElement.dataset.theme = checked ? 'dark' : 'light'
    document.body.classList.toggle('dark-mode', checked)
  }

  const handlePushChange = (checked) => {
    setPushNotifications(checked)
    localStorage.setItem('aquatrack_push_notifications', checked.toString())
    localStorage.setItem('rider_push_notifications', checked.toString())
  }

  const handleEmailChange = (checked) => {
    setEmailDigests(checked)
    localStorage.setItem('aquatrack_email_digests', checked.toString())
    localStorage.setItem('rider_email_digests', checked.toString())
  }

  const languageLabel =
    language === 'English'
      ? 'English (US)'
      : language
  const languages = [
    { code: 'English', label: 'English (US)' },
    { code: 'Filipino', label: 'Filipino' },
    { code: 'Cebuano', label: 'Bisaya' },
  ]

  const handleLanguageChange = (selectedLanguage) => {
    setLanguage(selectedLanguage)
    localStorage.setItem('aquatrack_language', selectedLanguage)
    setGlobalLanguage(selectedLanguage)
    setLanguageOpen(false)
  }

  return (
    <div className="screen with-nav">
      <StatusBar />

      {/* Header */}
      <header className="settings-header">
        <div className="settings-icon-bg">
          <Icon name="settings" size={24} color="#0b7aad" />
        </div>
        <h1 className="settings-title">Application Settings</h1>
      </header>

      {/* Settings Content */}
      <main className="settings-content">
        {/* Appearance Section */}
        <section className="settings-section">
          <h2 className="section-label">Appearance</h2>
          <div className="settings-card">
            {/* Dark Mode Row */}
            <div className="settings-row">
              <div className="row-left">
                <div className="icon-wrap">
                  <Icon name="moon" size={20} color="#0b7aad" />
                </div>
                <div className="text-group">
                  <h3 className="row-title">Dark mode</h3>
                  <p className="row-subtitle">Switch app appearance</p>
                </div>
              </div>
              <Toggle checked={darkMode} onChange={handleDarkModeChange} />
            </div>
            <div className="settings-divider" />
            {/* Language Row */}
            <button
              type="button"
              className="settings-row with-chevron"
              onClick={() => setLanguageOpen((open) => !open)}
              aria-label={`Change language, current language ${languageLabel}`}
              aria-expanded={languageOpen}
            >
              <div className="row-left">
                <div className="icon-wrap">
                  <Icon name="globe" size={20} color="#0b7aad" />
                </div>
                <div className="text-group">
                  <h3 className="row-title">Language</h3>
                  <p className="row-subtitle">{languageLabel}</p>
                </div>
              </div>
              <Icon name="chevron-right" size={18} color="#94a3b8" />
            </button>
            {languageOpen && (
              <div className="rider-language-options" role="radiogroup" aria-label="Language">
                {languages.map((item) => (
                  <button
                    type="button"
                    key={item.code}
                    className={`rider-language-option ${language === item.code ? 'active' : ''}`}
                    role="radio"
                    aria-checked={language === item.code}
                    onClick={() => handleLanguageChange(item.code)}
                  >
                    <span>{item.label}</span>
                    {language === item.code && (
                      <Icon name="check" size={18} color="#0b7aad" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Notifications Section */}
        <section className="settings-section">
          <h2 className="section-label">Notifications</h2>
          <div className="settings-card">
            {/* Push Notifications Row */}
            <div className="settings-row">
              <div className="row-left">
                <div className="icon-wrap">
                  <Icon name="bell" size={22} color="#0b7aad" />
                </div>
                <div className="text-group">
                  <h3 className="row-title">Push Notifications</h3>
                  <p className="row-subtitle">New order and alerts</p>
                </div>
              </div>
              <Toggle checked={pushNotifications} onChange={handlePushChange} />
            </div>
            <div className="settings-divider" />
            {/* Email Digests Row */}
            <div className="settings-row">
              <div className="row-left">
                <div className="icon-wrap">
                  <Icon name="mail" size={20} color="#0b7aad" />
                </div>
                <div className="text-group">
                  <h3 className="row-title">Email Digests</h3>
                  <p className="row-subtitle">Daily summary at 8:00 PM</p>
                </div>
              </div>
              <Toggle checked={emailDigests} onChange={handleEmailChange} />
            </div>
          </div>
        </section>
      </main>

      <BottomNav />
    </div>
  )
}

// Toggle Switch Component
function Toggle({ checked, onChange }) {
  return (
    <button
      type="button"
      className={`rider-toggle-switch ${checked ? 'active' : ''}`}
      onClick={() => onChange(!checked)}
      aria-checked={checked}
      role="switch"
    >
      <span className="toggle-thumb" />
    </button>
  )
}