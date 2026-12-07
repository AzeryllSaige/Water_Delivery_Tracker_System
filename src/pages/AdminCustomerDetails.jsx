
import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import {
  formatCustomerAmount,
  useAdminCustomers,
} from '../context/AdminCustomersContext.jsx'
import { getAdminCustomerOrders } from '../services/api.js'

function formatOrderDate(value) {
  if (!value) return 'Date unavailable'

  const date = new Date(value)

  return Number.isNaN(date.getTime())
    ? 'Date unavailable'
    : date.toLocaleDateString('en-PH', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
}

function CustomerHistoryCard({ order }) {
  const status = order.status || 'Unknown'
  const statusClass = status.toLowerCase().replace(/\s+/g, '-')
  const orderNumber = order.number ?? order.orderId
  const orderDate = order.date ?? order.orderDate
  const gallons = order.gallons ?? order.itemCount ?? 0
  const amount = order.amount ?? order.totalAmount ?? 0

  return (
    <article className="admin-customer-history-card">
      <span className="admin-customer-history-icon">
        <Icon name="package" size={15} color="#0B6E99" />
      </span>

      <span className="admin-customer-history-main">
        <strong>Order #{orderNumber}</strong>
        <span>
          {formatOrderDate(orderDate)} · {gallons} gallons
        </span>
      </span>

      <span className="admin-customer-history-side">
        <strong>{formatCustomerAmount(amount)}</strong>
        <span className={`admin-customer-order-status ${statusClass}`}>
          {status}
        </span>
      </span>
    </article>
  )
}

export default function AdminCustomerDetails() {
  const navigate = useNavigate()
  const { customerId } = useParams()

  const { customers, loading, error } = useAdminCustomers()

  const [orders, setOrders] = useState([])
  const [ordersLoading, setOrdersLoading] = useState(true)
  const [ordersError, setOrdersError] = useState('')

  const customer = customers.find(
    (entry) => String(entry.id) === String(customerId)
  )

  const fetchOrders = useCallback(async () => {
    if (!customerId) return

    try {
      setOrdersLoading(true)
      setOrdersError('')

      const response = await getAdminCustomerOrders(customerId)

      const orderList = Array.isArray(response)
        ? response
        : response?.orders || response?.data || []

      setOrders(orderList)
    } catch (err) {
      console.error('Failed to load customer orders:', err)
      setOrdersError(err.message || 'Failed to load customer orders.')
      setOrders([])
    } finally {
      setOrdersLoading(false)
    }
  }, [customerId])

  useEffect(() => {
    fetchOrders()
  }, [fetchOrders])

  if (loading) {
    return (
      <div className="screen with-nav admin-screen admin-customer-detail-screen">
        <div className="admin-customer-empty-state">
          <p>Loading customer details...</p>
        </div>
      </div>
    )
  }

  if (error || !customer) {
    return (
      <div className="screen with-nav admin-screen admin-customer-detail-screen">
        <div className="admin-customer-empty-state">
          <h1>Customer not found</h1>
          {error && <p>{error}</p>}
          <button
            className="admin-outline-btn"
            onClick={() => navigate('/admin/customers')}
          >
            Back to Customers
          </button>
        </div>
      </div>
    )
  }

  // Count every order, including cancelled orders.
  const totalOrders = orders.length

  // Total spent counts completed transactions only.
  // Cancelled, pending, and processing orders are excluded.
  const totalSpent = orders.reduce((total, order) => {
    const status = String(order.status || '').toLowerCase()

    if (status !== 'delivered' && status !== 'picked up') {
      return total
    }

    return total + Number(order.totalAmount ?? order.amount ?? 0)
  }, 0)

  const historyPreview = orders.slice(0, 3)

  return (
    <div className="screen with-nav admin-screen admin-customer-detail-screen">
      <header className="admin-page-header">
        <button
          className="admin-back-btn"
          onClick={() => navigate('/admin/customers')}
          aria-label="Back to customers"
        >
          <Icon name="arrow-left" size={19} color="#0B6E99" />
        </button>

        <div>
          <h1>Customer Details</h1>
        </div>
      </header>

      <section className="admin-customer-profile-card">
        <span className="admin-customer-profile-avatar">
          <Icon name="user" size={25} color="#0B6E99" />
        </span>

        <h2>{customer.name}</h2>

        <span className="admin-customer-profile-status">
          {customer.status}
        </span>

        <div className="admin-customer-contact">
          <span>
            <Icon name="phone" size={14} /> {customer.phone}
          </span>
          <span>
            <Icon name="mail" size={14} /> {customer.email}
          </span>
        </div>

        <div className="admin-customer-stat-grid">
          <div className="admin-customer-stat">
            <span className="admin-customer-stat-icon">
              <Icon name="package" size={14} color="#0B6E99" />
            </span>

            <span className="admin-customer-stat-value">
              <strong>
                {ordersLoading ? '...' : `${totalOrders} Orders`}
              </strong>
              <small>Total Orders</small>
            </span>
          </div>

          <div className="admin-customer-stat">
            <span className="admin-customer-stat-icon">
              <Icon name="wallet" size={14} color="#0B6E99" />
            </span>

            <span className="admin-customer-stat-value">
              <strong>
                {ordersLoading ? '...' : formatCustomerAmount(totalSpent)}
              </strong>
              <small>Total Spent</small>
            </span>
          </div>
        </div>

        {ordersError && (
          <p className="admin-customer-no-history">
            Unable to load customer order statistics.
            <button type="button" onClick={fetchOrders}>
              Try Again
            </button>
          </p>
        )}
      </section>

      <section className="admin-customer-history-section">
        <div className="admin-customer-section-heading">
          <h2>Order History</h2>
        </div>

        {ordersLoading ? (
          <p className="admin-customer-no-history">
            Loading order history...
          </p>
        ) : ordersError ? (
          <p className="admin-customer-no-history">
            Unable to load order history.
          </p>
        ) : historyPreview.length > 0 ? (
          historyPreview.map((order, index) => (
            <CustomerHistoryCard
              key={order.orderId ?? order.number ?? index}
              order={order}
            />
          ))
        ) : (
          <p className="admin-customer-no-history">
            No order history available.
          </p>
        )}

        <button
          type="button"
          className="admin-view-all-orders"
          onClick={() =>
            navigate(`/admin/customers/${customer.id}/orders`)
          }
        >
          <span>View All Orders</span>
          <Icon name="chevron-right" size={15} color="#0B6E99" />
        </button>
      </section>

      <section className="admin-customer-information-card">
        <h2>Customer Information</h2>

        <div>
          <span className="admin-customer-info-icon">
            <Icon name="calendar" size={14} color="#0B6E99" />
          </span>
          <span>
            <small>Member Since</small>
            <strong>{customer.memberSince || '—'}</strong>
          </span>
        </div>

        <div>
          <span className="admin-customer-info-icon">
            <Icon name="user" size={14} color="#0B6E99" />
          </span>
          <span>
            <small>Customer Type</small>
            <strong>{customer.customerType || '—'}</strong>
          </span>
        </div>
      </section>
    </div>
  )
}
