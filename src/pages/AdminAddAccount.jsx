import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import { createAdmin } from '../services/api.js'

const emptyForm = () => ({
  name: '',
  email: '',
  phone: '',
  password: '',
  confirmPassword: '',
})

export default function AdminAddAccount() {
  const navigate = useNavigate()

  const [form, setForm] = useState(emptyForm)
  const [profilePhoto, setProfilePhoto] = useState('')
  const [photoError, setPhotoError] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)
  const [createdAdmin, setCreatedAdmin] = useState(null)

  const photoInput = useRef(null)

  const updateForm = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }))
    setError('')
  }

  const handlePhotoChange = (event) => {
    const file = event.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      setPhotoError('Please select a valid image file.')
      return
    }

    const reader = new FileReader()

    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setProfilePhoto(reader.result)
        setPhotoError('')
      }
    }

    reader.onerror = () => {
      setPhotoError('Unable to load the selected photo. Please try another image.')
    }

    reader.readAsDataURL(file)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    if (form.password.length < 8) {
      setError('Password must be at least 8 characters.')
      return
    }

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setLoading(true)

    try {
      await createAdmin({
        name: form.name,
        email: form.email,
        phone: form.phone,
        password: form.password,
        confirmPassword: form.confirmPassword,
      })

      setCreatedAdmin({ fullName: form.name })
      setShowSuccess(true)
    } catch (err) {
      setError(err.message || 'Unable to create Admin account. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const resetForm = () => {
    setForm(emptyForm())
    setProfilePhoto('')
    setPhotoError('')
    setError('')
    setCreatedAdmin(null)
    setShowSuccess(false)

    if (photoInput.current) {
      photoInput.current.value = ''
    }
  }

  return (
    <div className="screen with-nav admin-screen admin-add-account-screen">
      <header className="admin-page-header admin-add-account-header">
        <button
          type="button"
          className="admin-back-btn"
          onClick={() => navigate('/admin/settings/admins')}
          aria-label="Back to Manage Users"
        >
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
              ? <img src={profilePhoto} alt="Admin profile preview" />
              : <Icon name="user" size={24} color="#FFFFFF" />}

            <input
              ref={photoInput}
              type="file"
              accept="image/*"
              onChange={handlePhotoChange}
              hidden
              aria-label="Choose profile photo"
            />

            <button
              type="button"
              onClick={() => photoInput.current?.click()}
              aria-label="Add profile photo"
            >
              <Icon name="camera" size={10} color="#FFFFFF" />
            </button>
          </div>

          <p>Tap the camera icon to add a profile photo.</p>

          {photoError && (
            <p className="admin-photo-error" role="alert">
              {photoError}
            </p>
          )}
        </section>

        <section className="admin-form-card">
          <h2>Personal Information</h2>

          <label className="admin-form-field">
            <span>Full Name *</span>
            <input
              required
              value={form.name}
              onChange={(event) => updateForm('name', event.target.value)}
              placeholder="Enter full name"
            />
          </label>

          <label className="admin-form-field">
            <span>Email Address *</span>
            <input
              required
              type="email"
              value={form.email}
              onChange={(event) => updateForm('email', event.target.value)}
              placeholder="Enter email address"
            />
          </label>

          <label className="admin-form-field">
            <span>Phone Number *</span>
            <input
              required
              type="tel"
              value={form.phone}
              onChange={(event) => updateForm('phone', event.target.value)}
              placeholder="Enter phone number"
            />
          </label>

          <label className="admin-form-field">
            <span>Password *</span>
            <input
              required
              type="password"
              minLength={8}
              value={form.password}
              onChange={(event) => updateForm('password', event.target.value)}
              placeholder="Enter password (minimum 8 characters)"
            />
          </label>

          <label className="admin-form-field">
            <span>Confirm Password *</span>
            <input
              required
              type="password"
              minLength={8}
              value={form.confirmPassword}
              onChange={(event) => updateForm('confirmPassword', event.target.value)}
              placeholder="Re-enter password"
            />
          </label>
        </section>

        <section className="admin-form-card admin-add-status-card">
          <h2>Account Status</h2>

          <div className="admin-status-toggle">
            <button type="button" className="active" disabled>
              • Active
            </button>
          </div>

          <p>New Admin accounts are created as Active.</p>
        </section>

        <section className="admin-form-card admin-add-information-card">
          <h2>Account Information</h2>

          <div className="admin-add-account-meta">
            <div>
              <small>Date Created</small>
              <strong>Upon saving</strong>
            </div>

            <div>
              <small>Last Login</small>
              <strong>Not yet logged in</strong>
            </div>
          </div>

          <p>
            <Icon name="info" size={12} color="#0B6E99" />
            The password entered will be used for this Admin account.
          </p>
          <p>
            The profile photo is currently a local preview and is not uploaded
            to the database.
          </p>
        </section>

        {error && (
          <p role="alert" className="admin-photo-error">
            {error}
          </p>
        )}

        <div className="admin-add-account-actions">
          <button
            type="submit"
            className="admin-account-primary-btn"
            disabled={loading}
          >
            {loading ? 'Creating Admin...' : 'Save Admin'}
          </button>

          <button
            type="button"
            className="admin-account-secondary-btn"
            onClick={() => navigate('/admin/settings/admins')}
            disabled={loading}
          >
            Cancel
          </button>
        </div>
      </form>

      {showSuccess && createdAdmin && (
        <div className="admin-account-modal-overlay">
          <section
            className="admin-account-modal admin-add-success-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-add-success-title"
          >
            <span className="admin-add-success-icon">
              <Icon name="check" size={23} color="#FFFFFF" />
            </span>

            <h2 id="admin-add-success-title">
              Admin Added Successfully!
            </h2>

            <p>
              {createdAdmin.fullName} has been saved to the database
              and can now log in.
            </p>

            <button
              type="button"
              className="admin-account-primary-btn"
              onClick={() => navigate('/admin/settings/admins')}
            >
              Done
            </button>

            <button
              type="button"
              className="admin-account-secondary-btn"
              onClick={resetForm}
            >
              Add Another Admin
            </button>
          </section>
        </div>
      )}
    </div>
  )
}