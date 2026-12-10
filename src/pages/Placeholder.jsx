
import { Link, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import StatusBar from '../components/StatusBar.jsx'
import BottomNav from '../components/BottomNav.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import Icon from '../components/Icon.jsx'
import { getProfilePictureUrl } from '../services/api.js'

export default function Placeholder({ title }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const isProfile = title === 'Profile'

  const profilePicture =
    user?.avatarUrl ||
    user?.profilePicture ||
    user?.photoUrl ||
    (user?.profilePicturePath
      ? getProfilePictureUrl(user.profilePicturePath)
      : null) ||
    null

  const [imageFailed, setImageFailed] = useState(false)

  useEffect(() => {
    setImageFailed(false)
  }, [profilePicture])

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

            <div
              className="customer-profile-avatar"
              style={{
                width: 90,
                height: 90,
                borderRadius: '50%',
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              {profilePicture && !imageFailed ? (
                <img
                  src={profilePicture}
                  alt="Profile"
                  onError={() => setImageFailed(true)}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    borderRadius: '50%',
                  }}
                />
              ) : (
                <Icon
                  name="user"
                  size={30}
                  color="#0b7aad"
                />
              )}
            </div>

            <h2>{user?.name || user?.fullName || 'AquaTrack customer'}</h2>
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
          <p>
            Order updates and delivery notifications will appear here.
          </p>

          <Link to="/home" className="customer-notifications-link">
            Back to home
          </Link>
        </main>
      )}

      <BottomNav />
    </div>
  )
}
