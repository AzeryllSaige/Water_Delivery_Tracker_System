import { Link, useNavigate } from 'react-router-dom'
import StatusBar from '../components/StatusBar.jsx'
import BottomNav from '../components/BottomNav.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import Icon from '../components/Icon.jsx'

export default function Placeholder({ title }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const isProfile = title === 'Profile'

  const handleLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="screen with-nav">
      <StatusBar />

      <header className="customer-page-header">
        <h1>{title}</h1>
      </header>

      {isProfile ? (
        <main className="customer-profile-content">
          <section className="customer-profile-card">
            <div className="customer-profile-avatar">
              <Icon name="user" size={30} color="#0b7aad" />
            </div>

            <h2>{user?.name || 'AquaTrack customer'}</h2>
            <p>{user?.email}</p>
          </section>

          <section className="customer-account-card">
            <div>
              <span>Account</span>
              <strong>{user?.email || 'Email unavailable'}</strong>
            </div>

            <button
              className="customer-logout-btn"
              onClick={handleLogout}
            >
              Log out
            </button>
          </section>
        </main>
      ) : (
        <main className="customer-notifications-content">
          <div className="customer-empty-icon">
            <Icon name="bell" size={30} color="#0b7aad" />
          </div>

          <h2>You're all caught up</h2>
          <p>Order updates and delivery notifications will appear here.</p>

          <Link to="/home" className="customer-notifications-link">
            Back to home
          </Link>
        </main>
      )}

      <BottomNav />
    </div>
  )
}