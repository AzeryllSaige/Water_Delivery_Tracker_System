import { useState, useEffect } from 'react'
import StatusBar from '../../components/StatusBar.jsx'
import BottomNav from '../../components/BottomNav.jsx'
import Icon from '../../components/Icon.jsx'

export default function RiderApplicationSettings() {
  const [darkMode, setDarkMode] = useState(false)
  const [pushNotifications, setPushNotifications] = useState(true)
  const [emailDigests, setEmailDigests] = useState(true)
  const [language, setLanguage] = useState('English (US)')

  // Load settings from localStorage
  useEffect(() => {
    const savedDarkMode = localStorage.getItem('rider_dark_mode')
    const savedPush = localStorage.getItem('rider_push_notifications')
    const savedEmail = localStorage.getItem('rider_email_digests')
    const savedLanguage = localStorage.getItem('rider_language')

    const enabled = savedDarkMode === 'true'
    setDarkMode(enabled)
    document.documentElement.dataset.theme = enabled ? 'dark' : 'light'
    document.body.classList.toggle('dark-mode', enabled)
    if (savedPush !== null) setPushNotifications(savedPush === 'true')
    if (savedEmail !== null) setEmailDigests(savedEmail === 'true')
    if (savedLanguage) setLanguage(savedLanguage)
  }, [])

  // Save settings to localStorage
  const handleDarkModeChange = (checked) => {
    setDarkMode(checked)
    localStorage.setItem('rider_dark_mode', checked.toString())
    document.documentElement.dataset.theme = checked ? 'dark' : 'light'
    document.body.classList.toggle('dark-mode', checked)
  }

  const handlePushChange = (checked) => {
    setPushNotifications(checked)
    localStorage.setItem('rider_push_notifications', checked.toString())
  }

  const handleEmailChange = (checked) => {
    setEmailDigests(checked)
    localStorage.setItem('rider_email_digests', checked.toString())
  }

  return (
    <div className="screen with-nav rider-panel-screen rider-settings-screen">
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
              <Toggle label="Dark mode" checked={darkMode} onChange={handleDarkModeChange} />
            </div>
            <div className="settings-divider" />
            {/* Language Row */}
            <div className="settings-row">
              <div className="row-left">
                <div className="icon-wrap">
                  <Icon name="globe" size={20} color="#0b7aad" />
                </div>
                <div className="text-group">
                  <h3 className="row-title">Language</h3>
                  <p className="row-subtitle">{language}</p>
                </div>
              </div>
              <button
                type="button"
                className="language-toggle"
                onClick={() => setLanguage((current) => {
                  const nextLanguage = current === 'English (US)' ? 'Filipino' : 'English (US)'
                  localStorage.setItem('rider_language', nextLanguage)
                  return nextLanguage
                })}
                aria-label={`Change language, currently ${language}`}
              >
                <Icon name="chevron-right" size={17} color="#71849f" />
              </button>
            </div>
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
              <Toggle label="Push notifications" checked={pushNotifications} onChange={handlePushChange} />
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
              <Toggle label="Email digests" checked={emailDigests} onChange={handleEmailChange} />
            </div>
          </div>
        </section>
      </main>

      <BottomNav />
    </div>
  )
}

// Toggle Switch Component
function Toggle({ label, checked, onChange }) {
  return (
    <button
      type="button"
      className={`rider-toggle-switch ${checked ? 'active' : ''}`}
      onClick={() => onChange(!checked)}
      aria-checked={checked}
      aria-label={label}
      role="switch"
    >
      <span className="rider-toggle-thumb" />
    </button>
  )
}