
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import AdminOrderStatusBadge from '../components/AdminOrderStatusBadge.jsx'
import {
  formatAdminAmount,
  useAdminOrders,
} from '../context/AdminOrdersContext.jsx'
import {
  getAdminFeedback,
  getNotifications,
} from '../services/api.js'

export default function AdminDashboard() {
  const navigate = useNavigate()
  const { orders, loading, error, refreshOrders } = useAdminOrders()

  const [newFeedbackCount, setNewFeedbackCount] = useState(0)
  const [unreadNotificationCount, setUnreadNotificationCount] = useState(0)

  useEffect(() => {
    let active = true

    async function loadNotificationCounts() {
      const [feedbackResult, notificationResult] = await Promise.allSettled([
        getAdminFeedback(),
        getNotifications(),
      ])

      if (!active) return

      if (feedbackResult.status === 'fulfilled') {
        const feedback = feedbackResult.value

        setNewFeedbackCount(
          Array.isArray(feedback)
            ? feedback.filter(
                (item) => item.status?.toLowerCase() === 'new'
              ).length
            : 0
        )
      } else {
        console.error(
          'Unable to load feedback notifications:',
          feedbackResult.reason
        )
      }

      if (notificationResult.status === 'fulfilled') {
        const notifications = notificationResult.value

        setUnreadNotificationCount(
          Array.isArray(notifications)
            ? notifications.filter((item) => !item.isRead).length
            : 0
        )
      } else {
        console.error(
          'Unable to load order/payment notifications:',
          notificationResult.reason
        )
      }
    }

    loadNotificationCounts()

    const interval = window.setInterval(
      loadNotificationCounts,
      30000
    )

    return () => {
      active = false
      window.clearInterval(interval)
    }
  }, [])

  // ===============================
  // NOTIFICATION COUNTS
  // ===============================

  const totalNotificationCount =
    newFeedbackCount + unreadNotificationCount

  // ===============================
  // DASHBOARD STATISTICS
  // ===============================

  const totalOrders = orders.length

  const totalCustomers = new Set(
    orders
      .map((order) => order.customerId)
      .filter((id) => id !== null && id !== undefined)
  ).size

  const pendingOrders = orders.filter(
    (order) => order.status === 'Pending'
  ).length

  const preparingOrders = orders.filter(
    (order) => order.status === 'Preparing'
  ).length

  const onDelivery = orders.filter(
    (order) => order.status === 'Out for Delivery'
  ).length

  const readyForPickup = orders.filter(
    (order) => order.status === 'Ready for Pickup'
  ).length

  const pickedUpOrders = orders.filter(
    (order) => order.status === 'Picked Up'
  ).length

  const deliveredOrders = orders.filter(
    (order) => order.status === 'Delivered'
  ).length

  const completedOrders = deliveredOrders + pickedUpOrders

  const totalSales = orders
    .filter(
      (order) =>
        order.status === 'Delivered' ||
        order.status === 'Picked Up'
    )
    .reduce(
      (total, order) => total + Number(order.totalAmount || 0),
      0
    )

  const metrics = [
    {
      title: 'Total Orders',
      value: totalOrders,
      icon: 'package',
    },
    {
      title: 'Active Customers',
      value: totalCustomers,
      icon: 'user',
    },
    {
      title: 'Pending Orders',
      value: pendingOrders,
      icon: 'clock',
    },
    {
      title: 'Preparing',
      value: preparingOrders,
      icon: 'clock',
    },
    {
      title: 'On Delivery',
      value: onDelivery,
      icon: 'truck',
    },
    {
      title: 'Ready for Pickup',
      value: readyForPickup,
      icon: 'check',
    },
    {
      title: 'Picked Up',
      value: pickedUpOrders,
      icon: 'package',
    },
    {
      title: 'Completed',
      value: completedOrders,
      icon: 'check',
    },
    {
      title: 'Total Sales',
      value: formatAdminAmount(totalSales),
      icon: 'credit-card',
    },
  ]

  return (
    <div className="screen with-nav admin-screen admin-dashboard-screen">

      {/* HEADER */}
      <header className="admin-brand-header">
        <div className="admin-brand-header-top">
          <div className="admin-brand">
            <div className="admin-drop-badge">
              <Icon name="droplet" size={19} color="#FFFFFF" />
            </div>

            <div>
              <h1>AquaTrack</h1>
              <p>Admin Dashboard</p>
            </div>
          </div>

          <div className="admin-header-actions">
            <button
              type="button"
              className="admin-notification-button"
              aria-label={
                totalNotificationCount > 0
                  ? `${totalNotificationCount} unread notifications and new feedback`
                  : 'Notifications'
              }
              onClick={() => navigate('/admin/notifications')}
            >
              <Icon name="bell" size={20} />

              {totalNotificationCount > 0 && (
                <span className="admin-notification-count">
                  {totalNotificationCount > 99
                    ? '99+'
                    : totalNotificationCount}
                </span>
              )}
            </button>
          </div>
        </div>

        <section className="admin-greeting">
          <h2>Good morning, Admin!</h2>
          <p>Here's what's happening with your deliveries today.</p>
        </section>
      </header>

      {/* DASHBOARD STATISTICS */}
      <section
        className="admin-kpi-grid"
        aria-label="Order summary"
      >
        {metrics.map((metric) => (
          <article
            className="admin-kpi-card"
            key={metric.title}
          >
            <span className="admin-kpi-icon">
              <Icon
                name={metric.icon}
                size={16}
                color="#0B6E99"
              />
            </span>

            <h3>{metric.title}</h3>

            <strong>
              {loading ? '...' : metric.value}
            </strong>

            <p>Based on real orders</p>
          </article>
        ))}
      </section>

      {/* RECENT ORDERS */}
      <section className="admin-recent-section">
        <div className="admin-section-heading">
          <h2>Recent Orders</h2>

          <button
            type="button"
            onClick={() => navigate('/admin/orders')}
          >
            View All
          </button>
        </div>

        {loading && (
          <div className="admin-recent-list">
            <p style={{ padding: '20px', textAlign: 'center' }}>
              Loading orders...
            </p>
          </div>
        )}

        {!loading && error && (
          <div className="admin-recent-list">
            <p
              style={{
                padding: '20px',
                textAlign: 'center',
                color: '#D93025',
              }}
            >
              {error}
            </p>

            <button
              type="button"
              onClick={refreshOrders}
              style={{
                margin: '0 auto 20px',
                display: 'block',
              }}
            >
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && orders.length === 0 && (
          <div className="admin-recent-list">
            <p style={{ padding: '20px', textAlign: 'center' }}>
              No orders found yet.
            </p>
          </div>
        )}

        {!loading && !error && orders.length > 0 && (
          <div className="admin-recent-list">
            {orders.slice(0, 5).map((order) => (
              <button
                type="button"
                className="admin-recent-order"
                key={order.id}
                onClick={() =>
                  navigate(`/admin/orders/${order.id}`)
                }
              >
                <span className="admin-list-icon">
                  <Icon
                    name="package"
                    size={16}
                    color="#0B6E99"
                  />
                </span>

                <span className="admin-recent-copy">
                  <strong>#{order.id}</strong>
                  <span>{order.customerName}</span>
                  <span>{order.timeLabel}</span>

                  <span>
                    {order.gallons}{' '}
                    {order.gallons === 1 ? 'gallon' : 'gallons'}
                    {' · '}
                    {order.orderType || 'Order'}
                  </span>
                </span>

                <span className="admin-recent-meta">
                  <AdminOrderStatusBadge status={order.status} />

                  <span>
                    {formatAdminAmount(order.totalAmount)}
                    <Icon name="chevron-right" size={13} />
                  </span>
                </span>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
