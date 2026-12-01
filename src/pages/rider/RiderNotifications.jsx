import { Link } from 'react-router-dom'
import { useState } from 'react'
import StatusBar from '../../components/StatusBar.jsx'
import Icon from '../../components/Icon.jsx'

const initialNotifications = [
  {
    id: 1,
    type: 'order',
    title: 'New Delivery Assignment',
    message: 'Order #1025 · Pick up 2 × 10 Gallon refills at Plant A.',
    time: 'Today, 2:15 PM',
    read: false,
  },
  {
    id: 2,
    type: 'pickup',
    title: 'Order Ready for Pickup',
    message: 'Order #1024 is packed and ready at Plant A. Please arrive within 10 minutes.',
    time: 'Today, 1:50 PM',
    read: false,
  },
  {
    id: 3,
    type: 'delivery',
    title: 'Delivery Completed',
    message: 'Order #1023 delivered. Customer confirmation received.',
    time: 'Today, 1:00 PM',
    read: true,
  },
]

export default function RiderNotifications() {
  const [notifications, setNotifications] = useState(() => {
    const saved = localStorage.getItem('rider_notifications')
    return saved ? JSON.parse(saved) : initialNotifications
  })
  const hasNotifications = notifications.length > 0

  const updateNotifications = (nextNotifications) => {
    setNotifications(nextNotifications)
    localStorage.setItem('rider_notifications', JSON.stringify(nextNotifications))
  }

  const markRead = (id) => {
    updateNotifications(notifications.map((item) => (
      item.id === id ? { ...item, read: true } : item
    )))
  }

  return (
    <div className="screen rider-alerts-screen">
      <StatusBar />

      <header className="rider-notifications-header">
        <Link to="/rider" className="back-btn" aria-label="Back to dashboard">
          <Icon name="chevron-left" size={20} color="#fff" />
        </Link>
        <h1 className="profile-title">Rider Alerts</h1>
        <button
          type="button"
          className="clear-all-btn"
          onClick={() => updateNotifications([])}
          disabled={!hasNotifications}
        >
          Clear All
        </button>
      </header>

      <main className="notifications-content">
        <div className="track-banner">
          <div className="track-banner-text">
            <span className="track-banner-title">Start Next Delivery</span>
            <span className="track-banner-sub">Head to Plant A for your next pickup.</span>
          </div>
          <Link to="/rider/orders" className="track-banner-btn">Start Job</Link>
        </div>

        {hasNotifications ? (
          <div className="notifications-list">
            {notifications.map((notification) => (
              <button
                type="button"
                key={notification.id}
                className={`notification-card${notification.read ? '' : ' unread'}`}
                onClick={() => markRead(notification.id)}
                aria-label={`${notification.title}. ${notification.message} ${notification.time}`}
              >
                <span className={`notification-icon ${notification.type}`}>
                  <Icon
                    name={notification.type === 'delivery' ? 'check' : notification.type === 'pickup' ? 'clock' : 'cart'}
                    size={18}
                    color="#fff"
                  />
                </span>
                <span className="notification-text">
                  <span className="notification-title">{notification.title}</span>
                  <span className="notification-message">{notification.message}</span>
                  <span className="notification-time">{notification.time}</span>
                </span>
                {!notification.read && <span className="notification-unread-dot" aria-hidden="true" />}
              </button>
            ))}
          </div>
        ) : <div className="notifications-empty" role="status" aria-label="No new alerts" />}
      </main>
    </div>
  )
}
