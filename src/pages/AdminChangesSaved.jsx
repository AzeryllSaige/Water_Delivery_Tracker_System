import { useLocation, useNavigate, useParams } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import { useAdminUsers } from '../context/AdminUsersContext.jsx'

export default function AdminChangesSaved() {
  const navigate = useNavigate()
  const location = useLocation()
  const { userId } = useParams()
  const { users } = useAdminUsers()
  const user = users.find((entry) => entry.id === userId)

  if (!user) {
    return (
      <div className="screen with-nav admin-screen admin-changes-saved-screen">
        <div className="admin-account-empty"><h1>Account not found</h1></div>
      </div>
    )
  }

  const editPath = location.state?.editPath || `/admin/settings/users/${user.id}/edit`
  const returnTo = location.state?.returnTo || (user.role === 'Administrator' ? '/admin/settings/admins' : '/admin/settings/riders')
  const roleLabel = user.role === 'Administrator' ? 'Admin' : user.role
  const roleCopy = user.role === 'Administrator' ? 'admin' : user.role.toLowerCase()

  return (
    <div className="screen with-nav admin-screen admin-changes-saved-screen">
      <header className="admin-page-header">
        <button className="admin-back-btn" onClick={() => navigate(editPath)} aria-label="Back to Edit Admin">
          <Icon name="arrow-left" size={19} color="#0B6E99" />
        </button>
        <h1>Changes Saved</h1>
      </header>

      <main className="admin-changes-saved-content">
        <span className="admin-changes-saved-icon"><Icon name="check" size={25} color="#FFFFFF" /></span>
        <h2>Changes saved</h2>
        <p>{user.name}&apos;s {roleCopy} details have been updated successfully.</p>

        <section className="admin-changes-summary">
          <div><span>{roleLabel}</span><strong>{user.name}</strong></div>
          <div><span>Email</span><strong>{user.email}</strong></div>
          <div><span>Phone</span><strong>{user.phone}</strong></div>
        </section>

        <button type="button" className="admin-account-primary-btn" onClick={() => navigate(returnTo)}>Done</button>
      </main>
    </div>
  )
}
