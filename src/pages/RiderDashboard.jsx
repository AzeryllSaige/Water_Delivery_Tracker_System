import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import StatusBar from '../components/StatusBar.jsx'
import BottomNav from '../components/BottomNav.jsx'
import ArgaoRouteMap from '../components/ArgaoRouteMap.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import * as api from '../services/api.js'

export default function RiderDashboard() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [activeDelivery, setActiveDelivery] = useState(null)
  const [upNext, setUpNext] = useState(null)
  const [assignedCount, setAssignedCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  const firstName = user?.name?.split(' ')[0] || 'Rider'

  useEffect(() => {
    let current = true
    Promise.all([
      api.getRiderActiveDelivery(),
      api.getRiderUpcomingOrders(),
      api.getRiderAssignedOrderCount(),
    ]).then(([delivery, upcoming, count]) => {
      if (!current) return
      setActiveDelivery(delivery)
      setUpNext(upcoming[0] || null)
      setAssignedCount(count)
    }).catch((error) => {
      if (current) setLoadError(error.message || 'Unable to load your deliveries.')
    }).finally(() => {
      if (current) setLoading(false)
    })
    return () => { current = false }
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

  if (loadError) {
    return (
      <div className="screen with-nav">
        <StatusBar />
        <div className="center-loading">
          <p role="alert">{loadError}</p>
        </div>
        <BottomNav />
      </div>
    )
  }

  return (
    <div className="screen with-nav rider-dashboard-screen">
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
          <span className="summary-count">{assignedCount} assigned</span>
        </div>

        {/* Active Delivery Card */}
        {activeDelivery ? (
          <div className="active-delivery-card">
            <div className="card-header">
              <div className="card-title-block">
                <span className="card-subtitle">ACTIVE DELIVERY</span>
                <span className="card-title">Order #{activeDelivery.id}</span>
              </div>
              <div className={`status-badge ${activeDelivery.statusClass}`}>
                <span>{activeDelivery.statusLabel}</span>
              </div>
            </div>

            <div className="client-details">
              <h2 className="client-name">{activeDelivery.customer}</h2>
              <div className="specs-row">
                <span className="spec-item">{activeDelivery.location}</span>
                <span className="divider">•</span>
                <span className="spec-item">{activeDelivery.items}</span>
                <span className="divider">•</span>
                <span className="spec-time">{activeDelivery.time}</span>
              </div>
            </div>

            <div className="map-area">
              <ArgaoRouteMap
                mode="preview"
                compact
                deliveryStatus={activeDelivery.statusLabel}
                destinationCoordinates={activeDelivery.destinationCoordinates}
              />
            </div>

            <div className="dashboard-actions">
              <button type="button" className="dashboard-navigate" onClick={handleNavigate}>
                <Icon name="map-pin" size={16} color="#0b7aad" />
                <span>Navigate</span>
              </button>
              <button
                type="button"
                className="dashboard-delivered"
                onClick={handleMarkDelivered}
                disabled={activeDelivery.status !== 'out_for_delivery'}
              >
                <Icon name="check" size={16} color="#fff" />
                <span>Mark delivered</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="active-delivery-card">
            <div className="card-title-block">
              <span className="card-subtitle">ACTIVE DELIVERY</span>
              <span className="card-title">No delivery in progress</span>
            </div>
          </div>
        )}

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