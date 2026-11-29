import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from '../components/Icon.jsx'

const initialNotifications = [
  {
    id: 1,
    type: 'delivery',
    title: 'Out for Delivery',
    desc: 'Rider Ivan is on his way with your 2 × 10 Gallon refills. Expected around 3:00 PM.',
    time: 'Today, 2:15 PM',
    unread: true,
    icon: 'droplet',
    iconBg: '#0b6e99',
    timeColor: '#0b6e99',
  },
  {
    id: 2,
    type: 'preparing',
    title: 'Preparing Your Refills',
    desc: 'Your order #1024 has successfully finished sanitization and is now being refilled.',
    time: 'Today, 1:30 PM',
    unread: false,
    icon: 'clock',
    iconBg: '#d97706',
    timeColor: '#d97706',
  },
  {
    id: 3,
    type: 'confirmed',
    title: 'Order Confirmed',
    desc: "We've received your request for Order #1024. Payment has been verified.",
    time: 'Today, 1:05 PM',
    unread: false,
    icon: 'check',
    iconBg: '#0b6e99',
    timeColor: '#0b6e99',
  },
]

export default function Notifications() {
  const navigate = useNavigate()
  const [notifications, setNotifications] = useState(initialNotifications)

  const handleClearAll = () => {
    setNotifications([])
  }

  const handleNotificationClick = (id) => {
    setNotifications((prev) =>
      prev.map((item) => (item.id === id ? { ...item, unread: false } : item))
    )
  }

  return (
    <div className="screen with-nav">
      {/* Teal Header Container matching Image #3 */}
      <header className="notif-teal-header">
        <button className="notif-back-circle" onClick={() => navigate('/home')} aria-label="Back">
          <Icon name="arrow-left" size={18} color="#0b6e99" strokeWidth={2.5} />
        </button>
        <h1 className="notif-header-title">Notifications</h1>
        {notifications.length > 0 ? (
          <button className="notif-clear-text" onClick={handleClearAll}>
            Clear All
          </button>
        ) : (
          <button className="notif-clear-text muted" onClick={() => setNotifications(initialNotifications)}>
            Restore
          </button>
        )}
      </header>

      {/* Main Content Area */}
      <main className="notif-content-body">
        {notifications.length > 0 ? (
          <>
            {/* Populated Notifications List */}
            <div className="notif-cards-stack">
              {notifications.map((item) => (
                <div
                  key={item.id}
                  className="notif-item-card"
                  onClick={() => handleNotificationClick(item.id)}
                >
                  <div className="notif-icon-col">
                    <div className="notif-circle-icon" style={{ backgroundColor: item.iconBg }}>
                      <Icon name={item.icon} size={18} color="#ffffff" strokeWidth={2.5} />
                    </div>
                  </div>
                  <div className="notif-text-col">
                    <div className="notif-title-row">
                      <span className="notif-item-title">{item.title}</span>
                      {item.unread && <span className="notif-dot-unread" />}
                    </div>
                    <p className="notif-item-desc">{item.desc}</p>
                    <div className="notif-item-time" style={{ color: item.timeColor }}>
                      {item.time}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Live Tracking Banner */}
            <div className="notif-live-banner">
              <div className="notif-banner-left">
                <div className="notif-banner-title">Track Order #1024 Live</div>
                <div className="notif-banner-sub">See exactly where Ivan is on the map right now.</div>
              </div>
              <button className="notif-banner-btn" onClick={() => navigate('/orders')}>
                Track Live
              </button>
            </div>
          </>
        ) : (
          <>
            {/* Empty State Banner & Message */}
            <div className="notif-live-banner">
              <div className="notif-banner-left">
                <div className="notif-banner-title">Track Order #1024 Live</div>
                <div className="notif-banner-sub">See exactly where Ivan is on the map right now.</div>
              </div>
              <button className="notif-banner-btn" onClick={() => navigate('/orders')}>
                Track Live
              </button>
            </div>

            <div className="notif-empty-state">
              <div className="notif-empty-bell-circle">
                <Icon name="bell" size={28} color="#0b6e99" strokeWidth={1.8} />
              </div>
              <h2 className="notif-empty-heading">No new notifications</h2>
              <p className="notif-empty-body">
                You're all caught up. When a new order update arrives, it'll appear here automatically.
              </p>
            </div>
          </>
        )}
      </main>
    </div>
  )
}
