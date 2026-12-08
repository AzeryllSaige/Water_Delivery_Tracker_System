
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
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
        </div>
      </header>

      <main className="home-content">
        {!loadingOrder && order ? (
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
              {steps.map((step) => (
                <div key={step.label} className={`mini-step ${step.state}`}>
                  <div className="mini-dot">
                    {step.state === 'done' ? (
                      <Icon name="check" size={14} color="#fff" strokeWidth={3} />
                    ) : (
                      step.n
                    )}
                  </div>
                  <span>{step.label}</span>
                </div>
              ))}
            </div>
          </button>
        ) : loadingOrder ? (
          <div className="order-card">
            <span className="spinner dark" />
          </div>
        ) : (
          <div className="order-card">
            <div className="order-card-head">
              <span className="order-card-title">No current order</span>
            </div>
            <div className="order-meta">
              You don't have an active order right now.
            </div>
          </div>
        )}

        <div className="track-banner">
          <div>
            <div className="track-title">
              {loadingOrder
                ? 'Checking your order...'
                : order
                  ? 'Track your delivery'
                  : 'No current order'}
            </div>

            <div className="track-sub">
              {loadingOrder
                ? 'Please wait while we check your orders.'
                : order
                  ? 'See See your order status and delivery map'
                  : 'You currently have no active delivery to track.'}
            </div>
          </div>

          {!loadingOrder && (
            <button
              className="track-btn"
              onClick={() => navigate(order ? '/orders' : '/orders/new')}
            >
              {order ? 'Track order' : 'Place an order'}
            </button>
          )}
        </div>

        <div className="home-new-order-card">
          <div className="home-new-order-copy">
            <h2>Need water?</h2>
            <p>Order refills in under a minute.</p>
          </div>

          <button
            className="home-new-order-btn"
            onClick={() => navigate('/orders/new')}
          >
            New order
          </button>
        </div>
      </main>

      <BottomNav />
    </div>
  )
}
