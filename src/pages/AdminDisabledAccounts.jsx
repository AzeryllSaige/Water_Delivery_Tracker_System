import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import { useAdminUsers } from '../context/AdminUsersContext.jsx'

export default function AdminDisabledAccounts() {
  const navigate = useNavigate()
  const { users, lastDisabledUserId } = useAdminUsers()
  const disabledUsers = useMemo(() => users.filter((user) => user.status === 'Disabled'), [users])
  const noticeUser = disabledUsers.find((user) => user.id === lastDisabledUserId) || disabledUsers[0]
  const possessive = noticeUser?.pronoun === 'He' ? 'His' : noticeUser?.pronoun === 'She' ? 'Her' : 'Their'

  const openDetails = (userId) => navigate(`/admin/settings/users/${userId}`, {
    state: { from: '/admin/settings/disabled' },
  })

  return (
    <div className="screen with-nav admin-screen admin-disabled-accounts-screen">
      <header className="admin-page-header">
        <button className="admin-back-btn" onClick={() => navigate('/admin/settings')} aria-label="Back to Admin Settings">
          <Icon name="arrow-left" size={19} color="#0B6E99" />
        </button>
        <h1>Disabled Accounts</h1>
      </header>

      <section className="admin-disabled-info-card">
        <span className="admin-disabled-info-icon">⊘</span>
        <strong>Account Disabled</strong>
        <p>
          {noticeUser
            ? `${noticeUser.name} can no longer sign in to the app. ${possessive} orders and account data are safe, and you can enable the account again anytime.`
            : 'Disabled users can no longer sign in to the app. Their orders and account data are safe, and you can enable an account again anytime.'}
        </p>
      </section>

      <section className="admin-disabled-account-list" aria-label="Disabled accounts">
        {disabledUsers.map((user) => (
          <button type="button" className="admin-disabled-account-card" key={user.id} onClick={() => openDetails(user.id)}>
            <span className="admin-managed-user-avatar"><Icon name="user" size={16} color="#0B6E99" /></span>
            <span className="admin-disabled-account-copy">
              <strong>{user.name}</strong>
              <small>{user.role}</small>
            </span>
            <span className="admin-disabled-status">Disabled</span>
          </button>
        ))}
        {disabledUsers.length === 0 && (
          <div className="admin-account-empty">
            <Icon name="check" size={22} color="#10B981" />
            <p>No disabled accounts.</p>
          </div>
        )}
      </section>
    </div>
  )
}
