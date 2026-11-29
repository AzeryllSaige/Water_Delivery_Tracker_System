import { useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import { useAdminUsers } from '../context/AdminUsersContext.jsx'

export default function AdminUserDetails() {
  const navigate = useNavigate()
  const location = useLocation()
  const { userId } = useParams()
  const { users, updateUserStatus } = useAdminUsers()
  const user = users.find((entry) => entry.id === userId)
  const [showDisableConfirm, setShowDisableConfirm] = useState(false)
  const [showEnableConfirm, setShowEnableConfirm] = useState(false)
  const backPath = location.state?.from || '/admin/settings/users'
  const backLabel = backPath.startsWith('/admin/settings/riders')
    ? 'Back to Manage Riders'
    : backPath.startsWith('/admin/settings/admins')
      ? 'Back to Manage Admins'
      : 'Back to Manage Users'
  const possessive = user?.pronoun === 'She' ? 'her' : user?.pronoun === 'He' ? 'his' : 'their'

  if (!user) {
    return (
      <div className="screen with-nav admin-screen admin-user-details-screen">
        <div className="admin-account-empty">
          <h1>Account not found</h1>
          <button type="button" className="admin-account-secondary-btn" onClick={() => navigate('/admin/settings/users')}>Back to Manage Users</button>
        </div>
      </div>
    )
  }

  const handleDisable = () => {
    updateUserStatus(user.id, 'Disabled')
    setShowDisableConfirm(false)
  }

  const handleEnable = () => {
    updateUserStatus(user.id, 'Active')
    setShowEnableConfirm(false)
  }

  return (
    <div className="screen with-nav admin-screen admin-user-details-screen">
      <header className="admin-page-header">
        <button className="admin-back-btn" onClick={() => navigate(backPath)} aria-label={backLabel}>
          <Icon name="arrow-left" size={19} color="#0B6E99" />
        </button>
        <h1>User Details</h1>
        <button
          type="button"
          className="admin-user-edit-btn"
          aria-label={`Edit ${user.role === 'Administrator' ? 'admin' : user.role === 'Rider' ? 'rider' : 'customer'} details`}
          onClick={() => navigate(`/admin/settings/users/${user.id}/edit`, { state: { from: backPath } })}
        >
          <Icon name="edit" size={15} color="#0B6E99" />
        </button>
      </header>

      <section className="admin-user-profile-card">
        <span className="admin-user-profile-avatar"><Icon name="user" size={25} color="#0B6E99" /></span>
        <h2>{user.name}</h2>
        <span className={`admin-user-status-pill ${user.status.toLowerCase()}`}>{user.status}</span>
      </section>

      <section className="admin-user-info-card">
        <h2>Information</h2>
        <div><span>Email</span><strong>{user.email}</strong></div>
        <div><span>Phone</span><strong>{user.phone}</strong></div>
        <div><span>Role</span><strong>{user.role === 'Administrator' ? 'Admin' : user.role}</strong></div>
        <div><span>Date joined</span><strong>{user.dateJoined}</strong></div>
        {user.role === 'Rider' && user.licenseNumber && <div><span>License Number</span><strong>{user.licenseNumber}</strong></div>}
        {user.role === 'Rider' && user.licensePlate && <div><span>License Plate</span><strong>{user.licensePlate}</strong></div>}
      </section>

      <section className="admin-user-account-status-card">
        <h2>Account Status</h2>
        <p>
          {user.status === 'Active'
            ? 'This user can sign in and use the app. Disabling the account blocks sign-in without deleting any of their data.'
            : 'This user cannot sign in. Enabling the account restores access without deleting any of their data.'}
        </p>
      </section>

      <div className="admin-user-status-actions">
        <button
          type="button"
          className={`admin-disable-account-btn${user.status === 'Disabled' ? ' is-disabled' : ''}`}
          onClick={() => setShowDisableConfirm(true)}
          disabled={user.status === 'Disabled'}
        >
          Disable Account
        </button>
        <button
          type="button"
          className="admin-enable-account-btn"
          onClick={() => setShowEnableConfirm(true)}
          disabled={user.status === 'Active'}
        >
          Enable Account
        </button>
      </div>

      {showDisableConfirm && (
        <div className="admin-account-modal-overlay" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setShowDisableConfirm(false)
        }}>
          <section className="admin-account-modal admin-disable-confirm-modal" role="dialog" aria-modal="true" aria-labelledby="admin-disable-title">
            <span className="admin-disable-warning-icon">!</span>
            <h2 id="admin-disable-title">Disable this account?</h2>
            <p>
              Are you sure you want to disable {user.name}&apos;s account? {user.pronoun} will be blocked from signing in until it is enabled again. None of {possessive} data will be deleted.
            </p>
            <button type="button" className="admin-confirm-disable-btn" onClick={handleDisable}>Yes, Disable Account</button>
            <button type="button" className="admin-account-secondary-btn" onClick={() => setShowDisableConfirm(false)}>Cancel</button>
          </section>
        </div>
      )}

      {showEnableConfirm && (
        <div className="admin-account-modal-overlay" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setShowEnableConfirm(false)
        }}>
          <section className="admin-account-modal admin-enable-confirm-modal" role="dialog" aria-modal="true" aria-labelledby="admin-enable-title">
            <span className="admin-enable-confirm-icon" aria-hidden="true">
              <span className="admin-enable-confirm-toggle"><span /></span>
            </span>
            <h2 id="admin-enable-title">Enable this account?</h2>
            <p>
              Are you sure you want to enable {user.name}&apos;s account? {user.pronoun} will be able to sign in and use the app again. None of {possessive} data will be deleted.
            </p>
            <button type="button" className="admin-confirm-enable-btn" onClick={handleEnable}>Yes, Enable Account</button>
            <button type="button" className="admin-account-secondary-btn" onClick={() => setShowEnableConfirm(false)}>Cancel</button>
          </section>
        </div>
      )}
    </div>
  )
}
