
import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import Modal from '../components/Modal.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import {
  getProfile,
  updateRiderProfile,
  uploadProfilePicture,
  getProfilePictureUrl,
} from '../services/api.js'
import './AdminSettings.css'

const settingsRows = [
  {
    title: 'Manage Users',
    subtitle: 'Add, remove, and manage user accounts',
    icon: 'user',
    path: '/admin/settings/users',
  },
  {
    title: 'Store Settings',
    subtitle: 'Update store information and preferences',
    icon: 'settings',
    path: '/admin/settings/store',
  },
  {
    title: 'Payment Settings',
    subtitle: 'Manage GCash QR code and payment details',
    icon: 'credit-card',
    path: '/admin/settings/store/payment',
  },
  {
    title: 'Security',
    subtitle: 'Manage security settings and access',
    icon: 'lock',
    path: '/admin/settings/security',
  },
  {
    title: 'Application Settings',
    subtitle: 'Configure app preferences',
    icon: 'settings',
    path: '/admin/settings/application',
  },
  {
    title: 'Disabled Accounts',
    subtitle: 'Manage disabled accounts',
    icon: 'info',
    path: '/admin/settings/disabled',
  },
]

function SettingsRow({ row, onNavigate }) {
  return (
    <button
      type="button"
      className="admin-account-setting-row"
      onClick={() => onNavigate(row.path)}
    >
      <span className="admin-account-setting-icon">
        <Icon name={row.icon} size={16} color="#0B6E99" />
      </span>

      <span className="admin-account-setting-copy">
        <strong>{row.title}</strong>
        <small>{row.subtitle}</small>
      </span>

      <Icon name="chevron-right" size={16} color="#94A3B8" />
    </button>
  )
}

export default function AdminSettings() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const fileInputRef = useRef(null)

  const [editing, setEditing] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [showLogoutConfirmation, setShowLogoutConfirmation] = useState(false)
  const [logoutError, setLogoutError] = useState('')

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [profilePicturePath, setProfilePicturePath] = useState('')
  const [previewPicture, setPreviewPicture] = useState('')

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phoneNumber: '',
    address: '',
  })

  useEffect(() => {
    let active = true

    async function loadProfile() {
      try {
        const profile = await getProfile()

        if (active) {
          setForm({
            fullName: profile.fullName || '',
            email: profile.email || '',
            phoneNumber: profile.phoneNumber || '',
            address: profile.address || '',
          })

          setProfilePicturePath(profile.profilePicturePath || '')
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Unable to load account information.')
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    loadProfile()

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    return () => {
      if (previewPicture) {
        URL.revokeObjectURL(previewPicture)
      }
    }
  }, [previewPicture])

  const handleChange = (event) => {
    const { name, value } = event.target

    setForm((current) => ({
      ...current,
      [name]: value,
    }))
  }

  const handlePictureSelection = async (event) => {
    const file = event.target.files?.[0]

    if (!file) return

    setError('')
    setSuccess('')

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp',
    ]

    if (!allowedTypes.includes(file.type)) {
      setError('Please select a JPG, PNG, or WEBP image.')
      event.target.value = ''
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Image must not exceed 5 MB.')
      event.target.value = ''
      return
    }

    const temporaryPreview = URL.createObjectURL(file)

    setPreviewPicture(temporaryPreview)
    setUploading(true)

    try {
      const result = await uploadProfilePicture(file)

      setProfilePicturePath(result.profilePicturePath || '')
      setPreviewPicture('')
      setSuccess('Profile picture uploaded successfully!')
    } catch (err) {
      setPreviewPicture('')
      setError(err.message || 'Failed to upload profile picture.')
    } finally {
      setUploading(false)
      event.target.value = ''
    }
  }

  const handleSave = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (!form.fullName.trim()) {
      setError('Full name is required.')
      return
    }

    setSaving(true)

    try {
      await updateRiderProfile(user.id, {
        fullName: form.fullName.trim(),
        phoneNumber: form.phoneNumber.trim(),
        address: form.address.trim(),
      })

      setSuccess('Your account information has been updated.')
      setEditing(false)
    } catch (err) {
      setError(err.message || 'Failed to update your account.')
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = () => {
    setError('')
    setSuccess('')
    setEditing(false)
  }

  const handleLogout = async () => {
    try {
      await logout()
      navigate('/login', { replace: true })
    } catch (error) {
      setLogoutError(error.message || 'Unable to log out. Please try again.')
    }
  }

  const displayedPicture =
    previewPicture || getProfilePictureUrl(profilePicturePath)

  return (
    <div className="screen with-nav admin-screen admin-settings-screen">
      <header className="admin-page-header">
        <button
          className="admin-back-btn"
          onClick={() => navigate('/admin')}
          aria-label="Back to dashboard"
        >
          <Icon name="arrow-left" size={19} color="#0B6E99" />
        </button>

        <h1>Admin Settings</h1>
      </header>

      <section className="admin-settings-profile">
        <div className="admin-settings-picture-wrapper">
          {displayedPicture ? (
            <img
              src={displayedPicture}
              alt="Administrator profile"
              className="admin-settings-profile-picture"
            />
          ) : (
            <span className="admin-settings-avatar">
              <Icon name="user" size={30} color="#0B6E99" />
            </span>
          )}

          <button
            type="button"
            className="admin-settings-picture-edit"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading || loading}
            aria-label="Upload profile picture"
            title="Upload profile picture"
          >
            <Icon name="camera" size={16} color="#FFFFFF" />
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            hidden
            onChange={handlePictureSelection}
          />
        </div>

        {loading ? (
          <strong>Loading account...</strong>
        ) : (
          <>
            <strong>{form.fullName || user?.name || 'Admin'}</strong>
            <span className="admin-settings-email">
              {form.email || user?.email || ''}
            </span>
            <span className="admin-settings-role">Administrator</span>
          </>
        )}

        {uploading && (
          <small>Uploading picture...</small>
        )}

        {!editing && (
          <button
            type="button"
            className="admin-settings-edit-btn"
            onClick={() => {
              setError('')
              setSuccess('')
              setEditing(true)
            }}
          >
            <Icon name="edit-2" size={16} />
            Edit My Account
          </button>
        )}

        {error && (
          <div className="admin-settings-feedback error">
            {error}
          </div>
        )}

        {success && (
          <div className="admin-settings-feedback success">
            {success}
          </div>
        )}

        {editing && (
          <form
            className="admin-settings-edit-form"
            onSubmit={handleSave}
          >
            <label>
              Full Name
              <input
                type="text"
                name="fullName"
                value={form.fullName}
                onChange={handleChange}
                required
              />
            </label>

            <label>
              Email Address
              <input
                type="email"
                value={form.email}
                disabled
              />
              <small>Email editing is not available yet.</small>
            </label>

            <label>
              Phone Number
              <input
                type="tel"
                name="phoneNumber"
                value={form.phoneNumber}
                onChange={handleChange}
              />
            </label>

            <label>
              Address
              <textarea
                name="address"
                rows="3"
                value={form.address}
                onChange={handleChange}
              />
            </label>

            <div className="admin-settings-edit-actions">
              <button
                type="button"
                className="admin-settings-cancel-btn"
                onClick={handleCancel}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="admin-settings-save-btn"
                disabled={saving}
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        )}
      </section>

      <section
        className="admin-account-settings-list"
        aria-label="Admin settings"
      >
        {settingsRows.map((row) => (
          <SettingsRow
            key={row.title}
            row={row}
            onNavigate={navigate}
          />
        ))}
      </section>

      <button
        type="button"
        className="admin-settings-logout"
        onClick={() => {
          setLogoutError('')
          setShowLogoutConfirmation(true)
        }}
      >
        Log out
      </button>

      {showLogoutConfirmation && (
        <Modal
          title="Are you sure you want to log out?"
          icon="info"
          overlayClassName="logout-confirm-overlay"
          cardClassName="logout-confirm-card"
          buttonLabel="Yes"
          onClose={handleLogout}
          secondaryLabel="No"
          onSecondary={() => {
            setLogoutError('')
            setShowLogoutConfirmation(false)
          }}
        >
          {logoutError || 'You will be signed out of your account.'}
        </Modal>
      )}
    </div>
  )
}
