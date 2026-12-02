import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import { useAdminUsers } from '../context/AdminUsersContext.jsx'

const roleFilters = [
  { label: 'Customers', role: 'Customer' },
  { label: 'Admin', role: 'Administrator' },
  { label: 'Rider', role: 'Rider' },
]

export default function AdminAccounts({ mode = 'users' }) {
  const navigate = useNavigate()
  const location = useLocation()
  const isAdminList = mode === 'admins'
  const isRiderList = mode === 'riders'
  const { users } = useAdminUsers()
  const [activeRole, setActiveRole] = useState(isAdminList ? 'Administrator' : 'Rider')
  const [search, setSearch] = useState('')
  const [openMenuId, setOpenMenuId] = useState(null)
  useEffect(() => {
    setActiveRole(isAdminList ? 'Administrator' : 'Rider')
    setSearch('')
    setOpenMenuId(null)
  }, [isAdminList, isRiderList])

  const visibleUsers = useMemo(() => {
    const query = search.trim().toLowerCase()
    return users.filter((user) => (
      user.status === 'Active'
      && user.role === activeRole
      && (!query || user.name.toLowerCase().includes(query) || user.email.toLowerCase().includes(query))
    ))
  }, [activeRole, search, users])

  const openDetails = (userId) => {
    navigate(`/admin/settings/users/${userId}`, {
      state: { from: `${location.pathname}${location.search}` },
    })
  }

  return (
    <div className="screen with-nav admin-screen admin-account-list-screen">
      <header className="admin-page-header admin-account-list-header">
        <button className="admin-back-btn" onClick={() => navigate('/admin/settings')} aria-label="Back to Admin Settings">
          <Icon name="arrow-left" size={19} color="#0B6E99" />
        </button>
        <h1>{isAdminList ? 'Manage Admins' : isRiderList ? 'Manage Riders' : 'Manage Users'}</h1>
        {isAdminList && (
          <button type="button" className="admin-add-account-btn" onClick={() => navigate('/admin/settings/admins/new')}>+ Add Admin</button>
        )}
        {isRiderList && (
          <button type="button" className="admin-add-account-btn" onClick={() => navigate('/admin/settings/riders/new')}>+ Add Rider</button>
        )}
      </header>

      <label className="admin-account-search">
        <Icon name="search" size={17} color="#64748B" />
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by name or email.."
          aria-label="Search by name or email"
        />
      </label>

      <div className="admin-account-role-filters" role="group" aria-label="Filter accounts by role">
        {roleFilters.map((filter) => (
          <button
            type="button"
            className={`admin-filter-pill${activeRole === filter.role ? ' active' : ''}`}
            key={filter.role}
            onClick={() => {
              if (mode === 'users' && filter.role === 'Administrator') {
                navigate('/admin/settings/admins')
                return
              }
              if (mode === 'users' && filter.role === 'Rider') {
                navigate('/admin/settings/riders')
                return
              }
              setActiveRole(filter.role)
            }}
            aria-pressed={activeRole === filter.role}
          >
            {filter.label}
          </button>
        ))}
      </div>

      <section className="admin-account-list" aria-label={isAdminList ? 'Administrators' : isRiderList ? 'Riders' : 'Managed users'}>
        {visibleUsers.map((user) => (
          <article className="admin-managed-user-card" key={user.id}>
            <button type="button" className="admin-managed-user-main" onClick={() => openDetails(user.id)}>
              <span className="admin-managed-user-avatar"><Icon name="user" size={16} color="#0B6E99" /></span>
              <span className="admin-managed-user-copy">
                <strong>{user.name}</strong>
                <span>{user.role}</span>
                <small><Icon name="mail" size={10} /> {user.email}</small>
              </span>
            </button>
            <div className="admin-managed-user-actions">
              <button
                type="button"
                className="admin-user-more-btn"
                aria-label={`More actions for ${user.name}`}
                aria-expanded={openMenuId === user.id}
                onClick={() => setOpenMenuId((current) => current === user.id ? null : user.id)}
              >
                ⋮
              </button>
              {openMenuId === user.id && (
                <div className="admin-user-action-menu">
                  <button type="button" onClick={() => openDetails(user.id)}>View details</button>
                </div>
              )}
            </div>
          </article>
        ))}
        {visibleUsers.length === 0 && (
          <div className="admin-account-empty">
            <Icon name="search" size={22} color="#94A3B8" />
            <p>No accounts match your search.</p>
          </div>
        )}
      </section>

    </div>
  )
}
