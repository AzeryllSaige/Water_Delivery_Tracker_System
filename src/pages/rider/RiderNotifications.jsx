import { Link } from 'react-router-dom'
import { useState } from 'react'
import StatusBar from '../../components/StatusBar.jsx'
import BottomNav from '../../components/BottomNav.jsx'
import Icon from '../../components/Icon.jsx'

export default function RiderNotifications() {
  // Mock notifications data
  const mockNotifications = [
    {
      id: 1,
      type: 'order',
      title: 'New Order Assigned',
      message: 'Order #WD-2024-0156 assigned to you. Pickup at AquaPure Station.',
      time: '2 min ago',
      read: false
    },
    {
      id: 2,
      type: 'delivery',
      title: 'Delivery Completed',
      message: 'Order #WD-2024-0142 delivered successfully. +₱150 earned.',
      time: '15 min ago',
      read: true
    },
    {
      id: 3,
      type: 'warning',
      title: 'Low Balance Alert',
      message: 'Your wallet balance is below ₱500. Top up to continue receiving orders.',
      time: '1 hour ago',
      read: false
    },
    {
      id: 4,
      type: 'system',
      title: 'App Update Available',
      message: 'Version 2.4.1 is now available with bug fixes and performance improvements.',
      time: '3 hours ago',
      read: true
    },
    {
      id: 5,
      type: 'order',
      title: 'Order Cancelled',
      message: 'Order #WD-2024-0138 was cancelled by customer. No penalty applied.',
      time: '5 hours ago',
      read: true
    }
  ]

  const [notifications, setNotifications] = useState(mockNotifications)

  const handleClearAll = () => {
    setNotifications([])
  }

  return (
    <div className="screen with-nav">
      <StatusBar />

      {/* Header with gradient background */}
      <header className="rider-notifications-header">
        <Link to="/rider" className="back-btn">
          <Icon name="chevron-left" size={20} color="#fff" />
        </Link>
        <h1 className="profile-title">Notifications</h1>
        {notifications.some(n => !n.read) && (
          <button className="clear-all-btn" onClick={handleClearAll}>
            Clear All
          </button>
        )}
      </header>

      {/* Content */}
      <main className="notifications-content">
        {/* Track Banner */}
        <div className="track-banner">
          <div className="track-banner-text">
            <span className="track-banner-title">Track your active delivery</span>
            <span className="track-banner-sub">Order #WD-2024-0156 · Out for delivery</span>
          </div>
          <Link to="/rider/orders" className="track-banner-btn">View orders</Link>
        </div>

        {/* Notifications List */}
        <div className="notifications-list">
          {notifications.length === 0 ? (
            <div className="empty-state">
              <Icon name="bell" size={48} color="#cbd5e1" />
              <p className="empty-text">No notifications</p>
              <p className="empty-sub">You're all caught up!</p>
            </div>
          ) : (
            notifications.map((notification) => (
              <div key={notification.id} className={`notification-card ${!notification.read ? 'unread' : ''}`}>
                <div className={`notification-icon ${notification.type === 'warning' ? 'warning' : ''}`}>
                  <Icon
                    name={
                      notification.type === 'order' ? 'cart' :
                      notification.type === 'delivery' ? 'check' :
                      notification.type === 'warning' ? 'info' :
                      'bell'
                    }
                    size={20}
                    color={
                      notification.type === 'order' ? '#0b7aad' :
                      notification.type === 'delivery' ? '#00a896' :
                      notification.type === 'warning' ? '#f59e0b' :
                      '#0b7aad'
                    }
                  />
                </div>
                <div className="notification-text">
                  <span className="notification-title">{notification.title}</span>
                  <span className="notification-message">{notification.message}</span>
                  <span className="notification-time">{notification.time}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </main>

      <BottomNav />
    </div>
  )
}