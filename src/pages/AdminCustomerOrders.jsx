import { useMemo } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import { formatCustomerAmount, useAdminCustomers } from '../context/AdminCustomersContext.jsx'

const filters = ['All', 'Pending', 'Completed', 'Cancelled']

function HistoryStatus({ status }) {
  return <span className={`admin-customer-order-status ${status.toLowerCase()}`}>{status}</span>
}

export default function AdminCustomerOrders() {
  const navigate = useNavigate()
  const { customerId } = useParams()
  const { customers } = useAdminCustomers()
  const customer = customers.find((entry) => entry.id === customerId)
  const [searchParams, setSearchParams] = useSearchParams()
  const requestedFilter = searchParams.get('status')
  const activeFilter = filters.includes(requestedFilter) ? requestedFilter : 'All'
  const search = searchParams.get('q') || ''

  const filteredOrders = useMemo(() => {
    if (!customer) return []
    const query = search.trim().toLowerCase()
    return customer.orderHistory.filter((order) => {
      const matchesFilter = activeFilter === 'All' || order.status === activeFilter
      const matchesSearch = !query
        || order.number.toLowerCase().includes(query)
        || order.date.toLowerCase().includes(query)
        || order.status.toLowerCase().includes(query)
      return matchesFilter && matchesSearch
    })
  }, [activeFilter, customer, search])

  const updateSearchParam = (key, value, defaultValue = '') => {
    const nextParams = new URLSearchParams(searchParams)
    if (value && value !== defaultValue) nextParams.set(key, value)
    else nextParams.delete(key)
    setSearchParams(nextParams, { replace: true })
  }

  if (!customer) {
    return (
      <div className="screen with-nav admin-screen admin-all-orders-screen">
        <div className="admin-customer-empty-state">
          <h1>Customer not found</h1>
          <button className="admin-outline-btn" onClick={() => navigate('/admin/customers')}>Back to Customers</button>
        </div>
      </div>
    )
  }

  const customerDetailsPath = `/admin/customers/${customer.id}`

  return (
    <div className="screen with-nav admin-screen admin-all-orders-screen">
      <header className="admin-page-header">
        <button className="admin-back-btn" onClick={() => navigate(customerDetailsPath)} aria-label="Back to customer details">
          <Icon name="arrow-left" size={19} color="#0B6E99" />
        </button>
        <h1>All Orders</h1>
      </header>

      <section className="admin-all-orders-customer">
        <span className="admin-customer-initials">{customer.initials}</span>
        <span>
          <strong>{customer.name}</strong>
          <span className="admin-all-orders-active">{customer.status}</span>
          <small><Icon name="phone" size={11} /> {customer.phone}</small>
          <small><Icon name="mail" size={11} /> {customer.email}</small>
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

      <div className="admin-customer-order-filters" role="group" aria-label="Filter customer orders">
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

      <section className="admin-customer-order-list" aria-label="Customer order history">
        {filteredOrders.map((order) => (
          <article className="admin-customer-all-order-card" key={order.number}>
            <span className="admin-customer-order-icon"><Icon name="package" size={16} color="#0B6E99" /></span>
            <span className="admin-customer-all-order-main">
              <strong>Order #{order.number}</strong>
              <span>{order.date}</span>
              <small>{order.itemCount} items</small>
            </span>
            <span className="admin-customer-all-order-side">
              <HistoryStatus status={order.status} />
              <strong>{formatCustomerAmount(order.amount)}</strong>
            </span>
          </article>
        ))}
        {filteredOrders.length === 0 && (
          <div className="admin-customer-empty">
            <Icon name="search" size={22} color="#94A3B8" />
            <p>No orders match your search.</p>
          </div>
        )}
      </section>
    </div>
  )
}
