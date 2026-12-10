
import { useEffect, useMemo } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import AdminOrderStatusBadge from '../components/AdminOrderStatusBadge.jsx'
import './AdminOrders.css'
import {
  formatAdminAmount,
  useAdminOrders,
} from '../context/AdminOrdersContext.jsx'

const filters = [
  'All',
  'Pending',
  'Preparing',
  'Ready for Pickup',
  'Picked Up',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
]

export default function AdminOrders() {
  const navigate = useNavigate()
  const location = useLocation()

  const {
    orders,
    loading,
    error,
    refreshOrders,
  } = useAdminOrders()

  const [searchParams, setSearchParams] = useSearchParams()

  // Fetch the latest orders immediately whenever this page opens.
  useEffect(() => {
    refreshOrders()
  }, [refreshOrders])

  const requestedFilter = searchParams.get('status')
  const activeFilter = filters.includes(requestedFilter)
    ? requestedFilter
    : 'All'

  const search = searchParams.get('q') || ''

  const updateSearchParam = (key, value, defaultValue = '') => {
    const nextParams = new URLSearchParams(searchParams)

    if (value && value !== defaultValue) {
      nextParams.set(key, value)
    } else {
      nextParams.delete(key)
    }

    setSearchParams(nextParams, { replace: true })
  }

  const filteredOrders = useMemo(() => {
    const query = search.trim().toLowerCase()

    return orders.filter((order) => {
      const orderId = String(order.id || '').toLowerCase()
      const customerName = String(order.customerName || '').toLowerCase()

      const matchesFilter =
        activeFilter === 'All' || order.status === activeFilter

      const matchesSearch =
        !query ||
        orderId.includes(query) ||
        customerName.includes(query)

      return matchesFilter && matchesSearch
    })
  }, [activeFilter, orders, search])

  return (
    <div className="screen with-nav admin-screen admin-orders-screen">
      <header className="admin-page-header">
        <button
          className="admin-back-btn"
          onClick={() => navigate('/admin')}
          aria-label="Back to dashboard"
        >
          <Icon name="arrow-left" size={19} color="#0B6E99" />
        </button>

        <div>
          <h1>Orders</h1>
          <p>Manage and track all customer orders.</p>
        </div>
      </header>

      <label className="admin-search">
        <Icon name="search" size={17} color="#64748B" />

        <input
          type="search"
          value={search}
          onChange={(event) =>
            updateSearchParam('q', event.target.value)
          }
          placeholder="Search order number, customer name..."
          aria-label="Search order number or customer name"
        />
      </label>

      <div
        className="admin-filter-list"
        role="group"
        aria-label="Filter orders by status"
      >
        {filters.map((filter) => (
          <button
            type="button"
            key={filter}
            className={`admin-filter-pill${
              activeFilter === filter ? ' active' : ''
            }`}
            onClick={() =>
              updateSearchParam('status', filter, 'All')
            }
            aria-pressed={activeFilter === filter}
          >
            {filter}
          </button>
        ))}
      </div>

      <section className="admin-order-list" aria-label="Orders">
        {loading && (
          <div className="admin-empty-state">
            <p>Loading orders...</p>
          </div>
        )}

        {error && !loading && (
          <div className="admin-empty-state">
            <Icon name="alert-circle" size={24} color="#DC2626" />
            <p>Unable to load orders.</p>
            <p>{String(error)}</p>
            <button type="button" onClick={() => refreshOrders()}>
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && filteredOrders.map((order) => {
          const gallons = Number(order.gallons ?? order.itemCount ?? 0)

          const distance =
            typeof order.distanceKm === 'number'
              ? `${order.distanceKm.toFixed(1)} km`
              : 'Distance unavailable'

          return (
            <button
              type="button"
              className="admin-order-card"
              key={order.id}
              onClick={() =>
                navigate(`/admin/orders/${order.id}`, {
                  state: {
                    returnTo: `${location.pathname}${location.search}`,
                  },
                })
              }
            >
              <span className="admin-order-card-icon">
                <Icon name="package" size={18} color="#0B6E99" />
              </span>

              <span className="admin-order-card-main">
                <span className="admin-order-card-top">
                  <strong>#{order.id}</strong>
                  <AdminOrderStatusBadge status={order.status} />
                </span>

                <span className="admin-order-customer">
                  {order.customerName || 'Customer'}
                </span>

                <span className="admin-order-time">
                  <Icon name="clock" size={12} />
                  {order.timeLabel || 'Date unavailable'}
                </span>

                <span className="admin-order-card-bottom">
                  <span>
                    <Icon name="package" size={12} />
                    {gallons} {gallons === 1 ? 'gallon' : 'gallons'}
                  </span>

                  <span>
                    <Icon name="map-pin" size={12} />
                    {distance}
                  </span>

                  <strong>
                    {formatAdminAmount(order.totalAmount)}
                  </strong>
                </span>
              </span>

              <Icon name="chevron-right" size={16} color="#94A3B8" />
            </button>
          )
        })}

        {!loading && !error && filteredOrders.length === 0 && (
          <div className="admin-empty-state">
            <Icon name="search" size={24} color="#94A3B8" />
            <p>No orders match your search.</p>
          </div>
        )}
      </section>
    </div>
  )
}
