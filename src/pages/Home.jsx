import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import StatusBar from '../components/StatusBar.jsx'
import BottomNav from '../components/BottomNav.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import * as api from '../services/api.js'

const steps = [
  { label: 'Received', state: 'done' },
  { label: 'Preparing', state: 'current', n: 2 },
  { label: 'Delivery', state: 'todo', n: 3 },
]

export default function Home() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [order, setOrder] = useState(null)

  const firstName = user?.name?.split(' ')[0] || 'there'
  const hour = new Date().getHours()

  const greeting =
    hour < 12
      ? 'Good morning'
      : hour < 18
        ? 'Good afternoon'
        : 'Good evening'

  useEffect(() => {
    api.getCurrentOrder().then(setOrder).catch(() => setOrder(null))
  }, [])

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
        {!order ? (
          <div className="order-card">
            <span className="spinner dark" />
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
              <div className="order-meta">
                Expected {order.expected}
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