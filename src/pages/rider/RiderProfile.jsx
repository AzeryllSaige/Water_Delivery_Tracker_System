
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import StatusBar from '../../components/StatusBar.jsx'
import BottomNav from '../../components/BottomNav.jsx'
import Icon from '../../components/Icon.jsx'
import Modal from '../../components/Modal.jsx'

export default function RiderProfile() {
  const { user, logout } = useAuth()
  const [showLogoutConfirmation, setShowLogoutConfirmation] = useState(false)
  const [logoutError, setLogoutError] = useState('')

  const isActive = user?.isActive ?? true

  const handleLogout = async () => {
    try {
      await logout()
    } catch (error) {
      setLogoutError(error.message || 'Unable to log out. Please try again.')
    }
  }

  const displayValue = (value) => value?.trim() || 'Not provided'

  return (
    <div className="screen with-nav">
      <StatusBar />

      {/* Header */}
      <header className="rider-profile-header">
        <h1 className="profile-title">Rider Profile</h1>
        <Link to="/rider" className="droplet-logo">
          <Icon name="droplet" size={20} color="#0b7aad" />
        </Link>
      </header>

      {/* Profile Summary */}
      <section className="profile-summary">
        <div className="avatar-stack">
          {user?.profilePhoto || user?.profilePicturePath
            ? (
              <img
                src={user.profilePhoto || user.profilePicturePath}
                alt="Rider profile"
                style={{
                  width: '100%',
                  height: '100%',
                  borderRadius: '50%',
                  objectFit: 'cover',
                }}
              />
            )
            : <Icon name="droplet" size={48} color="#0b7aad" />}
        </div>

        <div className="name-info">
          <h2 className="rider-name">
            {displayValue(user?.fullName || user?.name)}
          </h2>

          <span className="availability-badge">
            <span
              className={`status-dot ${isActive ? 'active' : 'inactive'}`}
            />
            <span className="status-text">
              {isActive ? 'Active' : 'Inactive'}
            </span>
          </span>
        </div>
      </section>

      {/* Profile Details Card */}
      <section className="profile-details">
        <div className="details-card">
          <div className="detail-row">
            <span className="detail-label">Full Name</span>
            <span className="detail-value">
              {displayValue(user?.fullName || user?.name)}
            </span>
          </div>

          <div className="detail-divider" />

          <div className="detail-row">
            <span className="detail-label">Email Address</span>
            <span className="detail-value">
              {displayValue(user?.email)}
            </span>
          </div>

          <div className="detail-divider" />

          <div className="detail-row">
            <span className="detail-label">Phone Number</span>
            <span className="detail-value">
              {displayValue(user?.phoneNumber)}
            </span>
          </div>

          <div className="detail-divider" />

          <div className="detail-row">
            <span className="detail-label">License Number</span>
            <span className="detail-value">
              {displayValue(user?.licenseNumber)}
            </span>
          </div>

          <div className="detail-divider" />

          <div className="detail-row">
            <span className="detail-label">License Plate Number</span>
            <span className="detail-value">
              {displayValue(user?.licensePlate)}
            </span>
          </div>

          <div className="detail-divider" />

          <div className="detail-row">
            <span className="detail-label">Vehicle Type</span>
            <span className="detail-value">
              {displayValue(user?.vehicleType)}
            </span>
          </div>

          <div className="detail-divider" />

          <div className="detail-row">
            <span className="detail-label">Account Status</span>
            <span className="detail-value">
              {isActive ? 'Active' : 'Inactive'}
            </span>
          </div>

          <div className="detail-divider" />

          <div className="detail-row">
            <span className="detail-label">Address</span>
            <span className="detail-value">
              {displayValue(user?.address)}
            </span>
          </div>
        </div>

        {/* Edit Account Row */}
        <Link to="/rider/edit-rider" className="edit-account-row">
          <div className="edit-icon-bg">
            <Icon name="user" size={24} color="#0b7aad" />
          </div>

          <div className="edit-text">
            <span className="edit-title">Edit Account</span>
            <span className="edit-subtitle">
              Name, Address, Contact Number
            </span>
          </div>

          <Icon name="chevron-right" size={20} color="#cbd5e1" />
        </Link>

        {/* Logout Button */}
        <button
          className="btn-logout"
          onClick={() => {
            setLogoutError('')
            setShowLogoutConfirmation(true)
          }}
        >
          Log out
        </button>

        {/* Delivery History Button */}
        <Link to="/rider/delivery-history" className="delivery-history-btn">
          Delivery History
        </Link>
      </section>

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

      <BottomNav />
    </div>
  )
}
