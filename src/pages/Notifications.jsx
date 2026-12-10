
import { useEffect, useState } from 'react'
import Icon from '../components/Icon.jsx'
import Modal from '../components/Modal.jsx'
import * as api from '../services/api.js'

function formatTime(date) {
  if (!date) return 'Date unavailable'

  const parsed = new Date(date)

  if (Number.isNaN(parsed.getTime())) {
    return 'Date unavailable'
  }

  return parsed.toLocaleString()
}

function getNotificationStyle(type) {
  const value = (type || '').toLowerCase()

  if (value === 'payment') {
    return {
      icon: 'wallet',
      iconBg: '#0b6e99',
      timeColor: '#0b6e99',
    }
  }

  if (value === 'delivery') {
    return {
      icon: 'truck',
      iconBg: '#0b6e99',
      timeColor: '#0b6e99',
    }
  }

  if (value === 'preparing') {
    return {
      icon: 'clock',
      iconBg: '#d97706',
      timeColor: '#d97706',
    }
  }

  return {
    icon: 'bell',
    iconBg: '#0b6e99',
    timeColor: '#0b6e99',
  }
}

export default function Notifications() {
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedNotification, setSelectedNotification] = useState(null)
  const [readError, setReadError] = useState('')
  const [markAllError, setMarkAllError] = useState('')
  const [markingAllRead, setMarkingAllRead] = useState(false)

  const loadNotifications = async () => {
    try {
      setError('')

      const data = await api.getNotifications()

      setNotifications(
        (Array.isArray(data) ? data : []).map((item) => ({
          id: item.notificationId ?? item.NotificationId,
          title: item.title ?? item.Title ?? 'Notification',
          desc: item.message ?? item.Message ?? '',
          type: item.type ?? item.Type ?? '',
          orderId: item.orderId ?? item.OrderId,
          unread: !(item.isRead ?? item.IsRead),
          time: formatTime(item.createdAt ?? item.CreatedAt),
        }))
      )
    } catch (err) {
      setError(err.message || 'Failed to load notifications.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadNotifications()

    const interval = setInterval(() => {
      loadNotifications()
    }, 10000)

    return () => clearInterval(interval)
  }, [])

  const handleNotificationClick = async (item) => {
    setSelectedNotification(item)
    setReadError('')

    if (item.unread) {
      try {
        await api.markNotificationAsRead(item.id)

        setNotifications((previous) =>
          previous.map((notification) =>
            notification.id === item.id
              ? { ...notification, unread: false }
              : notification
          )
        )
        setSelectedNotification({ ...item, unread: false })
      } catch (err) {
        setReadError(err.message || 'Failed to mark notification as read.')
      }
    }
  }

  const handleMarkAllRead = async () => {
    const unreadNotifications = notifications.filter((item) => item.unread)
    if (unreadNotifications.length === 0) return

    setMarkingAllRead(true)
    setMarkAllError('')

    const results = await Promise.allSettled(
      unreadNotifications.map((item) => api.markNotificationAsRead(item.id))
    )
    const successfulIds = new Set(
      unreadNotifications
        .filter((_, index) => results[index].status === 'fulfilled')
        .map((item) => item.id)
    )
    const failedCount = results.filter(
      (result) => result.status === 'rejected'
    ).length

    setNotifications((previous) =>
      previous.map((item) =>
        successfulIds.has(item.id) ? { ...item, unread: false } : item
      )
    )
    if (failedCount > 0) {
      setMarkAllError(
        `Couldn't mark ${failedCount} notification${failedCount === 1 ? '' : 's'} as read. Please try again.`
      )
    }

    setMarkingAllRead(false)
  }

  const unreadCount = notifications.filter((item) => item.unread).length

  return (
    <div className="screen with-nav notifications-screen">
      <header className="notif-page-header">
        <div className="notif-header-content">
          <div className="notif-header-icon" aria-hidden="true">
            <Icon name="bell" size={22} color="#ffffff" />
          </div>
          <div className="notif-header-copy">
            <h1 className="notif-header-title">Notifications</h1>
            <p className="notif-header-subtitle">
              {unreadCount > 0
                ? `${unreadCount} unread notification${unreadCount === 1 ? '' : 's'}`
                : "You're all caught up"}
            </p>
          </div>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            className="notif-clear-text"
            onClick={handleMarkAllRead}
            disabled={markingAllRead}
          >
            {markingAllRead ? 'Marking...' : 'Mark all as read'}
          </button>
        )}
      </header>

      {markAllError && (
        <p className="notif-action-error" role="alert">
          {markAllError}
        </p>
      )}

      <main
        className={`notif-content-body ${
          notifications.length ? 'has-notifications' : 'is-empty'
        }`}
      >
        {loading ? (
          <div className="notif-empty-state">
            <p className="notif-empty-body">Loading notifications...</p>
          </div>
        ) : error ? (
          <div className="notif-empty-state">
            <h2 className="notif-empty-heading">
              Unable to load notifications
            </h2>
            <p className="notif-empty-body">{error}</p>

            <button
              className="notif-banner-btn"
              onClick={loadNotifications}
            >
              Try again
            </button>
          </div>
        ) : notifications.length > 0 ? (
          <div className="notif-cards-stack">
            {notifications.map((item) => {
              const style = getNotificationStyle(item.type)

              return (
                <button
                  type="button"
                  key={item.id}
                  className={`notif-item-card${item.unread ? ' unread' : ''}`}
                  onClick={() => handleNotificationClick(item)}
                >
                  <div className="notif-icon-col">
                    <div
                      className="notif-circle-icon"
                      style={{ backgroundColor: style.iconBg }}
                    >
                      <Icon
                        name={style.icon}
                        size={18}
                        color="#ffffff"
                        strokeWidth={2.5}
                      />
                    </div>
                  </div>

                  <div className="notif-text-col">
                    <div className="notif-title-row">
                      <span className="notif-item-title">
                        {item.title}
                      </span>

                      {item.unread && (
                        <span className="notif-dot-unread" />
                      )}
                    </div>

                    <p className="notif-item-desc">{item.desc}</p>

                    {item.orderId && (
                      <p className="notif-item-desc">
                        Order #{item.orderId}
                      </p>
                    )}

                    <div
                      className="notif-item-time"
                      style={{ color: style.timeColor }}
                    >
                      {item.time}
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        ) : (
          <div className="notif-empty-state">
            <div className="notif-empty-bell-circle">
              <Icon
                name="bell"
                size={28}
                color="#0b6e99"
                strokeWidth={1.8}
              />
            </div>

            <h2 className="notif-empty-heading">
              No new notifications
            </h2>

            <p className="notif-empty-body">
              You're all caught up. When a new order update arrives,
              it'll appear here automatically.
            </p>
          </div>
        )}
      </main>

      {selectedNotification && (
        <Modal
          title={selectedNotification.title}
          buttonLabel="OK"
          icon={getNotificationStyle(selectedNotification.type).icon}
          overlayClassName="notification-detail-overlay"
          cardClassName="notification-detail-modal"
          onClose={() => {
            setSelectedNotification(null)
            setReadError('')
          }}
        >
          <div className="notification-detail-copy">
            {selectedNotification.desc && (
              <p>{selectedNotification.desc}</p>
            )}
            {selectedNotification.orderId && (
              <p>Order #{selectedNotification.orderId}</p>
            )}
            <p>{selectedNotification.time}</p>
            {readError && <p role="alert">{readError}</p>}
          </div>
        </Modal>
      )}
    </div>
  )
}
