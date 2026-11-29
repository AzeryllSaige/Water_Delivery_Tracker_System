<<<<<<< HEAD
import { Link, useNavigate } from 'react-router-dom'
import StatusBar from '../components/StatusBar.jsx'
import BottomNav from '../components/BottomNav.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import Icon from '../components/Icon.jsx'
=======
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
>>>>>>> ef23007e8884ce5b3faa9593bbcbdb75b55c45e7

export default function Placeholder({ title }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
<<<<<<< HEAD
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
            <button className="customer-logout-btn" onClick={handleLogout}>Log out</button>
          </section>
        </main>
      ) : (
        <main className="customer-notifications-content">
          <div className="customer-empty-icon"><Icon name="bell" size={30} color="#0b7aad" /></div>
          <h2>You're all caught up</h2>
          <p>Order updates and delivery notifications will appear here.</p>
          <Link to="/home" className="customer-notifications-link">Back to home</Link>
        </main>
      )}
      <BottomNav />
=======
  return (
    <div className="screen">
      <div className="placeholder">
        <h1>{title}</h1>
        <p>This screen hasn't been built yet.</p>
        {title === 'Profile' && (
          <>
            <p style={{ marginTop: 16 }}>Signed in as <strong>{user?.email}</strong></p>
            <button className="logout-btn" onClick={async () => { await logout(); navigate('/login', { replace: true }) }}>
              Log out
            </button>
          </>
        )}
      </div>
>>>>>>> ef23007e8884ce5b3faa9593bbcbdb75b55c45e7
    </div>
  )
}
