import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import { useAdminUsers } from '../context/AdminUsersContext.jsx'

const emptyForm = () => ({ name: '', email: '', phone: '', role: '', status: 'Active' })

export default function AdminAddAccount() {
  const navigate = useNavigate()
  const { addAdmin } = useAdminUsers()
  const [form, setForm] = useState(emptyForm)
  const [profilePhoto, setProfilePhoto] = useState('')
  const [photoError, setPhotoError] = useState('')
  const [showSuccess, setShowSuccess] = useState(false)
  const [createdAdmin, setCreatedAdmin] = useState(null)
  const photoInput = useRef(null)

  const updateForm = (key, value) => setForm((current) => ({ ...current, [key]: value }))

  const handlePhotoChange = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setProfilePhoto(reader.result)
        setPhotoError('')
      }
    }
    reader.onerror = () => setPhotoError('Unable to load the selected photo. Please try another image.')
    reader.readAsDataURL(file)
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const admin = addAdmin({ ...form, profilePhoto, status: form.status === 'Inactive' ? 'Disabled' : 'Active' })
    setCreatedAdmin(admin)
    setShowSuccess(true)
  }

  const resetForm = () => {
    setForm(emptyForm())
    setProfilePhoto('')
    setPhotoError('')
    setCreatedAdmin(null)
    setShowSuccess(false)
  }

  return (
    <div className="screen with-nav admin-screen admin-add-account-screen">
      <header className="admin-page-header admin-add-account-header">
        <button className="admin-back-btn" onClick={() => navigate('/admin/settings/admins')} aria-label="Back to Manage Admins">
          <Icon name="arrow-left" size={19} color="#0B6E99" />
        </button>
        <div>
          <h1>Add Admin</h1>
          <p>Create a new administrator account</p>
        </div>
      </header>

      <form className="admin-add-account-form" onSubmit={handleSubmit}>
        <section className="admin-photo-card">
          <h2>Profile Photo</h2>
          <div className="admin-add-avatar">
            {profilePhoto
              ? <img src={profilePhoto} alt="" />
              : <Icon name="user" size={24} color="#FFFFFF" />}
            <input ref={photoInput} type="file" accept="image/*" onChange={handlePhotoChange} hidden aria-label="Choose profile photo" />
            <button type="button" onClick={() => photoInput.current?.click()} aria-label="Add profile photo">
              <Icon name="camera" size={10} color="#FFFFFF" />
            </button>
          </div>
          <p>Tap the camera icon to add a profile photo.</p>
          {photoError && <p className="admin-photo-error" role="alert">{photoError}</p>}
        </section>

        <section className="admin-form-card">
          <h2>Personal Information</h2>
          <label className="admin-form-field">
            <span>Full Name *</span>
            <input required value={form.name} onChange={(event) => updateForm('name', event.target.value)} placeholder="Enter full name" />
          </label>
          <label className="admin-form-field">
            <span>Email Address *</span>
            <input required type="email" value={form.email} onChange={(event) => updateForm('email', event.target.value)} placeholder="Enter email address" />
          </label>
          <label className="admin-form-field">
            <span>Phone Number *</span>
            <input required type="tel" value={form.phone} onChange={(event) => updateForm('phone', event.target.value)} placeholder="Enter phone number" />
          </label>
          <label className="admin-form-field">
            <span>Role *</span>
            <select required value={form.role} onChange={(event) => updateForm('role', event.target.value)}>
              <option value="">Select role</option>
              <option value="Administrator">Administrator</option>
            </select>
          </label>
        </section>

        <section className="admin-form-card admin-add-status-card">
          <h2>Account Status</h2>
          <div className="admin-status-toggle" role="group" aria-label="Account status">
            {['Active', 'Inactive'].map((status) => (
              <button
                type="button"
                key={status}
                className={form.status === status ? 'active' : ''}
                onClick={() => updateForm('status', status)}
                aria-pressed={form.status === status}
              >
                • {status}
              </button>
            ))}
          </div>
        </section>

        <section className="admin-form-card admin-add-information-card">
          <h2>Account Information</h2>
          <div className="admin-add-account-meta">
            <div><small>Date Created</small><strong>Today, 9:41 AM</strong></div>
            <div><small>Last Login</small><strong>Not yet logged in</strong></div>
          </div>
          <p><Icon name="info" size={12} color="#0B6E99" /> The admin will be able to log in after being created.</p>
        </section>

        <div className="admin-add-account-actions">
          <button type="submit" className="admin-account-primary-btn">Save Admin</button>
          <button type="button" className="admin-account-secondary-btn" onClick={() => navigate('/admin/settings/admins')}>Cancel</button>
        </div>
      </form>

      {showSuccess && createdAdmin && (
        <div className="admin-account-modal-overlay">
          <section className="admin-account-modal admin-add-success-modal" role="dialog" aria-modal="true" aria-labelledby="admin-add-success-title">
            <span className="admin-add-success-icon"><Icon name="check" size={23} color="#FFFFFF" /></span>
            <h2 id="admin-add-success-title">Admin Added Successfully!</h2>
            <p>The new admin has been created and can now log in to the system.</p>
            <button type="button" className="admin-account-primary-btn" onClick={() => navigate('/admin/settings/admins')}>Done</button>
            <button type="button" className="admin-account-secondary-btn" onClick={resetForm}>Add Another Admin</button>
          </section>
        </div>
      )}
    </div>
  )
}
