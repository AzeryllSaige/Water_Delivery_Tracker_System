  
import './OrderHistory.css'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import * as api from '../services/api.js'
import Icon from '../components/Icon.jsx'

const filters = [
  'All',
  'Delivered',
  'Picked Up',
  'Cancelled',
]

function normalizeStatus(status) {
  return String(status || 'Pending').toLowerCase().trim()
}

function isHistoryOrder(order) {
  const status = normalizeStatus(
    order.status ?? order.Status
  )

  return [
    'delivered',
    'completed',
    'picked up',
    'cancelled',
    'canceled',
  ].includes(status)
}

function formatDate(date) {
  if (!date) return 'Date unavailable'

  const parsedDate = new Date(date)

  if (Number.isNaN(parsedDate.getTime())) {
    return 'Date unavailable'
  }

  return parsedDate.toLocaleDateString('en-PH', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function formatAmount(amount) {
  return Number(amount || 0).toLocaleString('en-PH', {
    style: 'currency',
    currency: 'PHP',
  })
}

function getStatusClass(status) {
  return normalizeStatus(status).replace(/\s+/g, '-')
}

function getOrderDate(order) {
  return (
    order.orderDate ??
    order.OrderDate ??
    order.createdAt ??
    order.CreatedAt ??
    order.date ??
    null
  )
}

export default function OrderHistory() {
  const navigate = useNavigate()

  const [orders, setOrders] = useState([])
  const [activeFilter, setActiveFilter] = useState('All')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    loadOrders()
  }, [])

  async function loadOrders() {
    try {
      setLoading(true)
      setError('')

      const response = await api.getMyOrders()

      const orderList = Array.isArray(response)
        ? response
        : response?.data?.$values ||
          response?.data ||
          response?.orders?.$values ||
          response?.orders ||
          response?.$values ||
          []

      // Show completed and cancelled orders only
      const historyOrders = orderList.filter(isHistoryOrder)

      // Sort newest first
      const sortedOrders = [...historyOrders].sort((a, b) => {
        const dateA = new Date(getOrderDate(a)).getTime()
        const dateB = new Date(getOrderDate(b)).getTime()

        const validA = !Number.isNaN(dateA)
        const validB = !Number.isNaN(dateB)

        if (!validA && !validB) return 0
        if (!validA) return 1
        if (!validB) return -1

        return dateB - dateA
      })

      setOrders(sortedOrders)
    } catch (err) {
      console.error('Failed to load order history:', err)
      setError('Unable to load your order history. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const filteredOrders = orders.filter((order) => {
    if (activeFilter === 'All') return true

    const status = normalizeStatus(
      order.status ?? order.Status
    )

    if (activeFilter === 'Cancelled') {
      return status === 'cancelled' || status === 'canceled'
    }

    return status === activeFilter.toLowerCase()
  })

  function openOrderDetails(orderId) {
    navigate(`/orders/${orderId}`)
  }

  function goToProfile() {
    navigate('/profile', { replace: true })
  }

  return (
    <div className="screen with-nav order-history-screen">

      {/* HEADER */}
      <div className="order-history-header">
        <button
          type="button"
          className="history-back-btn"
          aria-label="Back to profile"
          onClick={goToProfile}
        >
          <Icon name="arrow-left" size={20} />
        </button>

        <div>
          <h1>Order History</h1>
          <p>View your completed and cancelled orders</p>
        </div>
      </div>

      {/* ORDER COUNT */}
      <div className="history-summary">
        <div>
          <span className="history-summary-label">
            Total History Orders
          </span>

          <h2>{orders.length}</h2>
        </div>

        <div className="history-summary-icon">
          <Icon name="clipboard-list" />
        </div>
      </div>

      {/* FILTERS */}
      <div className="history-filters">
        {filters.map((filter) => (
          <button
            key={filter}
            className={`history-filter ${
              activeFilter === filter ? 'active' : ''
            }`}
            onClick={() => setActiveFilter(filter)}
          >
            {filter}
          </button>
        ))}
      </div>

      {/* ORDERS */}
      <div className="history-orders">

        {loading && (
          <div className="history-empty">
            <p>Loading your orders...</p>
          </div>
        )}

        {!loading && error && (
          <div className="history-empty">
            <p>{error}</p>

            <button onClick={loadOrders}>
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && filteredOrders.length === 0 && (
          <div className="history-empty">
            <div className="history-empty-icon">
              <Icon name="clipboard-list" />
            </div>

            <h3>No Orders Found</h3>

            <p>
              {activeFilter === 'All'
                ? "Your completed and cancelled orders will appear here."
                : `You don't have any ${activeFilter} orders.`}
            </p>
          </div>
        )}

        {!loading && !error && filteredOrders.map((order) => {
          const orderId =
            order.id ?? order.orderId ?? order.OrderId

          const gallons =
            order.gallons ??
            order.Gallons ??
            order.quantity ??
            order.totalVolume ??
            0

          const amount =
            order.totalAmount ??
            order.TotalAmount ??
            order.total ??
            0

          const orderType =
            order.orderType ??
            order.OrderType ??
            order.type ??
            'Delivery'

          const status =
            order.status ??
            order.Status ??
            'Pending'

          const orderDate = getOrderDate(order)

          return (
            <div
              className="history-order-card clickable"
              key={orderId}
              onClick={() => openOrderDetails(orderId)}
              role="button"
              tabIndex={0}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  openOrderDetails(orderId)
                }
              }}
            >
              {/* CARD HEADER */}
              <div className="history-card-header">
                <div>
                  <span className="history-order-label">
                    Order ID
                  </span>

                  <h3>#{orderId}</h3>
                </div>

                <span
                  className={`history-status ${getStatusClass(status)}`}
                >
                  {status}
                </span>
              </div>

              {/* ORDER INFORMATION */}
              <div className="history-card-details">

                <div className="history-detail">
                  <Icon name="calendar" />

                  <div>
                    <span>Order Date</span>
                    <strong>{formatDate(orderDate)}</strong>
                  </div>
                </div>

                <div className="history-detail">
                  <Icon name="package" />

                  <div>
                    <span>Order Type</span>
                    <strong>{orderType}</strong>
                  </div>
                </div>

                <div className="history-detail">
                  <Icon name="droplet" />

                  <div>
                    <span>Quantity</span>
                    <strong>{gallons} Gallons</strong>
                  </div>
                </div>

              </div>

              {/* TOTAL */}
              <div className="history-card-footer">
                <div>
                  <span>Total Amount</span>
                  <h3>{formatAmount(amount)}</h3>
                </div>

                <div className="history-card-view">
                  <span>View Details</span>
                  <Icon name="chevron-right" />
                </div>
              </div>

            </div>
          )
        })}

      </div>

    </div>
  )
}
