
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import Modal from '../components/Modal.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { getSecuritySettings } from '../services/api.js'

function SecurityRow({ icon, title, detail, onClick, status }) {
  const Element = onClick ? 'button' : 'div'

  return (
    <Element
      type={onClick ? 'button' : undefined}
      className="admin-security-row"
      onClick={onClick}
    >
      <span className="admin-security-row-icon">
        <Icon name={icon} size={17} color="#0B6E99" />
      </span>

      <span className="admin-security-row-copy">
        <strong>{title}</strong>
        <small>{detail}</small>
      </span>

      {status && (
        <span className="admin-security-row-status">
          {status}
        </span>
      )}

      {onClick && (
        <Icon name="chevron-right" size={17} color="#94A3B8" />
      )}
    </Element>
  )
}

function SecuritySection({ title, children }) {
  return (
    <section className="admin-security-section">
      <h2>{title}</h2>
      <div className="admin-security-card">
        {children}
      </div>
    </section>
  )
}

export default function AdminSecurity() {
  const navigate = useNavigate()
  const { logout } = useAuth()

  const [securitySettings, setSecuritySettings] = useState(null)
  const [settingsError, setSettingsError] = useState(false)
  const [showLogoutConfirmation, setShowLogoutConfirmation] = useState(false)
  const [logoutError, setLogoutError] = useState('')

  useEffect(() => {
    let active = true

    async function loadSecuritySettings() {
      try {
        const data = await getSecuritySettings()

        if (active) {
          setSecuritySettings(data)
          setSettingsError(false)
        }
      } catch (error) {
        console.error('Failed to load security settings:', error)

        if (active) {
          setSettingsError(true)
        }
      }
    }

    loadSecuritySettings()

    return () => {
      active = false
    }
  }, [])

  const handleLogout = async () => {
    try {
      await logout()
      navigate('/login', { replace: true })
    } catch (error) {
      setLogoutError(error.message || 'Unable to log out. Please try again.')
    }
  }

  const protectionDetail = settingsError
    ? 'Unable to load security settings'
    : securitySettings
      ? `${securitySettings.maxFailedLoginAttempts} failed attempts · ${securitySettings.lockoutDurationMinutes}-minute lockout`
      : 'Loading security settings...'

  return (
    <div className="screen with-nav admin-screen admin-security-screen">

      {/* HEADER */}
      <header className="admin-page-header">
        <button
          className="admin-back-btn"
          onClick={() => navigate('/admin/settings')}
          aria-label="Back to Admin Settings"
        >
          <Icon name="arrow-left" size={19} color="#0B6E99" />
        </button>

        <h1>Security</h1>
      </header>

      {/* SECURITY STATUS */}
      <div className="admin-security-status">
        <span>
          <Icon name="shield-check" size={22} color="#15803D" />
        </span>

        <div>
          <strong>Your Account is secure</strong>
          <small>Account security protection is active</small>
        </div>
      </div>

      {/* LOGIN */}
      <SecuritySection title="LOGIN">

        <SecurityRow
          icon="lock"
          title="Change Password"
          detail="Update your account password"
          onClick={() =>
            navigate('/admin/settings/security/password')
          }
        />

        <SecurityRow
          icon="shield-check"
          title="Failed Login Protection"
          detail={protectionDetail}
          status={securitySettings ? 'Enabled' : undefined}
          onClick={() =>
            navigate('/admin/settings/security/login-protection')
          }
        />

      </SecuritySection>

      {/* ACCOUNT ACTIVITY */}
      <SecuritySection title="ACTIVITY">

        <SecurityRow
          icon="monitor"
          title="Active Sessions"
          detail="Manage devices logged into your account"
          onClick={() =>
            navigate('/admin/settings/active-sessions')
          }
        />

        <SecurityRow
          icon="clock"
          title="Login History"
          detail="View recent sign-in activity"
          onClick={() =>
            navigate('/admin/settings/login-history')
          }
        />

        <SecurityRow
          icon="clipboard-list"
          title="Admin Activity Log"
          detail="Track important administrator actions"
          onClick={() =>
            navigate('/admin/settings/activity-log')
          }
        />

      </SecuritySection>

      {/* LOGOUT */}
      <button
        type="button"
        className="admin-security-logout-btn"
        onClick={() => {
          setLogoutError('')
          setShowLogoutConfirmation(true)
        }}
      >
        Log out
      </button>

      {showLogoutConfirmation && (
        <Modal
          title="Are you sure you want to log out?"
          icon="info"
          overlayClassName="logout-confirm-overlay"
          cardClassName="logout-confirm-card"
          buttonLabel="Yes"
          onClose={handleLogout}
          secondaryLabel="No"
          onSecondary={() => {
            setLogoutError('')
            setShowLogoutConfirmation(false)
          }}
        >
          {logoutError || 'You will be signed out of your account.'}
        </Modal>
      )}

    </div>
  )
}
