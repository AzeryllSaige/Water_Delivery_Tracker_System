import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import StatusBar from '../../components/StatusBar.jsx'
import BottomNav from '../../components/BottomNav.jsx'
import Icon from '../../components/Icon.jsx'

export default function RiderProfile() {
  const { user, logout } = useAuth()
  const isAvailable = user?.accountStatus !== 'inactive'

  const handleLogout = async () => {
    await logout()
  }

  return (
    <div className="screen with-nav rider-panel-screen">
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
          {user?.photo
            ? <img src={user.photo} alt="" className="rider-profile-photo" />
            : <Icon name="droplet" size={48} color="#0b7aad" />}
        </div>
        <div className="name-info">
          <h2 className="rider-name">{user?.name || 'Mccoy Artes'}</h2>
          <span className={`availability-badge ${isAvailable ? '' : 'inactive'}`}>
            <span className={`status-dot ${isAvailable ? 'active' : 'inactive'}`} />
            <span className="status-text">{isAvailable ? 'Available' : 'Unavailable'}</span>
          </span>
        </div>
      </section>

      {/* Profile Details Card */}
      <section className="profile-details">
        <div className="details-card">
          <div className="detail-row">
            <span className="detail-label">Full Name</span>
            <span className="detail-value">{user?.name || 'Mccoy Artes'}</span>
          </div>
          <div className="detail-divider" />
          <div className="detail-row">
            <span className="detail-label">Email Address</span>
            <span className="detail-value">{user?.email || 'mccoy@email.com'}</span>
          </div>
          <div className="detail-divider" />
          <div className="detail-row">
            <span className="detail-label">Phone Number</span>
            <span className="detail-value">{user?.phone || '+63 912 345 6789'}</span>
          </div>
          <div className="detail-divider" />
          <div className="detail-row">
            <span className="detail-label">License Number</span>
            <span className="detail-value">{user?.licensePlate || 'RDR-0017'}</span>
          </div>
          <div className="detail-divider" />
          <div className="detail-row">
            <span className="detail-label">Vehicle Type</span>
            <span className="detail-value">Motorcycle</span>
          </div>
        </div>

        {/* Edit Account Row */}
        <Link to="/rider/edit-rider" className="edit-account-row">
          <div className="edit-icon-bg">
            <Icon name="user" size={24} color="#0b7aad" />
          </div>
          <div className="edit-text">
            <span className="edit-title">Edit Account</span>
            <span className="edit-subtitle">Name, Location, Contact Number</span>
          </div>
          <Icon name="chevron-right" size={20} color="#cbd5e1" />
        </Link>

        {/* Delivery History Button */}
        <Link to="/rider/delivery-history" className="delivery-history-btn">
          Delivery History
        </Link>

        {/* Logout Button */}
        <button className="btn-logout" onClick={handleLogout}>
          Log out
        </button>
      </section>

      <BottomNav />
    </div>
  )
}