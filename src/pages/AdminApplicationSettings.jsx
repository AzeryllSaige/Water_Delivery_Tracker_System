import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from '../components/Icon.jsx'

const readPreference = (key, fallback) => {
  const value = localStorage.getItem(key)
  return value === null ? fallback : value === 'true'
}

function ApplicationPreference({ icon, title, detail, enabled, onToggle }) {
  return (
    <div className="admin-application-preference">
      <span className="admin-application-preference-icon"><Icon name={icon} size={18} color="#0B6E99" /></span>
      <span className="admin-application-preference-copy">
        <strong>{title}</strong>
        <small>{detail}</small>
      </span>
      <button
        type="button"
        className={`admin-preference-toggle${enabled ? ' active' : ''}`}
        role="switch"
        aria-checked={enabled}
        aria-label={`${enabled ? 'Turn off' : 'Turn on'} ${title}`}
        onClick={onToggle}
      >
        <span />
      </button>
    </div>
  )
}

function PreferenceSection({ title, children }) {
  return (
    <section className="admin-application-section">
      <h2>{title}</h2>
      <div className="admin-application-card">{children}</div>
    </section>
  )
}

export default function AdminApplicationSettings() {
  const navigate = useNavigate()
  const [darkMode, setDarkMode] = useState(() => readPreference('aquatrack_dark_mode', false))
  const [languageEnabled, setLanguageEnabled] = useState(() => readPreference('aquatrack_admin_language_enabled', true))
  const [pushNotifications, setPushNotifications] = useState(() => readPreference('aquatrack_admin_push_notifications', true))
  const [emailNotifications, setEmailNotifications] = useState(() => readPreference('aquatrack_admin_email_notifications', true))

  useEffect(() => {
    document.body.classList.toggle('dark-mode', darkMode)
  }, [darkMode])

  const togglePreference = (key, enabled, setter) => {
    const nextEnabled = !enabled
    setter(nextEnabled)
    localStorage.setItem(key, String(nextEnabled))
    if (key === 'aquatrack_dark_mode') document.body.classList.toggle('dark-mode', nextEnabled)
  }

  return (
    <div className="screen with-nav admin-screen admin-application-settings-screen">
      <header className="admin-page-header">
        <button className="admin-back-btn" onClick={() => navigate('/admin/settings')} aria-label="Back to Admin Settings">
          <Icon name="arrow-left" size={19} color="#0B6E99" />
        </button>
        <h1>Application Settings</h1>
      </header>

      <PreferenceSection title="APPEARANCE">
        <ApplicationPreference
          icon="moon"
          title="Dark mode"
          detail="Switch app appearance"
          enabled={darkMode}
          onToggle={() => togglePreference('aquatrack_dark_mode', darkMode, setDarkMode)}
        />
        <ApplicationPreference
          icon="globe"
          title="Language"
          detail="English (US)"
          enabled={languageEnabled}
          onToggle={() => togglePreference('aquatrack_admin_language_enabled', languageEnabled, setLanguageEnabled)}
        />
      </PreferenceSection>

      <PreferenceSection title="NOTIFICATIONS">
        <ApplicationPreference
          icon="bell"
          title="Push Notifications"
          detail="Order and alerts"
          enabled={pushNotifications}
          onToggle={() => togglePreference('aquatrack_admin_push_notifications', pushNotifications, setPushNotifications)}
        />
        <ApplicationPreference
          icon="envelope"
          title="Email"
          detail="Daily summary at 6:00 PM"
          enabled={emailNotifications}
          onToggle={() => togglePreference('aquatrack_admin_email_notifications', emailNotifications, setEmailNotifications)}
        />
      </PreferenceSection>
    </div>
  )
}
