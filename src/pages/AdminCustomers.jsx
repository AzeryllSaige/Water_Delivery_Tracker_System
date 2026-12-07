
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import { useAdminCustomers } from '../context/AdminCustomersContext.jsx'

export default function AdminCustomers() {
  const navigate = useNavigate()

  const {
    customers,
    loading,
    error,
    refreshCustomers,
  } = useAdminCustomers()

  const [search, setSearch] = useState('')
  const [activeFilter, setActiveFilter] = useState('All')

  // Refresh customer records whenever this page is opened.
  useEffect(() => {
    refreshCustomers()
  }, [refreshCustomers])

  const filteredCustomers = useMemo(() => {
    const query = search.trim().toLowerCase()

    return customers.filter((customer) => {
      const matchesSearch = !query
        || customer.name.toLowerCase().includes(query)
        || customer.phone.toLowerCase().includes(query)
        || customer.email.toLowerCase().includes(query)

      const matchesFilter =
        activeFilter === 'All' || customer.status === activeFilter

      return matchesSearch && matchesFilter
    })
  }, [activeFilter, customers, search])

  return (
    <div className="screen with-nav admin-screen admin-customers-screen">
      <header className="admin-page-header">
        <button
          className="admin-back-btn"
          onClick={() => navigate('/admin')}
          aria-label="Back to dashboard"
        >
          <Icon name="arrow-left" size={19} color="#0B6E99" />
        </button>

        <div>
          <h1>Customers</h1>
          <p>Manage your customer base</p>
        </div>
      </header>

      <label className="admin-customer-search">
        <Icon name="search" size={17} color="#64748B" />
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search customers..."
          aria-label="Search customers by name, phone, or email"
        />
      </label>

      <div
        className="admin-customer-filter"
        role="group"
        aria-label="Filter customers"
      >
        <button
          type="button"
          className={`admin-filter-pill${activeFilter === 'All' ? ' active' : ''}`}
          onClick={() => setActiveFilter('All')}
          aria-pressed={activeFilter === 'All'}
        >
          All
        </button>
      </div>

      <section className="admin-customer-list" aria-label="Customers">
        {loading ? (
          <div className="admin-customer-empty">
            <p>Loading customers...</p>
          </div>
        ) : error ? (
          <div className="admin-customer-empty">
            <p>{error}</p>
            <button type="button" onClick={() => refreshCustomers()}>
              Try Again
            </button>
          </div>
        ) : (
          <>
            {filteredCustomers.map((customer) => (
              <button
                type="button"
                className="admin-customer-card"
                key={customer.id}
                onClick={() =>
                  navigate(`/admin/customers/${customer.id}`)
                }
              >
                <span className="admin-customer-avatar">
                  <Icon name="user" size={17} color="#0B6E99" />
                </span>

                <span className="admin-customer-main">
                  <strong>{customer.name}</strong>
                  <span>
                    <Icon name="phone" size={11} /> {customer.phone}
                  </span>
                  <span>
                    <Icon name="mail" size={11} /> {customer.email}
                  </span>
                  <span className="admin-customer-active">
                    {customer.status}
                  </span>
                </span>

                <span className="admin-customer-order-summary">
                  <strong>
                    {customer.listOrderCount} orders{' '}
                    <Icon name="chevron-right" size={12} />
                  </strong>
                  <span>Last order</span>
                  <span>{customer.lastOrder}</span>
                </span>
              </button>
            ))}

            {filteredCustomers.length === 0 && (
              <div className="admin-customer-empty">
                <Icon name="search" size={22} color="#94A3B8" />
                <p>No customers match your search.</p>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  )
}
