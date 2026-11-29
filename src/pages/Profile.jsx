import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import { useAuth } from '../context/AuthContext.jsx'

const transactions = [
  { id: '1024', items: '2 × 10 Gal Refills', status: 'Processing', date: 'Sep 7, 2026', price: '₱180' },
  { id: '1011', items: '1 × 5 Gal Refill', status: 'Delivered', date: 'Aug 28, 2026', price: '₱95' },
  { id: '0987', items: '3 × 10 Gal Refills', status: 'Delivered', date: 'Aug 12, 2026', price: '₱270' },
]

export default function Profile() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const [profile, setProfile] = useState(null)

  useEffect(() => {
    const saved = localStorage.getItem('aquatrack_profile')
    if (saved) {
      try {
        setProfile(JSON.parse(saved))
      } catch { /* ignore */ }
    }
  }, [])

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  const fullName = profile ? profile.fullName : (user?.name || 'Ivan Lingo')

  return (
    <div className="screen with-nav profile-screen">
      <div className="profile-scroll-content">
        {/* Help Circle Button */}
        <button
          className="profile-help-btn"
          aria-label="Help"
          onClick={() => navigate('/profile/about')}
        >
          <Icon name="info" size={20} color="#0b6e99" />
        </button>

        {/* Profile Header */}
        <div className="profile-main-header">
          <div className="profile-avatar-circle">
            <Icon name="user" size={48} color="#0b6e99" />
          </div>
          <h1 className="profile-user-name">{user?.name || 'Ivan Lingo'}</h1>
          <p className="profile-user-since">Customer since Jan 2025</p>
        </div>

        {/* Personal Information */}
        <section className="profile-section">
          <h2 className="profile-section-title">Personal Information</h2>
          <div className="profile-info-card">
            <div className="profile-info-row">
              <div className="profile-info-icon"><Icon name="user" size={18} color="#0b6e99" /></div>
              <div className="profile-info-text">
                <span className="profile-info-label">Customer ID</span>
                <span className="profile-info-value">AT-8B421</span>
              </div>
            </div>
            <div className="profile-info-row">
              <div className="profile-info-icon"><Icon name="user" size={18} color="#0b6e99" /></div>
              <div className="profile-info-text">
                <span className="profile-info-label">Full Name</span>
                <span className="profile-info-value">{fullName}</span>
              </div>
            </div>
            <div className="profile-info-row">
              <div className="profile-info-icon"><Icon name="map-pin" size={18} color="#0b6e99" /></div>
              <div className="profile-info-text">
                <span className="profile-info-label">Location</span>
                <span className="profile-info-value">Tapon, Dalaguete, Cebu</span>
              </div>
            </div>
          </div>
        </section>

        {/* Application Settings */}
        <section className="profile-section">
          <h2 className="profile-section-title">Application Settings</h2>
          <div className="profile-settings-list">
            <button className="profile-settings-item" onClick={() => navigate('/profile/edit')}>
              <div className="profile-settings-icon blue-bg"><Icon name="user" size={18} color="#0b6e99" /></div>
              <div className="profile-settings-text">
                <span className="profile-settings-label">Edit Account</span>
                <span className="profile-settings-sub">Name, Location, Contact Number</span>
              </div>
              <Icon name="chevron-right" size={18} color="#cbd5e1" />
            </button>
            <button className="profile-settings-item" onClick={() => navigate('/profile/password')}>
              <div className="profile-settings-icon blue-bg"><Icon name="lock" size={18} color="#0b6e99" /></div>
              <div className="profile-settings-text">
                <span className="profile-settings-label">Change Password</span>
                <span className="profile-settings-sub">Update your password</span>
              </div>
              <Icon name="chevron-right" size={18} color="#cbd5e1" />
            </button>
            <button className="profile-settings-item" onClick={() => navigate('/profile/language')}>
              <div className="profile-settings-icon blue-bg"><Icon name="globe" size={18} color="#0b6e99" /></div>
              <div className="profile-settings-text">
                <span className="profile-settings-label">Language</span>
                <span className="profile-settings-sub">{user?.language || 'English'}</span>
              </div>
              <Icon name="chevron-right" size={18} color="#cbd5e1" />
            </button>
            <button className="profile-settings-item" onClick={() => navigate('/profile/settings')}>
              <div className="profile-settings-icon blue-bg"><Icon name="moon" size={18} color="#0b6e99" /></div>
              <div className="profile-settings-text">
                <span className="profile-settings-label">More Settings</span>
                <span className="profile-settings-sub">More application settings</span>
              </div>
              <Icon name="chevron-right" size={18} color="#cbd5e1" />
            </button>
          </div>
        </section>

        {/* Transaction History */}
        <section className="profile-section">
          <h2 className="profile-section-title">Transaction History</h2>
          <div className="profile-history-card">
            {transactions.map((tx, i) => (
              <div key={tx.id} className={`profile-tx-row ${i === transactions.length - 1 ? 'last' : ''}`}>
                <div className="profile-tx-main">
                  <div className="profile-tx-items">{tx.items}</div>
                  <div className="profile-tx-meta">Order #{tx.id} • {tx.status}</div>
                </div>
                <div className="profile-tx-side">
                  <div className="profile-tx-price">{tx.price}</div>
                  <div className="profile-tx-date">{tx.date}</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Actions - moved to bottom of scroll content */}
        <div className="profile-actions">
          <button className="profile-feedback-btn" onClick={() => navigate('/profile/feedback')}>
            <Icon name="mail" size={18} color="#0b6e99" />
            <span>Send Feedback</span>
          </button>
          <button className="profile-logout-btn" onClick={handleLogout}>
            Log out
          </button>
        </div>
      </div>
    </div>
  )
}
