
import { useNavigate } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import AdminOrderStatusBadge from '../components/AdminOrderStatusBadge.jsx'
import { formatAdminAmount, useAdminOrders } from '../context/AdminOrdersContext.jsx'

export default function AdminDashboard() {
  const navigate = useNavigate()
  const { orders, loading, error, refreshOrders } = useAdminOrders()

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

  // Delivered + Picked Up = Completed
  const completedOrders = deliveredOrders + pickedUpOrders

  // Total sales from completed orders only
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
        <div className="admin-brand">
          <div className="admin-drop-badge">
            <Icon name="droplet" size={19} color="#FFFFFF" />
          </div>

          <div>
            <h1>AquaTrack</h1>
            <p>Admin Dashboard</p>
          </div>
        </div>

        <button
          className="admin-refresh-btn"
          onClick={refreshOrders}
          aria-label="Refresh orders"
          title="Refresh orders"
        >
          <Icon name="refresh" size={19} color="#0B6E99" />
        </button>
      </header>

      {/* GREETING */}
      <section className="admin-greeting">
        <h2>Good morning, Admin!</h2>
        <p>Here's what's happening with your deliveries today.</p>
      </section>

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

        {/* LOADING */}
        {loading && (
          <div className="admin-recent-list">
            <p style={{ padding: '20px', textAlign: 'center' }}>
              Loading orders...
            </p>
          </div>
        )}

        {/* API ERROR */}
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

        {/* NO ORDERS */}
        {!loading && !error && orders.length === 0 && (
          <div className="admin-recent-list">
            <p style={{ padding: '20px', textAlign: 'center' }}>
              No orders found yet.
            </p>
          </div>
        )}

        {/* REAL ORDERS */}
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
                    {order.gallons === 1
                      ? 'gallon'
                      : 'gallons'}
                    {' · '}
                    {order.orderType || 'Order'}
                  </span>
                </span>

                <span className="admin-recent-meta">
                  <AdminOrderStatusBadge
                    status={order.status}
                  />

                  <span>
                    {formatAdminAmount(order.totalAmount)}
                    <Icon
                      name="chevron-right"
                      size={13}
                    />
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
