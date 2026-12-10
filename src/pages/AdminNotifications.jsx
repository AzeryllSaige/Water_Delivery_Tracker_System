
import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import {
  getAdminFeedback,
  updateFeedbackStatus,
  getNotifications,
  markNotificationAsRead,
} from '../services/api.js'
import './AdminNotifications.css'

function formatDate(value) {
  if (!value) return 'Date unavailable'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return 'Date unavailable'

  return date.toLocaleString('en-PH', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

function FeedbackCard({ item, updating, onMarkReviewed }) {
  const isNew = item.status?.toLowerCase() === 'new'

  return (
    <article className="admin-notification-card" key={item.feedbackId}>
      <div className="admin-notification-card-top">
        <div className="admin-notification-avatar">
          <Icon name="user-round" size={18} color="#0B6E99" />
        </div>

        <div className="admin-notification-customer">
          <strong>{item.customerName || 'Customer'}</strong>
          <small>{item.userEmail || 'No email available'}</small>
        </div>

        <span className={`admin-feedback-status ${isNew ? 'new' : 'reviewed'}`}>
          {item.status || 'New'}
        </span>
      </div>

      <div className="admin-notification-reference">
        <span>{item.category || 'General Feedback'}</span>
        <small>{item.reference || 'No reference'}</small>
      </div>

      <p className="admin-notification-feedback">{item.message}</p>

      <div className="admin-notification-card-footer">
        <small>
          <Icon name="calendar-clock" size={13} />
          {formatDate(item.createdAt)}
        </small>

        {isNew && (
          <button
            type="button"
            onClick={() => onMarkReviewed(item.feedbackId)}
            disabled={updating}
          >
            <Icon name="check-check" size={14} />
            {updating ? 'Updating...' : 'Mark Reviewed'}
          </button>
        )}
      </div>
    </article>
  )
}

function OrderNotificationCard({ item, updating, onMarkRead }) {
  const type = (item.type || '').toLowerCase()

  const isPayment = type === 'payment'
  const isOrder = type === 'order'

  const icon = isPayment
    ? 'wallet'
    : isOrder
      ? 'package-check'
      : 'bell'

  const category = isPayment
    ? 'Payment Update'
    : isOrder
      ? 'Order Update'
      : 'System Notification'

  return (
    <article
      className={`admin-notification-card ${item.isRead ? '' : 'unread'}`}
      key={item.notificationId}
    >
      <div className="admin-notification-card-top">
        <div className="admin-notification-avatar">
          <Icon name={icon} size={18} color="#0B6E99" />
        </div>

        <div className="admin-notification-customer">
          <strong>{item.title || 'AquaTrack Update'}</strong>
          <small>
            {item.orderId
              ? `Order #${item.orderId}`
              : category}
          </small>
        </div>

        {!item.isRead && (
          <span className="admin-feedback-status new">New</span>
        )}
      </div>

      <div className="admin-notification-reference">
        <span>{category}</span>
        <small>{item.type || 'Notification'}</small>
      </div>

      <p className="admin-notification-feedback">{item.message}</p>

      <div className="admin-notification-card-footer">
        <small>
          <Icon name="calendar-clock" size={13} />
          {formatDate(item.createdAt)}
        </small>

        {!item.isRead && (
          <button
            type="button"
            onClick={() => onMarkRead(item.notificationId)}
            disabled={updating}
          >
            <Icon name="check-check" size={14} />
            {updating ? 'Updating...' : 'Mark Read'}
          </button>
        )}

        {item.isRead && <small>Read</small>}
      </div>
    </article>
  )
}

export default function AdminNotifications() {
  const navigate = useNavigate()

  const [feedback, setFeedback] = useState([])
  const [notifications, setNotifications] = useState([])
  const [activeTab, setActiveTab] = useState('notifications')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updatingId, setUpdatingId] = useState(null)
  const [markingAllRead, setMarkingAllRead] = useState(false)

  const loadData = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const [feedbackResult, notificationResult] = await Promise.all([
        getAdminFeedback(),
        getNotifications(),
      ])

      setFeedback(Array.isArray(feedbackResult) ? feedbackResult : [])
      setNotifications(
        Array.isArray(notificationResult) ? notificationResult : []
      )
    } catch (err) {
      setError(err.message || 'Unable to load admin updates.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  async function handleMarkReviewed(feedbackId) {
    try {
      setUpdatingId(`feedback-${feedbackId}`)
      setError('')

      await updateFeedbackStatus(feedbackId, 'Reviewed')

      setFeedback((current) =>
        current.map((item) =>
          item.feedbackId === feedbackId
            ? { ...item, status: 'Reviewed' }
            : item
        )
      )
    } catch (err) {
      setError(err.message || 'Unable to update feedback status.')
    } finally {
      setUpdatingId(null)
    }
  }

  async function handleMarkRead(notificationId) {
    try {
      setUpdatingId(`notification-${notificationId}`)
      setError('')

      await markNotificationAsRead(notificationId)

      setNotifications((current) =>
        current.map((item) =>
          item.notificationId === notificationId
            ? { ...item, isRead: true }
            : item
        )
      )
    } catch (err) {
      setError(err.message || 'Unable to mark notification as read.')
    } finally {
      setUpdatingId(null)
    }
  }

  async function handleMarkAllRead() {
    const unreadNotifications = notifications.filter((item) => !item.isRead)
    if (unreadNotifications.length === 0) return

    setMarkingAllRead(true)
    setError('')

    const results = await Promise.allSettled(
      unreadNotifications.map((item) =>
        markNotificationAsRead(item.notificationId)
      )
    )
    const successfulIds = new Set(
      unreadNotifications
        .filter((_, index) => results[index].status === 'fulfilled')
        .map((item) => item.notificationId)
    )
    const failedCount = results.filter(
      (result) => result.status === 'rejected'
    ).length

    setNotifications((current) =>
      current.map((item) =>
        successfulIds.has(item.notificationId)
          ? { ...item, isRead: true }
          : item
      )
    )
    if (failedCount > 0) {
      setError(
        `Couldn't mark ${failedCount} notification${failedCount === 1 ? '' : 's'} as read. Please try again.`
      )
    }

    setMarkingAllRead(false)
  }

  const newFeedbackCount = feedback.filter(
    (item) => item.status?.toLowerCase() === 'new'
  ).length

  const unreadNotificationCount = notifications.filter(
    (item) => !item.isRead
  ).length

  const isNotificationsTab = activeTab === 'notifications'

  const visibleNotifications = notifications
  const visibleFeedback = feedback

  return (
    <div className="screen with-nav admin-screen admin-notifications-screen">
      <header className="admin-brand-header admin-notifications-header">
        <button
          type="button"
          className="admin-notifications-back"
          onClick={() => navigate('/admin')}
          aria-label="Back to dashboard"
        >
          <Icon name="arrow-left" size={20} />
        </button>

        <div className="admin-notifications-heading">
          <h1>Notifications and Feedback</h1>
          <p>Manage customer updates and feedback submissions</p>
        </div>
      </header>

      <div
        className="admin-notifications-tabs"
        role="tablist"
        aria-label="Admin updates"
      >
        <button
          type="button"
          id="admin-notifications-tab"
          className={isNotificationsTab ? 'active' : ''}
          role="tab"
          aria-selected={isNotificationsTab}
          aria-controls="admin-notifications-tabpanel"
          onClick={() => setActiveTab('notifications')}
        >
          <Icon name="bell" size={16} />
          Notifications
          {unreadNotificationCount > 0 && (
            <span>{unreadNotificationCount}</span>
          )}
        </button>

        <button
          type="button"
          id="admin-feedback-tab"
          className={!isNotificationsTab ? 'active' : ''}
          role="tab"
          aria-selected={!isNotificationsTab}
          aria-controls="admin-notifications-tabpanel"
          onClick={() => setActiveTab('feedback')}
        >
          <Icon name="message-square" size={16} />
          Feedback
          {newFeedbackCount > 0 && <span>{newFeedbackCount}</span>}
        </button>
      </div>

      <section
        className="admin-notifications-tabpanel"
        id="admin-notifications-tabpanel"
        role="tabpanel"
        aria-labelledby={
          isNotificationsTab
            ? 'admin-notifications-tab'
            : 'admin-feedback-tab'
        }
      >
        <section className="admin-notifications-intro">
          <div className="admin-notifications-intro-icon">
            <Icon
              name={isNotificationsTab ? 'bell' : 'message-square'}
              size={21}
              color="#0B6E99"
            />
          </div>

          <div>
            <strong>
              {isNotificationsTab
                ? 'Order & Payment Updates'
                : 'Customer Feedback'}
            </strong>

            <p>
              {isNotificationsTab
                ? 'Stay updated when customers confirm orders, cancel orders, or make partial and full payments.'
                : 'Review suggestions, concerns, and messages sent by your customers.'}
            </p>
          </div>
        </section>

        <section className="admin-notifications-toolbar">
          <div>
            <strong>
              {isNotificationsTab
                ? `Notifications (${notifications.length})`
                : `All Feedback (${feedback.length})`}
            </strong>

            <small>
              {isNotificationsTab
                ? `${unreadNotificationCount} unread notifications`
                : `${newFeedbackCount} new submissions waiting for review`}
            </small>
          </div>

          <div className="admin-notifications-toolbar-actions">
            {isNotificationsTab && unreadNotificationCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllRead}
                disabled={markingAllRead || loading || updatingId !== null}
              >
                <Icon name="check-check" size={14} />
                {markingAllRead ? 'Marking...' : 'Mark all as read'}
              </button>
            )}
            <button type="button" onClick={loadData} disabled={loading}>
              <Icon name="refresh-cw" size={14} />
              Refresh
            </button>
          </div>
        </section>

        {error && (
          <div className="admin-notifications-error" role="alert">
            <p>{error}</p>
          </div>
        )}

        {loading && (
          <div className="admin-notifications-message">
            <Icon name="loader-circle" size={25} color="#0B6E99" />
            <strong>
              Loading {isNotificationsTab ? 'notifications' : 'feedback'}...
            </strong>
          </div>
        )}

        {!loading &&
          !error &&
          (isNotificationsTab
            ? visibleNotifications.length === 0
            : visibleFeedback.length === 0) && (
            <div className="admin-notifications-message">
              <Icon name="inbox" size={34} color="#8AA5B5" />

              <strong>
                {isNotificationsTab
                  ? "You're all caught up"
                  : 'No customer feedback yet'}
              </strong>

              <p>
                {isNotificationsTab
                  ? 'Customer order and payment updates will appear here.'
                  : 'Customer submissions will appear here when they send feedback.'}
              </p>
            </div>
          )}

        {!loading &&
          !error &&
          isNotificationsTab &&
          visibleNotifications.length > 0 && (
            <section className="admin-notifications-list">
              {visibleNotifications.map((item) => (
                <OrderNotificationCard
                  key={item.notificationId}
                  item={item}
                  updating={
                    markingAllRead ||
                    updatingId === `notification-${item.notificationId}`
                  }
                  onMarkRead={handleMarkRead}
                />
              ))}
            </section>
          )}

        {!loading &&
          !error &&
          !isNotificationsTab &&
          visibleFeedback.length > 0 && (
            <section className="admin-notifications-list">
              {visibleFeedback.map((item) => (
                <FeedbackCard
                  key={item.feedbackId}
                  item={item}
                  updating={updatingId === `feedback-${item.feedbackId}`}
                  onMarkReviewed={handleMarkReviewed}
                />
              ))}
            </section>
          )}
      </section>
    </div>
  )
}
