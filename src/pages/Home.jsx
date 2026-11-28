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
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'

  useEffect(() => {
    api.getCurrentOrder().then(setOrder)
  }, [])
  return (
    <div className="screen with-nav">
      <StatusBar />
      <header className="home-header">
        <div className="home-top">
          <div className="home-brand">
            <div className="home-logo"><Icon name="droplet" size={20} color="#fff" /></div>
            <div>
              <div className="home-brand-name">AquaTrack</div>
              <div className="home-brand-tag">Water refill made simple</div>
            </div>
          </div>
          <Link to="/profile" className="home-avatar">{firstName[0]}</Link>
        </div>
        <div className="home-greet">
          <div className="home-greet-sub">{greeting}</div>
          <div className="home-greet-name">Hello, {firstName}!</div>
        </div>
      </header>

      <main className="home-content">
        {!order ? (
          <div className="order-card"><span className="spinner dark" /></div>
        ) : (
        <div className="order-card" onClick={() => navigate('/orders')} onKeyDown={(e) => e.key === 'Enter' && navigate('/orders')} role="link" tabIndex={0}>
          <div className="order-card-head">
            <span className="order-card-title">Current Order</span>
            <span className="pill-amber">{order.status}</span>
          </div>
          <div className="order-card-body">
            <div className="order-no">Order #{order.id}</div>
            <div className="order-meta">{order.items}</div>
            <div className="order-meta">Expected: {order.expected}</div>
          </div>
          <div className="mini-steps">
            {steps.map((s) => (
              <div key={s.label} className={`mini-step ${s.state}`}>
                <div className="mini-dot">
                  {s.state === 'done' ? <Icon name="check" size={14} color="#fff" strokeWidth={3} /> : s.n}
                </div>
                <span>{s.label}</span>
              </div>
            ))}
          </div>
        </div>
        )}

        <div className="track-banner">
          <div>
            <div className="track-title">Track your delivery</div>
            <div className="track-sub">See live status &amp; ETA</div>
          </div>
          <button className="track-btn" onClick={() => navigate('/orders')}>Track</button>
        </div>
      </main>

      <BottomNav />
    </div>
  )
}
