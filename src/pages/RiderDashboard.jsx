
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
  const [assignedCount, setAssignedCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const riderName = user?.fullName || user?.name || 'Rider'
  const firstName = riderName.trim().split(/\s+/)[0] || 'Rider'
  const riderPhoto =
    user?.profilePhoto ||
    user?.profilePicturePath ||
    user?.avatar ||
    user?.photoUrl
  const isActiveRider = user?.isActive ?? true

  useEffect(() => {
    let isMounted = true

    async function loadDashboard() {
      try {
        setLoading(true)
        setError('')

        const orders = await api.getRiderAllOrders()
        const allOrders = Array.isArray(orders) ? orders : []

        const activeOrders = allOrders.filter(
          (order) => order.status !== 'delivered'
        )

        const currentDelivery = activeOrders.find(
          (order) => order.status === 'out_for_delivery'
        ) || null

        const upcomingOrder = activeOrders.find(
          (order) =>
            order.status === 'pending' ||
            order.status === 'preparing'
        ) || null

        if (isMounted) {
          setActiveDelivery(currentDelivery)
          setUpNext(upcomingOrder)
          setAssignedCount(activeOrders.length)
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Unable to load your assigned orders.')
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    loadDashboard()

    return () => {
      isMounted = false
    }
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
      <div className="screen with-nav rider-dashboard-screen">
        <StatusBar />
        <div className="center-loading">
          <div className="spinner dark" />
        </div>
        <BottomNav />
      </div>
    )
  }

  return (
    <div className="screen with-nav rider-dashboard-screen">
      <StatusBar />

      <header className="rider-header">
        <div className="rider-profile-summary">
          <div className="rider-info">
            <div className="avatar-frame">
              {riderPhoto
                ? (
                  <img
                    src={riderPhoto}
                    alt={riderName}
                    style={{
                      width: '100%',
                      height: '100%',
                      borderRadius: 'inherit',
                      objectFit: 'cover',
                    }}
                  />
                )
                : <Icon name="user" size={22} color="#fff" />}
            </div>

            <div className="identity-block">
              <h1 className="rider-title">Rider Dashboard</h1>
              <p className="rider-greeting">Welcome back, {firstName}</p>
              <div className="online-status">
                <div className={`status-dot ${isActiveRider ? 'active' : 'inactive'}`} />
                <span
                  className="status-text"
                  style={{ color: isActiveRider ? '#00a896' : '#64748b' }}
                >
                  {isActiveRider ? 'ACTIVE' : 'INACTIVE'}
                  {user?.vehicleType ? ` · ${user.vehicleType}` : ' RIDER ACCOUNT'}
                </span>
              </div>
            </div>
          </div>

          <Link
            to="/rider/notifications"
            className="notification-bell"
            aria-label="Notifications"
          >
            <Icon name="bell" size={20} color="#fff" />
          </Link>
        </div>
      </header>

      <main className="rider-content">
        <div className="today-summary">
          <span className="summary-label">Active Assigned Jobs</span>
          <span className="summary-count">
            {assignedCount} {assignedCount === 1 ? 'order' : 'orders'}
          </span>
        </div>

        {error && (
          <div className="empty-state">
            <Icon name="alert-circle" size={40} color="#dc2626" />
            <p className="empty-text">Unable to load dashboard</p>
            <p className="empty-sub">{error}</p>
          </div>
        )}

        {!error && activeDelivery && (
          <div className="active-delivery-card">
            <div className="card-header">
              <div className="card-title-block">
                <span className="card-subtitle">ACTIVE DELIVERY</span>
                <span className="card-title">
                  Order #{activeDelivery.id}
                </span>
              </div>

              <div className="status-badge out-for-delivery">
                <span>{activeDelivery.statusLabel}</span>
              </div>
            </div>

            <div className="client-details">
              <h2 className="client-name">
                {activeDelivery.customer}
              </h2>

              <div className="specs-row">
                <span className="spec-item">
                  {activeDelivery.location}
                </span>
                <span className="divider">·</span>
                <span className="spec-item">
                  {activeDelivery.items}
                </span>
                <span className="divider">·</span>
                <span className="spec-time">
                  {activeDelivery.time}
                </span>
              </div>
            </div>

            <div className="map-area">
              <div className="map-preview">
                <img
                  src={mapPreview}
                  alt="Map preview"
                  className="dashboard-map-image"
                />
                <div className="eta-banner">
                  <div className="eta-left">
                    <span className="eta-main">Delivery in progress</span>
                    <span className="eta-distance">
                      Route preview only
                    </span>
                  </div>
                  <div className="live-indicator">
                    <Icon name="map-pin" size={16} color="#fff" />
                    <span className="live-text">MAP</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="dashboard-actions">
              <button
                className="dashboard-navigate"
                onClick={handleNavigate}
              >
                <Icon name="map-pin" size={16} color="#0b7aad" />
                <span>Navigate</span>
              </button>

              <button
                className="dashboard-delivered"
                onClick={handleMarkDelivered}
              >
                <Icon name="check" size={16} color="#fff" />
                <span>Mark delivered</span>
              </button>
            </div>
          </div>
        )}

        {!error && !activeDelivery && (
          <div className="empty-state">
            <Icon name="truck" size={48} color="#cbd5e1" />
            <p className="empty-text">No active delivery</p>
            <p className="empty-sub">
              An order marked Out for Delivery will appear here
            </p>
          </div>
        )}

        {!error && upNext && (
          <Link
            to={`/rider/job-details/${upNext.id}`}
            className="up-next-container"
          >
            <span className="up-next-label">Up Next</span>

            <div className="up-next-card">
              <div className="next-left">
                <span className="next-order">
                  #{upNext.id} · {upNext.customer}
                </span>

                <span className="next-meta">
                  {upNext.location} · {upNext.items} · {upNext.time}
                </span>
              </div>

              <div className={`status-badge ${upNext.statusClass}`}>
                <span>{upNext.statusLabel}</span>
              </div>
            </div>
          </Link>
        )}

        {!error && !upNext && assignedCount > 0 && !activeDelivery && (
          <p className="empty-sub">
            No upcoming orders at the moment.
          </p>
        )}
      </main>

      <BottomNav />
    </div>
  )
}
