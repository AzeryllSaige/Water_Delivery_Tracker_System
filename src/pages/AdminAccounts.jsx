
import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import {
  getAdminCustomers,
  getAdminAdmins,
  getAdminRiders,
} from '../services/api.js'

const tabs = [
  { label: 'Customers', mode: 'customers', path: '/admin/settings/users' },
  { label: 'Admin', mode: 'admins', path: '/admin/settings/admins' },
  { label: 'Rider', mode: 'riders', path: '/admin/settings/riders' },
]

export default function AdminAccounts({ mode }) {
  const navigate = useNavigate()
  const location = useLocation()

  const activeMode =
    mode || (
      location.pathname.includes('/admins')
        ? 'admins'
        : location.pathname.includes('/riders')
          ? 'riders'
          : 'customers'
    )

  const activeTab = tabs.find((tab) => tab.mode === activeMode) || tabs[0]

  const [accounts, setAccounts] = useState([])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let isMounted = true

    const loadAccounts = async () => {
      setLoading(true)
      setError('')
      setSearch('')
      setStatusFilter('All')

      try {
        let result = []

        if (activeMode === 'admins') {
          result = await getAdminAdmins()
        } else if (activeMode === 'riders') {
          result = await getAdminRiders()
        } else {
          result = await getAdminCustomers()
        }

        if (isMounted) {
          setAccounts(Array.isArray(result) ? result : [])
        }
      } catch (err) {
        if (isMounted) {
          setAccounts([])
          setError(err.message || 'Unable to load accounts. Please try again.')
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    loadAccounts()

    return () => {
      isMounted = false
    }
  }, [activeMode, reloadKey])

  const getAccountId = (account) =>
    account.userId ?? account.UserId

  const getAccountName = (account) =>
    account.fullName ?? account.FullName ?? 'Unnamed Account'

  const getAccountEmail = (account) =>
    account.email ?? account.Email ?? 'No email'

  const getAccountPhone = (account) =>
    account.phoneNumber ?? account.PhoneNumber ?? 'No phone number'

  const getAccountStatus = (account) => {
    const isActive = account.isActive ?? account.IsActive
    return isActive ? 'Active' : 'Inactive'
  }

  const filteredAccounts = useMemo(() => {
    const query = search.trim().toLowerCase()

    return accounts.filter((account) => {
      const name = getAccountName(account).toLowerCase()
      const email = getAccountEmail(account).toLowerCase()
      const phone = getAccountPhone(account).toLowerCase()
      const status = getAccountStatus(account)

      const matchesSearch =
        !query ||
        name.includes(query) ||
        email.includes(query) ||
        phone.includes(query)

      const matchesStatus =
        statusFilter === 'All' || status === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [accounts, search, statusFilter])

  const addAccount = () => {
    if (activeMode === 'admins') {
      navigate('/admin/settings/admins/new')
    } else if (activeMode === 'riders') {
      navigate('/admin/settings/riders/new')
    }
  }

  return (
    <div className="screen with-nav admin-screen">
      <header className="admin-page-header admin-account-list-header">
        <button
          type="button"
          className="admin-back-btn"
          onClick={() => navigate('/admin/settings')}
          aria-label="Back to settings"
        >
          <Icon name="arrow-left" size={19} color="#0B6E99" />
        </button>

        <div>
          <h1>Manage Users</h1>
          <p>Manage customer, admin, and rider accounts</p>
        </div>

        {activeMode !== 'customers' && (
          <button
            type="button"
            className="admin-add-account-btn"
            onClick={addAccount}
          >
            <Icon name="plus" size={15} color="#FFFFFF" />
            {activeMode === 'admins' ? 'Add Admin' : 'Add Rider'}
          </button>
        )}
      </header>

      {/* Account category tabs */}
      <div
        className="admin-account-role-filters"
        role="tablist"
        aria-label="Account categories"
      >
        {tabs.map((tab) => (
          <button
            key={tab.mode}
            type="button"
            role="tab"
            aria-selected={activeMode === tab.mode}
            className={`admin-filter-pill${
              activeMode === tab.mode ? ' active' : ''
            }`}
            onClick={() => navigate(tab.path)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Search */}
      <label className="admin-account-search">
        <Icon name="search" size={17} color="#64748B" />
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={`Search ${activeTab.label.toLowerCase()}...`}
          aria-label={`Search ${activeTab.label}`}
        />
      </label>

      {/* Status filters */}
      <div
        className="admin-account-role-filters"
        role="group"
        aria-label="Filter accounts by status"
      >
        {['All', 'Active', 'Inactive'].map((status) => (
          <button
            key={status}
            type="button"
            className={`admin-filter-pill${
              statusFilter === status ? ' active' : ''
            }`}
            onClick={() => setStatusFilter(status)}
            aria-pressed={statusFilter === status}
          >
            {status}
          </button>
        ))}
      </div>

      {/* Account list */}
      <section
        className="admin-account-list"
        aria-label={`${activeTab.label} accounts`}
      >
        {loading && (
          <div className="admin-account-empty">
            <p>Loading {activeTab.label.toLowerCase()}...</p>
          </div>
        )}

        {!loading && error && (
          <div className="admin-account-empty">
            <Icon name="alert-circle" size={22} color="#DC2626" />
            <p>{error}</p>

            <button
              type="button"
              className="admin-account-secondary-btn"
              onClick={() => setReloadKey((current) => current + 1)}
            >
              Retry
            </button>
          </div>
        )}

        {!loading &&
          !error &&
          filteredAccounts.map((account) => {
            const status = getAccountStatus(account)

            return (
              <article
                className="admin-managed-user-card"
                key={getAccountId(account)}
              >
                <div className="admin-managed-user-main">
                  <span className="admin-managed-user-avatar">
                    <Icon name="user" size={18} color="#0B6E99" />
                  </span>

                  <div className="admin-managed-user-copy">
                    <strong>{getAccountName(account)}</strong>

                    <span>
                      <Icon name="mail" size={11} />
                      {' '}{getAccountEmail(account)}
                    </span>

                    <span>
                      <Icon name="phone" size={11} />
                      {' '}{getAccountPhone(account)}
                    </span>

                    <span
                      className={`admin-user-status-pill ${
                        status === 'Active' ? 'active' : 'disabled'
                      }`}
                    >
                      {status}
                    </span>
                  </div>
                </div>
              </article>
            )
          })}

        {!loading && !error && filteredAccounts.length === 0 && (
          <div className="admin-account-empty">
            <Icon name="search" size={22} color="#94A3B8" />
            <p>
              {accounts.length === 0
                ? `No ${activeTab.label.toLowerCase()} accounts found.`
                : 'No accounts match your search or filter.'}
            </p>
          </div>
        )}
      </section>
    </div>
  )
}
