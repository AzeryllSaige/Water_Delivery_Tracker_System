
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

  const current = {
    pending: 0,
    processing: 1,
    preparing: 1,
    'ready for pickup': 2,
    'out for delivery': 2,
    delivered: 2,
    'picked up': 2,
    completed: 2,
  }[status] ?? 0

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
      if (document.visibilityState === 'visible') {
        loadCurrentOrder(true)
      }
    }, 15000)

    return () => window.clearInterval(interval)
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
              <div className="order-no">
                Order #{order.orderId ?? order.id ?? order.OrderId}
              </div>
              <div className="order-meta">
                {order.items ||
                  `${order.gallons ?? order.Gallons ?? 0} gallons · ${
                    order.orderType || order.OrderType || 'Delivery'
                  }`}
              </div>
              {order.orderDate && (
                <div className="order-meta">
                  Placed {new Date(order.orderDate).toLocaleString()}
                </div>
              )}
              {(order.totalAmount ?? order.TotalAmount) != null && (
                <div className="order-meta">
                  ₱
                  {Number(
                    order.totalAmount ?? order.TotalAmount
                  ).toLocaleString('en-PH')}
                </div>
              )}
            </div>

            <div className="mini-steps">
              {steps.map((step) => (
                <div key={step.label} className={`mini-step ${step.state}`}>
                  <div className="mini-dot">
                    {step.state === 'done' ? (
                      <Icon
                        name="check"
                        size={14}
                        color="#fff"
                        strokeWidth={3}
                      />
                    ) : (
                      step.n
                    )}
                  </div>
                  <span>{step.label}</span>
                </div>
              ))}
            </div>
          </button>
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
