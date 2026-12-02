
import { useNavigate } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import { useAuth } from '../context/AuthContext.jsx'

const settingsRows = [
  {
    title: 'Manage Users',
    subtitle: 'Add, remove, and manage user accounts',
    icon: 'user',
    path: '/admin/settings/users',
  },
  {
    title: 'Store Settings',
    subtitle: 'Update store information and preferences',
    icon: 'settings',
    path: '/admin/settings/store',
  },
  {
    title: 'Payment Settings',
    subtitle: 'Manage GCash QR code and payment details',
    icon: 'credit-card',
    path: '/admin/settings/store/payment',
  },
  {
    title: 'Security',
    subtitle: 'Manage security settings and access',
    icon: 'lock',
    path: '/admin/settings/security',
  },
  {
    title: 'Application Settings',
    subtitle: 'Configure app preferences',
    icon: 'settings',
    path: '/admin/settings/application',
  },
  {
    title: 'Disabled Accounts',
    subtitle: 'Manage disabled accounts',
    icon: 'info',
    path: '/admin/settings/disabled',
  },
]

function SettingsRow({ row, onNavigate }) {
  const content = (
    <>
      <span className="admin-account-setting-icon">
        <Icon name={row.icon} size={16} color="#0B6E99" />
      </span>

      <span className="admin-account-setting-copy">
        <strong>{row.title}</strong>
        <small>{row.subtitle}</small>
      </span>

      <Icon name="chevron-right" size={16} color="#94A3B8" />
    </>
  )

  return row.path ? (
    <button
      type="button"
      className="admin-account-setting-row"
      onClick={() => onNavigate(row.path)}
    >
      {content}
    </button>
  ) : (
    <div className="admin-account-setting-row">
      {content}
    </div>
  )
}

export default function AdminSettings() {
  const navigate = useNavigate()
  const { logout } = useAuth()

  const handleLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="screen with-nav admin-screen admin-settings-screen">
      <header className="admin-page-header">
        <button
          className="admin-back-btn"
          onClick={() => navigate('/admin')}
          aria-label="Back to dashboard"
        >
          <Icon name="arrow-left" size={19} color="#0B6E99" />
        </button>

        <h1>Admin Settings</h1>
      </header>

      <section className="admin-settings-profile">
        <span className="admin-settings-avatar">
          <Icon name="user" size={25} color="#0B6E99" />
        </span>

        <strong>Admin User</strong>
        <span className="admin-settings-email">admin@store.com</span>
        <span className="admin-settings-role">Administrator</span>
      </section>

      <section
        className="admin-account-settings-list"
        aria-label="Admin settings"
      >
        {settingsRows.map((row) => (
          <SettingsRow
            key={row.title}
            row={row}
            onNavigate={navigate}
          />
        ))}
      </section>

      <button
        type="button"
        className="admin-settings-logout"
        onClick={handleLogout}
      >
        Log out
      </button>
    </div>
  )
}
