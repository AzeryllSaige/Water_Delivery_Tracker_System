import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import StatusBar from '../components/StatusBar.jsx'
import BottomNav from '../components/BottomNav.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import * as api from '../services/api.js'
import mapPreview from '../assets/rider-map/map-preview.png'

export default function RiderDashboard() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [activeDelivery, setActiveDelivery] = useState(null)
  const [upNext, setUpNext] = useState(null)
  const [loading, setLoading] = useState(true)

  const firstName = user?.name?.split(' ')[0] || 'Rider'

  useEffect(() => {
    // Fetch rider's active delivery and upcoming orders
    Promise.all([
      api.getRiderActiveDelivery(),
      api.getRiderUpcomingOrders()
    ]).then(([delivery, upcoming]) => {
      setActiveDelivery(delivery)
      setUpNext(upcoming[0] || null)
      setLoading(false)
    })
  }, [])

  const handleNavigate = () => {
    if (activeDelivery) {
      navigate(`/rider/navigate/${activeDelivery.id}`)
    }
  }

  const handleMarkDelivered = () => {
    if (activeDelivery) {
      navigate(`/rider/mark-delivered/${activeDelivery.id}`)
    }
  }

  if (loading) {
    return (
      <div className="screen with-nav">
        <StatusBar />
        <div className="center-loading">
          <div className="spinner dark" />
        </div>
        <BottomNav />
      </div>
    )
  }

  return (
    <div className="screen with-nav">
      <StatusBar />

      {/* Header Zone with Gradient Background */}
      <header className="rider-header">
        <div className="rider-profile-summary">
          <div className="rider-info">
            <div className="avatar-frame">
              <Icon name="user" size={22} color="#fff" />
            </div>
            <div className="identity-block">
              <h1 className="rider-title">Rider Dashboard</h1>
              <p className="rider-greeting">Welcome back, {firstName}</p>
              <div className="online-status">
                <div className="status-dot" />
                <span className="status-text">ONLINE</span>
              </div>
            </div>
          </div>
          <Link to="/rider/notifications" className="notification-bell" aria-label="Notifications">
            <Icon name="bell" size={20} color="#fff" />
          </Link>
        </div>
      </header>

      {/* Home Content */}
      <main className="rider-content">
        {/* Today's Jobs Summary */}
        <div className="today-summary">
          <span className="summary-label">Today's Jobs</span>
          <span className="summary-count">3 assigned</span>
        </div>

        {/* Active Delivery Card */}
        <div className="active-delivery-card">
          <div className="card-header">
            <div className="card-title-block">
              <span className="card-subtitle">ACTIVE DELIVERY</span>
              <span className="card-title">Order #{activeDelivery?.id || '1024'}</span>
            </div>
            <div className="status-badge out-for-delivery">
              <span>Out for delivery</span>
            </div>
          </div>

          <div className="client-details">
            <h2 className="client-name">{activeDelivery?.customer || 'Ivan Lingo'}</h2>
            <div className="specs-row">
              <span className="spec-item">{activeDelivery?.location || 'Makati City'}</span>
              <span className="divider">•</span>
              <span className="spec-item">{activeDelivery?.items || '2 × 10 Gal'}</span>
              <span className="divider">•</span>
              <span className="spec-time">{activeDelivery?.time || '3:00 PM'}</span>
            </div>
          </div>

          {/* Map Area */}
          <div className="map-area">
            <div className="map-preview">
              <img src={mapPreview} alt="Active delivery route" className="dashboard-map-image" />
              <div className="eta-banner">
                <div className="eta-left">
                  <span className="eta-main">ETA 12 min</span>
                  <span className="eta-distance">2.4 km away</span>
                </div>
                <div className="live-indicator">
                  <div className="live-dot" />
                  <span className="live-text">LIVE</span>
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="dashboard-actions">
            <button className="dashboard-navigate" onClick={handleNavigate}>
              <Icon name="map-pin" size={16} color="#0b7aad" />
              <span>Navigate</span>
            </button>
            <button className="dashboard-delivered" onClick={handleMarkDelivered}>
              <Icon name="check" size={16} color="#fff" />
              <span>Mark delivered</span>
            </button>
          </div>
        </div>

        {/* Up Next Card */}
        {upNext && (
          <Link to={`/rider/job-details/${upNext.id}`} className="up-next-container">
            <span className="up-next-label">Up Next</span>
            <div className="up-next-card">
              <div className="next-left">
                <span className="next-order">#{upNext.id} · {upNext.customer}</span>
                <span className="next-meta">{upNext.location} · {upNext.items} · {upNext.time}</span>
              </div>
              <div className="status-badge preparing">
                <span>Preparing</span>
              </div>
            </div>
          </Link>
        )}
      </main>

      {/* Bottom Navigation */}
      <BottomNav />
    </div>
  )
}