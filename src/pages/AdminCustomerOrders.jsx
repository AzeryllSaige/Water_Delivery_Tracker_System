
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import {
  formatCustomerAmount,
  useAdminCustomers,
} from '../context/AdminCustomersContext.jsx'
import { useAdminOrders } from '../context/AdminOrdersContext.jsx'
import { getAdminCustomerOrders } from '../services/api.js'
import './AdminCustomerOrders.css'

const filters = [
  'All',
  'Pending',
  'Preparing',
  'Ready for Pickup',
  'Out for Delivery',
  'Delivered',
  'Picked Up',
  'Cancelled',
]

function HistoryStatus({ status }) {
  const safeStatus = String(status || 'Pending')

  return (
    <span className={`admin-customer-order-status ${safeStatus.toLowerCase().replace(/\s+/g, '-')}`}>
      {safeStatus}
    </span>
  )
}

function formatOrderDate(value) {
  if (!value) return 'Date unavailable'

  const date = new Date(value)

  return Number.isNaN(date.getTime())
    ? 'Date unavailable'
    : date.toLocaleString('en-PH', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      })
}

function DetailRow({ label, value }) {
  return (
    <div className="aco-detail-row">
      <span>{label}</span>
      <strong>{value || 'Not available'}</strong>
    </div>
  )
}

function OrderDetailsModal({
  order,
  onClose,
  onUpdatePaymentStatus,
}) {
  const [paymentLoading, setPaymentLoading] = useState(false)
  const [paymentError, setPaymentError] = useState('')
  const [paymentSuccess, setPaymentSuccess] = useState('')

  if (!order) return null

  const orderNumber = order.number ?? order.orderId
  const orderDate = order.date ?? order.orderDate
  const amount = order.amount ?? order.totalAmount

  const isDelivery =
    String(order.orderType || '').toLowerCase() === 'delivery'

  const paymentMethod =
    String(order.paymentMethod || '').toLowerCase()

  const isGCash = paymentMethod === 'gcash'

  const rawPaymentStatus =
    String(order.paymentStatus || 'Pending')

  const orderStatus =
    String(order.status || '').toLowerCase()

  const isOrderCompleted = [
    'picked up',
    'delivered',
  ].includes(orderStatus)

  const paymentStatus =
    paymentMethod === 'cash'
      ? isOrderCompleted
        ? 'Paid'
        : 'Not Paid'
      : rawPaymentStatus.toLowerCase() === 'verified'
        ? 'Paid'
        : rawPaymentStatus

  const canUpdatePayment =
    isGCash &&
    !['verified', 'rejected'].includes(
      rawPaymentStatus.toLowerCase()
    )

  const handlePaymentUpdate = async (status) => {
    try {
      setPaymentLoading(true)
      setPaymentError('')
      setPaymentSuccess('')

      await onUpdatePaymentStatus(order, status)

      setPaymentSuccess(
        `GCash payment successfully ${status.toLowerCase()}.`
      )
    } catch (error) {
      setPaymentError(
        error.message || 'Failed to update payment status. Please try again.'
      )
    } finally {
      setPaymentLoading(false)
    }
  }

  return (
    <div
      className="aco-modal-overlay"
      onClick={onClose}
      role="presentation"
    >
      <section
        className="aco-order-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="aco-modal-title"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="aco-modal-header">
          <div>
            <span className="aco-modal-eyebrow">CUSTOMER TRANSACTION</span>
            <h2 id="aco-modal-title">Order Details</h2>
            <p>Order #{orderNumber}</p>
          </div>
        </header>

        <div className="aco-modal-content">
          <div className="aco-order-status-panel">
            <span>Order Status</span>
            <HistoryStatus status={order.status} />
          </div>

          <div className="aco-detail-section">
            <h3>Order Information</h3>

            <DetailRow
              label="Order Number"
              value={`#${orderNumber}`}
            />

            <DetailRow
              label="Order Date"
              value={formatOrderDate(orderDate)}
            />

            <DetailRow
              label="Order Type"
              value={order.orderType}
            />

            <DetailRow
              label="Quantity"
              value={`${order.gallons ?? order.itemCount ?? 0} gallons`}
            />

            <DetailRow
              label="Total Amount"
              value={formatCustomerAmount(amount)}
            />
          </div>

          <div className="aco-detail-section">
            <h3>Payment Information</h3>

            <DetailRow
              label="Payment Method"
              value={order.paymentMethod}
            />

            <DetailRow
              label="Payment Status"
              value={paymentStatus}
            />

            {isGCash && (
              <>
                <DetailRow
                  label="GCash Reference Number"
                  value={order.gcashReferenceNumber}
                />

                {canUpdatePayment && (
                  <div className="aco-payment-actions">
                    <p>Update GCash Payment</p>

                    <button
                      type="button"
                      className="aco-payment-button aco-payment-verify"
                      disabled={paymentLoading}
                      onClick={() => handlePaymentUpdate('Verified')}
                    >
                      {paymentLoading ? 'Updating...' : 'Verify Payment'}
                    </button>

                    <button
                      type="button"
                      className="aco-payment-button aco-payment-reject"
                      disabled={paymentLoading}
                      onClick={() => handlePaymentUpdate('Rejected')}
                    >
                      {paymentLoading ? 'Updating...' : 'Reject Payment'}
                    </button>
                  </div>
                )}

                {paymentError && (
                  <p className="aco-payment-feedback aco-payment-error">
                    {paymentError}
                  </p>
                )}

                {paymentSuccess && (
                  <p className="aco-payment-feedback aco-payment-success">
                    {paymentSuccess}
                  </p>
                )}
              </>
            )}
          </div>

          {isDelivery && (
            <div className="aco-detail-section">
              <h3>Delivery Information</h3>

              <DetailRow
                label="Delivery Address"
                value={order.address}
              />

              <DetailRow
                label="Assigned Rider"
                value={order.riderName}
              />

              <DetailRow
                label="Rider Contact"
                value={order.riderPhone}
              />
            </div>
          )}

          {!isDelivery && (
            <div className="aco-detail-section">
              <h3>Pickup Information</h3>

              <DetailRow
                label="Order Type"
                value="Customer Pickup"
              />
            </div>
          )}
        </div>

        <footer className="aco-modal-footer">
          <button
            type="button"
            className="aco-modal-done"
            onClick={onClose}
          >
            Close
          </button>
        </footer>
      </section>
    </div>
  )
}

export default function AdminCustomerOrders() {
  const navigate = useNavigate()
  const { customerId } = useParams()

  const {
    customers,
    loading: customersLoading,
  } = useAdminCustomers()

  const { updatePaymentStatus } = useAdminOrders()

  const [orders, setOrders] = useState([])
  const [ordersLoading, setOrdersLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedOrder, setSelectedOrder] = useState(null)

  const customer = customers.find(
    (entry) => String(entry.id) === String(customerId)
  )

  const [searchParams, setSearchParams] = useSearchParams()

  const requestedFilter = searchParams.get('status')

  const activeFilter = filters.includes(requestedFilter)
    ? requestedFilter
    : 'All'

  const search = searchParams.get('q') || ''

  const fetchOrders = useCallback(async () => {
    if (!customerId) return []

    try {
      setError('')

      const response = await getAdminCustomerOrders(customerId)

      const orderList = Array.isArray(response)
        ? response
        : response?.orders || response?.data || []

      setOrders(orderList)

      return orderList
    } catch (err) {
      console.error('Failed to load customer orders:', err)

      setError(
        err.message || 'Failed to load customer order history.'
      )

      setOrders([])

      throw err
    }
  }, [customerId])

  useEffect(() => {
    let isMounted = true

    const loadOrders = async () => {
      try {
        setOrdersLoading(true)
        await fetchOrders()
      } catch {
        // The error message is displayed by the page.
      } finally {
        if (isMounted) {
          setOrdersLoading(false)
        }
      }
    }

    loadOrders()

    return () => {
      isMounted = false
    }
  }, [fetchOrders])

  const handleUpdatePaymentStatus = useCallback(
    async (order, paymentStatus) => {
      const orderId = order.orderId ?? order.id

      await updatePaymentStatus(orderId, paymentStatus)

      const updatedOrders = await fetchOrders()

      const updatedOrder = updatedOrders.find(
        (item) =>
          String(item.orderId ?? item.id) === String(orderId)
      )

      if (updatedOrder) {
        setSelectedOrder(updatedOrder)
      }
    },
    [updatePaymentStatus, fetchOrders]
  )

  const filteredOrders = useMemo(() => {
    const query = search.trim().toLowerCase()

    return orders.filter((order) => {
      const orderNumber = String(
        order.number ?? order.orderId ?? ''
      )

      const orderDate = formatOrderDate(
        order.date ?? order.orderDate
      )

      const orderStatus = String(
        order.status ?? 'Pending'
      )

      const matchesFilter =
        activeFilter === 'All' ||
        orderStatus.toLowerCase() === activeFilter.toLowerCase()

      const matchesSearch =
        !query ||
        orderNumber.toLowerCase().includes(query) ||
        orderDate.toLowerCase().includes(query) ||
        orderStatus.toLowerCase().includes(query)

      return matchesFilter && matchesSearch
    })
  }, [orders, activeFilter, search])

  const updateSearchParam = (key, value, defaultValue = '') => {
    const nextParams = new URLSearchParams(searchParams)

    if (value && value !== defaultValue) {
      nextParams.set(key, value)
    } else {
      nextParams.delete(key)
    }

    setSearchParams(nextParams, { replace: true })
  }

  if (customersLoading || ordersLoading) {
    return (
      <div className="screen with-nav admin-screen admin-all-orders-screen">
        <div className="admin-customer-empty-state">
          <p>Loading customer order history...</p>
        </div>
      </div>
    )
  }

  if (!customer) {
    return (
      <div className="screen with-nav admin-screen admin-all-orders-screen">
        <div className="admin-customer-empty-state">
          <h1>Customer not found</h1>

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

  const customerDetailsPath = `/admin/customers/${customer.id}`

  return (
    <div className="screen with-nav admin-screen admin-all-orders-screen">
      <header className="admin-page-header">
        <button
          className="admin-back-btn"
          onClick={() => navigate(customerDetailsPath)}
          aria-label="Back to customer details"
        >
          <Icon name="arrow-left" size={19} color="#0B6E99" />
        </button>

        <h1>All Orders</h1>
      </header>

      <section className="admin-all-orders-customer">
        <span className="admin-customer-initials">
          {customer.initials}
        </span>

        <span>
          <strong>{customer.name}</strong>

          <span className="admin-all-orders-active">
            {customer.status}
          </span>

          <small>
            <Icon name="phone" size={11} /> {customer.phone}
          </small>

          <small>
            <Icon name="mail" size={11} /> {customer.email}
          </small>
        </span>
      </section>

      <label className="admin-customer-search admin-all-orders-search">
        <Icon name="search" size={17} color="#64748B" />

        <input
          type="search"
          value={search}
          onChange={(event) => updateSearchParam('q', event.target.value)}
          placeholder="Search by order number, date, or status..."
          aria-label="Search by order number, date, or status"
        />
      </label>

      <div
        className="admin-customer-order-filters"
        role="group"
        aria-label="Filter customer orders"
      >
        {filters.map((filter) => (
          <button
            type="button"
            key={filter}
            className={`admin-filter-pill${activeFilter === filter ? ' active' : ''}`}
            onClick={() => updateSearchParam('status', filter, 'All')}
            aria-pressed={activeFilter === filter}
          >
            {filter}
          </button>
        ))}
      </div>

      {error && (
        <div className="admin-customer-empty">
          <p>{error}</p>

          <button
            type="button"
            className="admin-outline-btn"
            onClick={async () => {
              try {
                setOrdersLoading(true)
                await fetchOrders()
              } catch {
                // Keep the displayed error.
              } finally {
                setOrdersLoading(false)
              }
            }}
          >
            Try Again
          </button>
        </div>
      )}

      {!error && (
        <section
          className="admin-customer-order-list"
          aria-label="Customer order history"
        >
          {filteredOrders.map((order) => (
            <button
              type="button"
              className="admin-customer-all-order-card aco-clickable-order"
              key={order.orderId ?? order.number}
              onClick={() => setSelectedOrder(order)}
            >
              <span className="admin-customer-order-icon">
                <Icon name="package" size={16} color="#0B6E99" />
              </span>

              <span className="admin-customer-all-order-main">
                <strong>
                  Order #{order.number ?? order.orderId}
                </strong>

                <span>
                  {formatOrderDate(order.date ?? order.orderDate)}
                </span>

                <small>
                  {order.gallons ?? order.itemCount ?? 0} gallons
                  {' · '}
                  {order.orderType || 'Order'}
                </small>
              </span>

              <span className="admin-customer-all-order-side">
                <HistoryStatus status={order.status} />

                <strong>
                  {formatCustomerAmount(
                    order.amount ?? order.totalAmount
                  )}
                </strong>
              </span>

              <span className="aco-order-chevron">
                <Icon name="chevron-right" size={18} />
              </span>
            </button>
          ))}

          {filteredOrders.length === 0 && (
            <div className="admin-customer-empty">
              <Icon name="package" size={22} color="#94A3B8" />
              <p>No orders found for this customer.</p>
            </div>
          )}
        </section>
      )}

      {selectedOrder && (
        <OrderDetailsModal
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
          onUpdatePaymentStatus={handleUpdatePaymentStatus}
        />
      )}
    </div>
  )
}
