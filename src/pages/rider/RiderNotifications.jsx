import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import StatusBar from '../../components/StatusBar.jsx'
import BottomNav from '../../components/BottomNav.jsx'
import Icon from '../../components/Icon.jsx'
import * as api from '../../services/api.js'
import './RiderNotifications.css'

function formatTime(date) {
  const parsedDate = new Date(date)
  return Number.isNaN(parsedDate.getTime())
    ? 'Date unavailable'
    : parsedDate.toLocaleString()
}

export default function RiderNotifications() {
  const [notifications, setNotifications] = useState([])
  const [activeDelivery, setActiveDelivery] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [markingAllRead, setMarkingAllRead] = useState(false)

  async function loadNotifications() {
    try {
      setLoading(true)
      setError('')

      const [notificationData, delivery] = await Promise.all([
        api.getNotifications(),
        api.getRiderActiveDelivery(),
      ])

      setNotifications(
        (Array.isArray(notificationData) ? notificationData : []).map(
          (item) => ({
            id: item.notificationId ?? item.NotificationId,
            type: item.type ?? item.Type ?? '',
            title: item.title ?? item.Title ?? 'Notification',
            message: item.message ?? item.Message ?? '',
            time: formatTime(item.createdAt ?? item.CreatedAt),
            read: item.isRead ?? item.IsRead ?? false,
          })
        )
      )
      setActiveDelivery(delivery)
    } catch (loadError) {
      setError(loadError.message || 'Unable to load rider notifications.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadNotifications()
  }, [])

  async function handleMarkRead(notification) {
    if (notification.read) return

    try {
      await api.markNotificationAsRead(notification.id)
      setNotifications((previous) =>
        previous.map((item) =>
          item.id === notification.id ? { ...item, read: true } : item
        )
      )
    } catch (readError) {
      setError(readError.message || 'Unable to update notification.')
    }
  }

  async function handleMarkAllRead() {
    const unread = notifications.filter((notification) => !notification.read)
    if (unread.length === 0) return

    try {
      setMarkingAllRead(true)
      setError('')
      const results = await Promise.allSettled(
        unread.map((notification) =>
          api.markNotificationAsRead(notification.id)
        )
      )
      const successfulIds = new Set(
        unread
          .filter((_, index) => results[index].status === 'fulfilled')
          .map((notification) => notification.id)
      )
      const failedCount = results.filter(
        (result) => result.status === 'rejected'
      ).length

      setNotifications((previous) =>
        previous.map((notification) =>
          successfulIds.has(notification.id)
            ? { ...notification, read: true }
            : notification
        )
      )
      if (failedCount > 0) {
        setError(
          `Unable to mark ${failedCount} notification${failedCount === 1 ? '' : 's'} as read. Please try again.`
        )
      }
    } catch (readError) {
      setError(readError.message || 'Unable to update notifications.')
    } finally {
      setMarkingAllRead(false)
    }
  }

  const unreadCount = notifications.filter(
    (notification) => !notification.read
  ).length

  return (
    <div className="screen with-nav rider-notifications-screen">
      <StatusBar />

      <header className="rider-notifications-header">
        <div className="rider-notifications-heading">
          <Link
            to="/rider"
            className="back-btn rider-notifications-back"
            aria-label="Back to dashboard"
          >
            <Icon name="chevron-left" size={20} color="#0b6e99" />
          </Link>
          <h1 className="profile-title">Notifications</h1>
        </div>
        {unreadCount > 0 && (
          <button
            type="button"
            className="clear-all-btn"
            onClick={handleMarkAllRead}
            disabled={markingAllRead}
          >
            {markingAllRead ? 'Marking...' : 'Mark all as read'}
          </button>
        )}
      </header>

      <main className="notifications-content">
        <div className="track-banner">
          <div className="track-banner-text">
            <span className="track-banner-title">Track your active delivery</span>
            <span className="track-banner-sub">
              {activeDelivery
                ? `Order #${activeDelivery.id} · ${activeDelivery.statusLabel}`
                : 'No active deliveries assigned'}
            </span>
          </div>
          <Link to="/rider/orders" className="track-banner-btn">
            View orders
          </Link>
        </div>

        <div className="notifications-list">
          {loading ? (
            <div className="empty-state">
              <p className="empty-text">Loading notifications...</p>
            </div>
          ) : error ? (
            <div className="empty-state" role="alert">
              <p className="empty-text">{error}</p>
              <button onClick={loadNotifications}>Try again</button>
            </div>
          ) : notifications.length === 0 ? (
            <div className="empty-state">
              <Icon name="bell" size={48} color="#cbd5e1" />
              <p className="empty-text">No notifications</p>
              <p className="empty-sub">You're all caught up!</p>
            </div>
          ) : (
            notifications.map((notification) => {
              const type = notification.type.toLowerCase()
              const icon =
                type === 'order'
                  ? 'cart'
                  : type === 'delivery'
                    ? 'check'
                    : type === 'payment'
                      ? 'wallet'
                      : 'bell'

              return (
                <div
                  key={notification.id}
                  className={`notification-card ${notification.read ? '' : 'unread'}`}
                  onClick={() => handleMarkRead(notification)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault()
                      handleMarkRead(notification)
                    }
                  }}
                  role="button"
                  tabIndex={0}
                >
                  <div className="notification-icon">
                    <Icon name={icon} size={20} color="#0b7aad" />
                  </div>
                  <span className="notification-text">
                    <span className="notification-title">{notification.title}</span>
                    <span className="notification-message">{notification.message}</span>
                    <span className="notification-time">{notification.time}</span>
                  </span>
                </div>
              )
            })
          )}
        </div>
      </main>

      <BottomNav />
    </div>
  )
}
