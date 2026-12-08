import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import StatusBar from '../components/StatusBar.jsx'
import BottomNav from '../components/BottomNav.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import * as api from '../services/api.js'

export default function Home() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [order, setOrder] = useState(null)
  const [loadingOrder, setLoadingOrder] = useState(true)
  const [orderError, setOrderError] = useState('')

  const firstName = user?.name?.split(' ')[0] || 'there'
  const hour = new Date().getHours()

  const greeting =
    hour < 12
      ? 'Good morning'
      : hour < 18
        ? 'Good afternoon'
        : 'Good evening'

  async function loadCurrentOrder(silent = false) {
    if (!silent) setLoadingOrder(true)
    setOrderError('')

    try {
      setOrder(await api.getCurrentOrder())
    } catch (error) {
      setOrderError(error.message || 'Unable to load your current order.')
    } finally {
      if (!silent) setLoadingOrder(false)
    }
  }

  useEffect(() => {
    loadCurrentOrder()

    const interval = window.setInterval(() => {
      loadCurrentOrder(true)
    }, 15000)

    return () => window.clearInterval(interval)
  }, [])

  const normalizedStatus = String(order?.status || '').toLowerCase()
  const currentStep = {
    pending: 0,
    processing: 1,
    preparing: 1,
    'ready for pickup': 2,
    'out for delivery': 2,
    delivered: 2,
    'picked up': 2,
    completed: 2,
  }[normalizedStatus] ?? 0
  const thirdStepLabel =
    order?.orderType?.toLowerCase() === 'pickup' ? 'Pickup' : 'Delivery'
  const steps = ['Received', 'Preparing', thirdStepLabel].map(
    (label, index) => ({
      label,
      state:
        index < currentStep
          ? 'done'
          : index === currentStep
            ? 'current'
            : 'todo',
      n: index + 1,
    })
  )

  return (
    <div className="screen with-nav home-screen">
      <StatusBar />

      <header className="home-header">
        <div className="home-top">
          <div className="home-greeting">
            <div className="home-greet-sub">{greeting}</div>
            <div className="home-greet-name">Hello, {firstName}!</div>
            <div className="home-brand-tag">Water refill made simple</div>
          </div>
          <Link to="/profile/about" className="home-info-button" aria-label="About AquaTrack">
            <Icon name="info" size={20} color="#fff" />
          </Link>
        </div>
      </header>

      <main className="home-content">
        {loadingOrder ? (
          <div className="order-card">
            <span className="spinner dark" />
          </div>
        ) : orderError ? (
          <div className="order-card">
            <p>{orderError}</p>
            <button type="button" onClick={loadCurrentOrder}>
              Try again
            </button>
          </div>
        ) : !order ? (
          <div className="order-card">
            <div className="order-card-title">No active orders</div>
            <p>Your current delivery status will appear here.</p>
          </div>
        ) : (
          <button
            type="button"
            className="order-card"
            onClick={() => navigate('/orders')}
          >
            <div className="order-card-head">
              <span className="order-card-title">Current order</span>
              <span className="pill-amber">{order.status}</span>
            </div>

            <div className="order-card-body">
              <div className="order-no">Order #{order.id}</div>
              <div className="order-meta">{order.items}</div>
              {order.orderDate && (
                <div className="order-meta">
                  Placed {new Date(order.orderDate).toLocaleString()}
                </div>
              )}
            </div>

            <div className="mini-steps">
              {steps.map((s) => (
                <div key={s.label} className={`mini-step ${s.state}`}>
                  <div className="mini-dot">
                    {s.state === 'done' ? (
                      <Icon
                        name="check"
                        size={14}
                        color="#fff"
                        strokeWidth={3}
                      />
                    ) : (
                      s.n
                    )}
                  </div>

                  <span>{s.label}</span>
                </div>
              ))}
            </div>
          </button>
        )}

        <div className="track-banner">
          <div>
            <div className="track-title">Track your delivery</div>
            <div className="track-sub">See live status and ETA</div>
          </div>

          <button
            className="track-btn"
            onClick={() => navigate('/orders')}
          >
            Track order
          </button>
        </div>

        <div className="home-new-order-card">
          <div className="home-new-order-copy">
            <h2>Need water?</h2>
            <p>Order refills in under a minute.</p>
          </div>
          <button className="home-new-order-btn" onClick={() => navigate('/orders/new')}>
            New order
          </button>
        </div>
      </main>

      <BottomNav />
    </div>
  )
}