import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import { useAuth } from '../context/AuthContext.jsx'

function SecurityRow({ icon, title, detail, onClick }) {
  const Element = onClick ? 'button' : 'div'

  return (
    <Element
      type={onClick ? 'button' : undefined}
      className="admin-security-row"
      onClick={onClick}
    >
      <span className="admin-security-row-icon"><Icon name={icon} size={17} color="#0B6E99" /></span>
      <span className="admin-security-row-copy">
        <strong>{title}</strong>
        <small>{detail}</small>
      </span>
      <Icon name="chevron-right" size={17} color="#94A3B8" />
    </Element>
  )
}

function SecuritySwitchRow({ icon, title, detail, enabled, onToggle }) {
  return (
    <div className="admin-security-row">
      <span className="admin-security-row-icon"><Icon name={icon} size={17} color="#0B6E99" /></span>
      <span className="admin-security-row-copy">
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

function SecuritySection({ title, children }) {
  return (
    <section className="admin-security-section">
      <h2>{title}</h2>
      <div className="admin-security-card">{children}</div>
    </section>
  )
}

export default function AdminSecurity() {
  const navigate = useNavigate()
  const { logout } = useAuth()
  const [biometricEnabled, setBiometricEnabled] = useState(true)
  const [smsEnabled, setSmsEnabled] = useState(true)

  const handleLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="screen with-nav admin-screen admin-security-screen">
      <header className="admin-page-header">
        <button className="admin-back-btn" onClick={() => navigate('/admin/settings')} aria-label="Back to Admin Settings">
          <Icon name="arrow-left" size={19} color="#0B6E99" />
        </button>
        <h1>Security</h1>
      </header>

      <div className="admin-security-status">
        <span><Icon name="shield-check" size={22} color="#15803D" /></span>
        <div>
          <strong>Your Account is secure</strong>
          <small>Last checked today</small>
        </div>
      </div>

      <SecuritySection title="LOGIN">
        <SecurityRow
          icon="lock"
          title="Change Password"
          detail="Last changed 3 months ago"
          onClick={() => navigate('/admin/settings/security/password')}
        />
        <SecuritySwitchRow
          icon="user"
          title="Biometric login"
          detail="Use Face ID or fingerprint"
          enabled={biometricEnabled}
          onToggle={() => setBiometricEnabled((enabled) => !enabled)}
        />
      </SecuritySection>

      <SecuritySection title="TWO FACTOR AUTHENTICATION">
        <SecuritySwitchRow
          icon="phone"
          title="SMS Authentication"
          detail="+63 912*** 6789"
          enabled={smsEnabled}
          onToggle={() => setSmsEnabled((enabled) => !enabled)}
        />
        <SecurityRow icon="lock" title="Authenticator App" detail="Not set up" />
      </SecuritySection>

      <SecuritySection title="Activity">
        <SecurityRow icon="user" title="Active Sessions" detail="2 devices logged in" />
        <SecurityRow icon="clock" title="Login history" detail="View recent sign-ins" />
      </SecuritySection>

      <button type="button" className="admin-security-logout-btn" onClick={handleLogout}>Log out</button>
    </div>
  )
}
