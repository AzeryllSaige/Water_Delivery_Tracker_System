import { useEffect, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import { useAdminUsers } from '../context/AdminUsersContext.jsx'

export default function AdminEditAccount() {
  const navigate = useNavigate()
  const location = useLocation()
  const { userId } = useParams()
  const { users, updateUser } = useAdminUsers()
  const user = users.find((entry) => entry.id === userId)
  const [form, setForm] = useState(user ? {
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    dateJoined: user.dateJoined,
    licenseNumber: user.licenseNumber || '',
    licensePlate: user.licensePlate || '',
  } : null)
  useEffect(() => {
    setForm(user ? {
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      dateJoined: user.dateJoined,
      licenseNumber: user.licenseNumber || '',
      licensePlate: user.licensePlate || '',
    } : null)
  }, [user, userId])

  if (!user || !form) {
    return (
      <div className="screen with-nav admin-screen admin-edit-account-screen">
        <div className="admin-account-empty"><h1>Account not found</h1></div>
      </div>
    )
  }

  const updateForm = (key, value) => setForm((current) => ({ ...current, [key]: value }))
  const editPath = location.pathname
  const defaultReturn = form.role === 'Administrator'
    ? '/admin/settings/admins'
    : form.role === 'Rider'
      ? '/admin/settings/riders'
      : '/admin/settings/users'
  const returnTo = form.role === user.role ? location.state?.from || defaultReturn : defaultReturn

  const handleSave = (event) => {
    event.preventDefault()
    updateUser(user.id, form)
    navigate(`/admin/settings/changes-saved/${user.id}`, {
      state: { editPath, returnTo },
    })
  }

  const isAdmin = user.role === 'Administrator'
  const pageTitle = isAdmin ? 'Edit Admin' : user.role === 'Rider' ? 'Edit Rider' : 'Edit User'

  return (
    <div className="screen with-nav admin-screen admin-edit-account-screen">
      <header className="admin-page-header">
        <button className="admin-back-btn" onClick={() => navigate(`/admin/settings/users/${user.id}`, { state: { from: returnTo } })} aria-label="Back to User Details">
          <Icon name="arrow-left" size={19} color="#0B6E99" />
        </button>
        <h1>{pageTitle}</h1>
      </header>

      <section className="admin-edit-profile-card">
        <strong>{form.name || user.name}</strong>
        <span>{isAdmin ? 'Admin profile' : `${user.role} profile`}</span>
        <span className={`admin-user-status-pill ${user.status.toLowerCase()}`}>{user.status}</span>
      </section>

      <form className="admin-edit-account-form" onSubmit={handleSave}>
        <section className="admin-form-card">
          <h2>Information</h2>
          <label className="admin-form-field">
            <span>Full name</span>
            <input required value={form.name} onChange={(event) => updateForm('name', event.target.value)} />
          </label>
          <label className="admin-form-field">
            <span>Email</span>
            <input required type="email" value={form.email} onChange={(event) => updateForm('email', event.target.value)} />
          </label>
          <label className="admin-form-field">
            <span>Phone</span>
            <input required type="tel" value={form.phone} onChange={(event) => updateForm('phone', event.target.value)} />
          </label>
          <label className="admin-form-field">
            <span>Role</span>
            <select value={form.role} onChange={(event) => updateForm('role', event.target.value)}>
              <option value="Administrator">Admin</option>
              <option value="Customer">Customer</option>
              <option value="Rider">Rider</option>
            </select>
          </label>
          <label className="admin-form-field">
            <span>Date joined</span>
            <input value={form.dateJoined} readOnly />
          </label>
          {form.role === 'Rider' && (
            <>
              <label className="admin-form-field">
                <span>License Number</span>
                <input value={form.licenseNumber} onChange={(event) => updateForm('licenseNumber', event.target.value)} />
              </label>
              <label className="admin-form-field">
                <span>License Plate</span>
                <input value={form.licensePlate} onChange={(event) => updateForm('licensePlate', event.target.value)} />
              </label>
            </>
          )}
        </section>

        <section className="admin-user-account-status-card">
          <h2>Account Status</h2>
          <p>This user can sign in and use the app. Disabling the account blocks sign-in without deleting any of their data.</p>
        </section>

        <button type="submit" className="admin-account-primary-btn">Save changes</button>
      </form>
    </div>
  )
}
