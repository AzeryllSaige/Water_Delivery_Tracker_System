import { useNavigate } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import AdminOrderStatusBadge from '../components/AdminOrderStatusBadge.jsx'
import { formatAdminAmount, useAdminOrders } from '../context/AdminOrdersContext.jsx'

const metrics = [
  { title: 'Total Orders', value: '24', change: '12%', icon: 'package' },
  { title: 'Active Customers', value: '18', change: '8%', icon: 'user' },
  { title: 'On Delivery', value: '6', change: '5%', icon: 'truck' },
  { title: 'Completed', value: '16', change: '10%', icon: 'check' },
]

export default function AdminDashboard() {
  const navigate = useNavigate()
  const { orders, refreshOrders } = useAdminOrders()

  return (
    <div className="screen with-nav admin-screen admin-dashboard-screen">
      <header className="admin-brand-header">
        <div className="admin-brand">
          <div className="admin-drop-badge"><Icon name="droplet" size={19} color="#FFFFFF" /></div>
          <div>
            <h1>AquaTrack</h1>
            <p>Admin Dashboard</p>
          </div>
        </div>
        <button className="admin-refresh-btn" onClick={refreshOrders} aria-label="Refresh orders" title="Refresh orders">
          <Icon name="refresh" size={19} color="#0B6E99" />
        </button>
      </header>

      <section className="admin-greeting">
        <h2>Good morning, Admin!</h2>
        <p>Here's what's happening with your deliveries today.</p>
      </section>

      <section className="admin-kpi-grid" aria-label="Today's order summary">
        {metrics.map((metric) => (
          <article className="admin-kpi-card" key={metric.title}>
            <span className="admin-kpi-icon"><Icon name={metric.icon} size={16} color="#0B6E99" /></span>
            <h3>{metric.title}</h3>
            <strong>{metric.value}</strong>
            <p><span>↑ {metric.change}</span> vs. yesterday</p>
          </article>
        ))}
      </section>

      <section className="admin-recent-section">
        <div className="admin-section-heading">
          <h2>Recent Orders</h2>
          <button type="button" onClick={() => navigate('/admin/orders')}>View All</button>
        </div>
        <div className="admin-recent-list">
          {orders.slice(0, 5).map((order) => (
            <button
              type="button"
              className="admin-recent-order"
              key={order.id}
              onClick={() => navigate(`/admin/orders/${order.id}`)}
            >
              <span className="admin-list-icon"><Icon name="package" size={16} color="#0B6E99" /></span>
              <span className="admin-recent-copy">
                <strong>#{order.id}</strong>
                <span>{order.customerName}</span>
                <span>{order.timeLabel}</span>
                <span>{order.itemCount} {order.itemCount === 1 ? 'item' : 'items'} · {order.distanceKm.toFixed(1)} km</span>
              </span>
              <span className="admin-recent-meta">
                <AdminOrderStatusBadge status={order.status} />
                <span>{formatAdminAmount(order.totalAmount)} <Icon name="chevron-right" size={13} /></span>
              </span>
            </button>
          ))}
        </div>
      </section>
    </div>
  )
}
