
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import StatusBar from '../../components/StatusBar.jsx'
import BottomNav from '../../components/BottomNav.jsx'
import Icon from '../../components/Icon.jsx'

export default function RiderProfile() {
  const { user, logout } = useAuth()

  const isActive = user?.isActive ?? true

  const handleLogout = async () => {
    await logout()
  }

  const displayValue = (value) => value?.trim() || 'Not provided'
  const profileDetails = [
    { label: 'Full name', value: displayValue(user?.fullName || user?.name), icon: 'user' },
    { label: 'Email address', value: displayValue(user?.email), icon: 'mail' },
    { label: 'Phone number', value: displayValue(user?.phoneNumber), icon: 'phone' },
    { label: 'License number', value: displayValue(user?.licenseNumber), icon: 'id-card' },
    { label: 'License plate number', value: displayValue(user?.licensePlate), icon: 'id-card' },
    { label: 'Vehicle type', value: displayValue(user?.vehicleType), icon: 'bike' },
    { label: 'Account status', value: isActive ? 'Active' : 'Inactive', icon: 'check' },
    { label: 'Address', value: displayValue(user?.address), icon: 'map-pin' },
  ]

  return (
    <div className="screen with-nav rider-profile-screen">
      <StatusBar />

      <main className="rider-profile-content">
        <header className="rider-profile-header">
          <h1 className="profile-title">Rider Profile</h1>
          <Link to="/rider" className="droplet-logo" aria-label="Rider dashboard">
            <Icon name="droplet" size={20} color="#0b7aad" />
          </Link>
        </header>

        <section className="profile-summary" aria-label="Rider account">
          <div className="avatar-stack">
            {user?.profilePhoto || user?.profilePicturePath
              ? (
                <img
                  src={user.profilePhoto || user.profilePicturePath}
                  alt="Rider profile"
                />
              )
              : <Icon name="droplet" size={28} color="#0b7aad" />}
          </div>

          <div className="name-info">
            <h2 className="rider-name">
              {displayValue(user?.fullName || user?.name)}
            </h2>
            <span className="profile-account-label">Rider account</span>
            <span className={`availability-badge${isActive ? '' : ' inactive'}`}>
              <span className={`status-dot ${isActive ? 'active' : 'inactive'}`} />
              <span className="status-text">{isActive ? 'Active' : 'Inactive'}</span>
            </span>
          </div>
        </section>

        <section className="profile-details" aria-labelledby="personal-information-title">
          <h2 className="profile-section-title" id="personal-information-title">
            Personal information
          </h2>
          <div className="details-card">
            {profileDetails.map((detail) => (
              <div className="detail-row" key={detail.label}>
                <span className="detail-icon">
                  <Icon name={detail.icon} size={15} color="#0b7aad" />
                </span>
                <span className="detail-copy">
                  <span className="detail-label">{detail.label}</span>
                  <span className="detail-value">{detail.value}</span>
                </span>
              </div>
            ))}
          </div>

          <section className="profile-account-section" aria-labelledby="profile-account-title">
            <h2 className="profile-section-title" id="profile-account-title">Account</h2>
            <div className="profile-account-card">
              <Link to="/rider/edit-rider" className="edit-account-row">
                <span className="edit-icon-bg">
                  <Icon name="user" size={18} color="#0b7aad" />
                </span>
                <span className="edit-text">
                  <span className="edit-title">Edit account</span>
                  <span className="edit-subtitle">Name, address, and contact number</span>
                </span>
                <Icon name="chevron-right" size={18} color="#94a3b8" />
              </Link>
              <Link to="/rider/delivery-history" className="edit-account-row">
                <span className="edit-icon-bg">
                  <Icon name="cart" size={18} color="#0b7aad" />
                </span>
                <span className="edit-text">
                  <span className="edit-title">Delivery history</span>
                  <span className="edit-subtitle">View your completed deliveries</span>
                </span>
                <Icon name="chevron-right" size={18} color="#94a3b8" />
              </Link>
            </div>
          </section>

          <button className="btn-logout" onClick={handleLogout}>
            Log out
          </button>
        </section>
      </main>

      <BottomNav />
    </div>
  )
}
