import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import StatusBar from '../components/StatusBar.jsx'
import BottomNav from '../components/BottomNav.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import * as api from '../services/api.js'

// Builds the 3-step progress bar from the real order status.
function buildSteps(order) {
  const status = String(order?.status || '').toLowerCase()
  const isPickup = String(order?.orderType || '').toLowerCase().includes('pickup')

  // 0 = received, 1 = preparing, 2 = last step (delivery / pickup)
  const current =
    status === 'preparing'
      ? 1
      : status === 'out for delivery' || status === 'ready for pickup'
        ? 2
        : 0

  const labels = ['Received', 'Preparing', isPickup ? 'Pickup' : 'Delivery']

  return labels.map((label, index) => ({
    label,
    n: index + 1,
    state: index < current ? 'done' : index === current ? 'current' : 'todo',
  }))
}

export default function Home() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [order, setOrder] = useState(null)
  const [loadingOrder, setLoadingOrder] = useState(true)

  const firstName = user?.name?.split(' ')[0] || 'there'
  const hour = new Date().getHours()

  const greeting =
    hour < 12
      ? 'Good morning'
      : hour < 18
        ? 'Good afternoon'
        : 'Good evening'

  useEffect(() => {
    let active = true

    const load = () =>
      api
        .getCurrentOrder()
        .then((current) => active && setOrder(current))
        .catch(() => active && setOrder(null))
        .finally(() => active && setLoadingOrder(false))

    load()

    // Keep the card fresh while the customer has the app open.
    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') load()
    }, 15000)

    return () => {
      active = false
      clearInterval(interval)
    }
  }, [])

  const steps = buildSteps(order)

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
        ) : !order ? (
          <button
            type="button"
            className="order-card"
            onClick={() => navigate('/orders/new')}
          >
            <div className="order-card-head">
              <span className="order-card-title">Current order</span>
            </div>

            <div className="order-card-body">
              <div className="order-no">No active order</div>
              <div className="order-meta">
                Tap here to place your first refill order.
              </div>
            </div>
          </button>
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
              <div className="order-no">Order #{order.orderId ?? order.id}</div>
              <div className="order-meta">
                {order.gallons} gallons · {order.orderType || 'Delivery'}
              </div>
              <div className="order-meta">
                ₱{Number(order.totalAmount || 0).toLocaleString('en-PH')}
              </div>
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
            <div className="track-sub">See your order status and delivery map</div>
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