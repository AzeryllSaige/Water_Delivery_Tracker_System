
import './AdminApplicationSettings.css'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from '../components/Icon.jsx'

const readPreference = (key, fallback) => {
  const value = localStorage.getItem(key)
  return value === null ? fallback : value === 'true'
}

function notifySettingsChanged() {
  window.dispatchEvent(new Event('aquatrack-settings-changed'))
}

function ApplicationPreference({ icon, title, detail, enabled, onToggle }) {
  return (
    <div className="admin-application-preference">
      <span className="admin-application-preference-icon">
        <Icon name={icon} size={18} color="#0B6E99" />
      </span>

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
      <div className="admin-application-card">
        {children}
      </div>
    </section>
  )
}

export default function AdminApplicationSettings() {
  const navigate = useNavigate()

  const [darkMode, setDarkMode] = useState(
    () => readPreference('aquatrack_dark_mode', false)
  )

  const [autoRefresh, setAutoRefresh] = useState(
    () => readPreference('aquatrack_admin_auto_refresh', true)
  )

  const [orderSound, setOrderSound] = useState(
    () => readPreference('aquatrack_admin_order_sound', true)
  )

  const [sessionTimeout, setSessionTimeout] = useState(
    () => readPreference('aquatrack_admin_session_timeout', true)
  )

  const [timeoutMinutes, setTimeoutMinutes] = useState(
    () => localStorage.getItem('aquatrack_admin_timeout_minutes') || '15'
  )

  useEffect(() => {
    document.body.classList.toggle('dark-mode', darkMode)
    document.documentElement.dataset.theme = darkMode ? 'dark' : 'light'
  }, [darkMode])

  const togglePreference = (key, enabled, setter) => {
    const nextEnabled = !enabled

    setter(nextEnabled)
    localStorage.setItem(key, String(nextEnabled))

    notifySettingsChanged()
  }

  const handleTimeoutChange = (event) => {
    const value = event.target.value

    setTimeoutMinutes(value)
    localStorage.setItem('aquatrack_admin_timeout_minutes', value)

    notifySettingsChanged()
  }

  return (
    <div className="screen with-nav admin-screen admin-application-settings-screen">

      <header className="admin-page-header">
        <button
          className="admin-back-btn"
          onClick={() => navigate('/admin/settings')}
          aria-label="Back to Admin Settings"
        >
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
          onToggle={() =>
            togglePreference(
              'aquatrack_dark_mode',
              darkMode,
              setDarkMode
            )
          }
        />
      </PreferenceSection>

      <PreferenceSection title="ORDER MANAGEMENT">
        <ApplicationPreference
          icon="refresh-cw"
          title="Auto-refresh Orders"
          detail="Automatically update order lists"
          enabled={autoRefresh}
          onToggle={() =>
            togglePreference(
              'aquatrack_admin_auto_refresh',
              autoRefresh,
              setAutoRefresh
            )
          }
        />

        <ApplicationPreference
          icon="volume-2"
          title="Order Alert Sound"
          detail="Play a sound when a new order arrives"
          enabled={orderSound}
          onToggle={() =>
            togglePreference(
              'aquatrack_admin_order_sound',
              orderSound,
              setOrderSound
            )
          }
        />
      </PreferenceSection>

      <PreferenceSection title="SECURITY">
        <ApplicationPreference
          icon="shield-check"
          title="Session Timeout"
          detail="Automatically log out inactive users"
          enabled={sessionTimeout}
          onToggle={() =>
            togglePreference(
              'aquatrack_admin_session_timeout',
              sessionTimeout,
              setSessionTimeout
            )
          }
        />

        {sessionTimeout && (
          <div className="admin-application-preference admin-timeout-option">
            <span className="admin-application-preference-icon">
              <Icon name="clock" size={18} color="#0B6E99" />
            </span>

            <span className="admin-application-preference-copy">
              <strong>Timeout Duration</strong>
              <small>Log out after inactivity</small>
            </span>

            <select
              value={timeoutMinutes}
              onChange={handleTimeoutChange}
              aria-label="Session timeout duration"
              className="admin-timeout-select"
            >
              <option value="5">5 min</option>
              <option value="10">10 min</option>
              <option value="15">15 min</option>
              <option value="30">30 min</option>
              <option value="60">60 min</option>
            </select>
          </div>
        )}
      </PreferenceSection>

    </div>
  )
}
