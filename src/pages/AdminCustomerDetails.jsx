import { useNavigate, useParams } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import { formatCustomerAmount, useAdminCustomers } from '../context/AdminCustomersContext.jsx'

function CustomerHistoryCard({ order }) {
  const statusClass = order.status.toLowerCase()
  return (
    <article className="admin-customer-history-card">
      <span className="admin-customer-history-icon"><Icon name="package" size={15} color="#0B6E99" /></span>
      <span className="admin-customer-history-main">
        <strong>Order #{order.number}</strong>
        <span>{order.date} · {order.itemCount} items</span>
      </span>
      <span className="admin-customer-history-side">
        <strong>{formatCustomerAmount(order.amount)}</strong>
        <span className={`admin-customer-order-status ${statusClass}`}>{order.status}</span>
      </span>
    </article>
  )
}

export default function AdminCustomerDetails() {
  const navigate = useNavigate()
  const { customerId } = useParams()
  const { customers } = useAdminCustomers()
  const customer = customers.find((entry) => entry.id === customerId)

  if (!customer) {
    return (
      <div className="screen with-nav admin-screen admin-customer-detail-screen">
        <div className="admin-customer-empty-state">
          <h1>Customer not found</h1>
          <button className="admin-outline-btn" onClick={() => navigate('/admin/customers')}>Back to Customers</button>
        </div>
      </div>
    )
  }

  const historyPreview = customer.orderHistory.slice(0, 3)

  return (
    <div className="screen with-nav admin-screen admin-customer-detail-screen">
      <header className="admin-page-header">
        <button className="admin-back-btn" onClick={() => navigate('/admin/customers')} aria-label="Back to customers">
          <Icon name="arrow-left" size={19} color="#0B6E99" />
        </button>
        <div><h1>Customer Details</h1></div>
      </header>

      <section className="admin-customer-profile-card">
        <span className="admin-customer-profile-avatar"><Icon name="user" size={25} color="#0B6E99" /></span>
        <h2>{customer.name}</h2>
        <span className="admin-customer-profile-status">{customer.status}</span>
        <div className="admin-customer-contact">
          <span><Icon name="phone" size={14} /> {customer.phone}</span>
          <span><Icon name="mail" size={14} /> {customer.email}</span>
        </div>
        <div className="admin-customer-stat-grid">
          <div className="admin-customer-stat">
            <span className="admin-customer-stat-icon"><Icon name="package" size={14} color="#0B6E99" /></span>
            <span className="admin-customer-stat-value">
              <strong>{customer.totalOrders} Orders</strong>
              <small>Total Orders</small>
            </span>
          </div>
          <div className="admin-customer-stat">
            <span className="admin-customer-stat-icon"><Icon name="wallet" size={14} color="#0B6E99" /></span>
            <span className="admin-customer-stat-value">
              <strong>{customer.totalSpent == null ? '—' : formatCustomerAmount(customer.totalSpent)}</strong>
              <small>Total Spent</small>
            </span>
          </div>
        </div>
      </section>

      <section className="admin-customer-history-section">
        <div className="admin-customer-section-heading"><h2>Order History</h2></div>
        {historyPreview.length > 0
          ? historyPreview.map((order) => <CustomerHistoryCard key={order.number} order={order} />)
          : <p className="admin-customer-no-history">No order history available.</p>}
        <button
          type="button"
          className="admin-view-all-orders"
          onClick={() => navigate(`/admin/customers/${customer.id}/orders`)}
        >
          <span>View All Orders</span>
          <Icon name="chevron-right" size={15} color="#0B6E99" />
        </button>
      </section>

      <section className="admin-customer-information-card">
        <h2>Customer Information</h2>
        <div><span className="admin-customer-info-icon"><Icon name="calendar" size={14} color="#0B6E99" /></span><span><small>Member Since</small><strong>{customer.memberSince || '—'}</strong></span></div>
        <div><span className="admin-customer-info-icon"><Icon name="user" size={14} color="#0B6E99" /></span><span><small>Customer Type</small><strong>{customer.customerType || '—'}</strong></span></div>
      </section>
    </div>
  )
}
