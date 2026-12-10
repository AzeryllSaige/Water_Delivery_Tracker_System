
import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import Modal from '../components/Modal.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import {
  compressProfilePicture,
  formatProfileAddress,
  getProfileAddressFields,
  getProfile,
  uploadProfilePicture,
  getProfilePictureUrl,
} from '../services/api.js'
import './AdminSettings.css'

const summaryFields = [
  ['fullName', 'Full Name'],
  ['email', 'Email Address'],
  ['phoneNumber', 'Phone Number'],
  ['barangay', 'Barangay'],
  ['municipality', 'Municipality'],
  ['province', 'Province'],
  ['additionalNotes', 'Additional Notes'],
  ['profilePhoto', 'Profile Photo'],
]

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

const settingsGroups = [
  {
    title: 'Administration',
    rows: [settingsRows[0], settingsRows[5]],
  },
  {
    title: 'Store',
    rows: [settingsRows[1], settingsRows[2]],
  },
  {
    title: 'Security',
    rows: [settingsRows[3]],
  },
  {
    title: 'Preferences',
    rows: [settingsRows[4]],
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
  const { user, logout, updateAdminProfile, updateAdminAvatar } = useAuth()
  const fileInputRef = useRef(null)

  const [editing, setEditing] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [showSavedConfirmation, setShowSavedConfirmation] = useState(false)
  const [savedSummary, setSavedSummary] = useState(null)
  const [showLogoutConfirmation, setShowLogoutConfirmation] = useState(false)
  const [logoutError, setLogoutError] = useState('')

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [profilePicturePath, setProfilePicturePath] = useState('')
  const [previewPicture, setPreviewPicture] = useState('')
  const [pendingProfilePictureFile, setPendingProfilePictureFile] = useState(null)

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phoneNumber: '',
    barangay: '',
    municipality: '',
    province: '',
    additionalNotes: '',
  })
  const originalForm = useRef(form)
  const originalPhoto = useRef(
    user?.profilePicturePath || user?.profilePhoto || ''
  )

  useEffect(() => {
    let active = true

    async function loadProfile() {
      try {
        const profile = await getProfile()

        if (active) {
          const loadedProfile = { ...user, ...profile }
          const loadedForm = {
            fullName: loadedProfile.fullName || '',
            email: loadedProfile.email || '',
            phoneNumber: loadedProfile.phoneNumber || '',
            ...getProfileAddressFields(loadedProfile),
          }
          const loadedPicture =
            user?.profilePicturePath ||
            user?.profilePhoto ||
            profile.profilePicturePath ||
            ''

          setForm(loadedForm)
          originalForm.current = loadedForm
          setProfilePicturePath(loadedPicture)
          originalPhoto.current = loadedPicture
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
      if (previewPicture?.startsWith('blob:')) {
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

    setUploading(true)

    try {
      setPreviewPicture(await compressProfilePicture(file))
      setPendingProfilePictureFile(file)
      setSuccess('Profile picture uploaded successfully!')
    } catch (err) {
      setError(err.message || 'Failed to process profile picture.')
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
      let savedPicturePath = profilePicturePath
      if (pendingProfilePictureFile) {
        setUploading(true)
        try {
          const result = await uploadProfilePicture(pendingProfilePictureFile)
          savedPicturePath = result.profilePicturePath || ''
          if (!savedPicturePath) {
            throw new Error('The uploaded profile picture was not returned.')
          }
        } finally {
          setUploading(false)
        }
      }

      const locationFields = {
        barangay: form.barangay.trim(),
        municipality: form.municipality.trim(),
        province: form.province.trim(),
        additionalNotes: form.additionalNotes.trim(),
      }
      const savedForm = {
        ...form,
        fullName: form.fullName.trim(),
        phoneNumber: form.phoneNumber.trim(),
        ...locationFields,
      }
      const savedProfile = {
        ...savedForm,
        address: formatProfileAddress({ ...locationFields, address: '' }),
        profilePhoto: savedPicturePath,
      }

      await updateAdminProfile({
        fullName: savedProfile.fullName,
        email: savedProfile.email,
        phoneNumber: savedProfile.phoneNumber,
        ...locationFields,
        address: savedProfile.address,
      })
      if (pendingProfilePictureFile) {
        updateAdminAvatar(savedPicturePath)
      }

      const changedFields = [
        ...summaryFields
          .filter(([field]) =>
            field !== 'profilePhoto' &&
            savedProfile[field] !== originalForm.current?.[field]
          )
          .map(([field]) => field),
        ...(savedPicturePath !== originalPhoto.current ? ['profilePhoto'] : []),
      ]

      setForm(savedForm)
      setProfilePicturePath(savedPicturePath)
      setPreviewPicture('')
      setPendingProfilePictureFile(null)
      originalForm.current = savedForm
      originalPhoto.current = savedPicturePath
      setSavedSummary({ profile: savedProfile, changedFields })
      setEditing(false)
      setShowSavedConfirmation(true)
    } catch (err) {
      setError(err.message || 'Failed to update your account.')
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = () => {
    setError('')
    setSuccess('')
    setForm({ ...originalForm.current })
    setProfilePicturePath(originalPhoto.current)
    setPreviewPicture('')
    setPendingProfilePictureFile(null)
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
  const profileAddress =
    formatProfileAddress({ ...user, ...form }) || 'Not provided'

  const savedProfileRows = savedSummary
    ? summaryFields.map(([key, label]) => ({
      key,
      label,
      value: key === 'profilePhoto'
        ? savedSummary.changedFields.includes(key) ? 'Updated' : 'No change'
        : String(savedSummary.profile[key] || '').trim() || 'Not provided',
      changed: savedSummary.changedFields.includes(key),
    }))
    : []

  return (
    <div className="screen with-nav admin-screen admin-settings-screen">
      {!editing && (
        <section className="admin-profile-card" aria-label="Administrator profile">
          <div className="admin-profile-card-header">
            <span className="admin-profile-avatar">
              {displayedPicture ? (
                <img
                  src={displayedPicture}
                  alt="Administrator profile"
                />
              ) : (
                <Icon name="user" size={38} color="#0B6E99" />
              )}
            </span>

            <div className="admin-profile-identity">
              <h2>
                {loading
                  ? 'Loading account...'
                  : form.fullName || user?.name || 'Admin'}
              </h2>
              <span className="admin-profile-role">Administrator</span>
            </div>

            <button
              type="button"
              className="admin-profile-edit-link"
              onClick={() => {
                setError('')
                setSuccess('')
                setEditing(true)
              }}
            >
              Edit profile
            </button>
          </div>

          <section
            className="admin-profile-personal"
            aria-labelledby="admin-profile-personal-title"
          >
            <h2 id="admin-profile-personal-title">Personal information</h2>
            {[
              {
                label: 'Email address',
                value: form.email || user?.email || 'Not provided',
                icon: 'mail',
              },
              {
                label: 'Phone number',
                value: form.phoneNumber || user?.phoneNumber || 'Not provided',
                icon: 'phone',
              },
              {
                label: 'Location',
                value: profileAddress,
                icon: 'map-pin',
              },
            ].map((detail) => (
              <div className="admin-profile-detail-row" key={detail.label}>
                <span className="admin-profile-detail-icon">
                  <Icon name={detail.icon} size={18} color="#0B6E99" />
                </span>
                <span className="admin-profile-detail-copy">
                  <span>{detail.label}</span>
                  <strong>{detail.value}</strong>
                </span>
              </div>
            ))}
          </section>
        </section>
      )}

      {!editing && error && (
        <div className="admin-settings-feedback error">{error}</div>
      )}
      {!editing && success && (
        <div className="admin-settings-feedback success">{success}</div>
      )}

      {editing && (
        <section className="admin-settings-profile is-editing">
        <div className="admin-settings-edit-photo-card is-editing">
          <h2 className="admin-settings-edit-section-title">Profile Photo</h2>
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
              disabled={uploading || saving || loading}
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
              disabled={uploading || saving || loading}
            />
          </div>
          <p className="admin-settings-edit-photo-hint">
            Tap the camera icon to update your photo.
          </p>
        </div>

        {uploading && (
          <small>Uploading picture...</small>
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
          <section className="admin-settings-edit-personal">
            <h2 className="admin-settings-edit-section-title">Personal Information</h2>
            <form
              className="admin-settings-edit-form"
              onSubmit={handleSave}
            >
              <label className="admin-settings-input-field">
                <span className="admin-settings-input-icon">
                  <Icon name="user" size={16} color="#6b758c" />
                </span>
                <span className="admin-settings-input-content">
                  <span className="admin-settings-input-label">Full Name *</span>
                  <input
                    type="text"
                    name="fullName"
                    value={form.fullName}
                    onChange={handleChange}
                    required
                  />
                </span>
              </label>

              <label className="admin-settings-input-field">
                <span className="admin-settings-input-icon">
                  <Icon name="mail" size={16} color="#6b758c" />
                </span>
                <span className="admin-settings-input-content">
                  <span className="admin-settings-input-label">Email Address</span>
                  <input
                    type="email"
                    value={form.email}
                    disabled
                  />
                  <small>Email editing is not available yet.</small>
                </span>
              </label>

              <label className="admin-settings-input-field">
                <span className="admin-settings-input-icon">
                  <Icon name="phone" size={16} color="#6b758c" />
                </span>
                <span className="admin-settings-input-content">
                  <span className="admin-settings-input-label">Phone Number</span>
                  <input
                    type="tel"
                    name="phoneNumber"
                    value={form.phoneNumber}
                    onChange={handleChange}
                  />
                </span>
              </label>

              {[
                ['barangay', 'Barangay'],
                ['municipality', 'Municipality'],
                ['province', 'Province'],
                ['additionalNotes', 'Additional notes'],
              ].map(([field, label]) => (
                <label className="admin-settings-input-field" key={field}>
                  <span className="admin-settings-input-icon">
                    <Icon name="map-pin" size={16} color="#6b758c" />
                  </span>
                  <span className="admin-settings-input-content">
                    <span className="admin-settings-input-label">{label}</span>
                    <input
                      type="text"
                      name={field}
                      value={form[field]}
                      onChange={handleChange}
                    />
                  </span>
                </label>
              ))}

            </form>

            <footer className="admin-settings-edit-actions">
              <button
                type="button"
                className="admin-settings-cancel-btn"
                onClick={handleCancel}
                disabled={saving || uploading}
              >
                Cancel
              </button>

              <button
                type="button"
                className="admin-settings-save-btn"
                onClick={handleSave}
                disabled={saving || uploading}
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </footer>
          </section>
        )}
        </section>
      )}

      <section
        className="admin-account-settings-list"
        aria-label="Admin settings"
      >
        {settingsGroups.map((group) => (
          <section className="admin-settings-group" key={group.title}>
            <h2>{group.title}</h2>
            <div className="admin-settings-group-card">
              {group.rows.map((row) => (
                <SettingsRow
                  key={row.title}
                  row={row}
                  onNavigate={navigate}
                />
              ))}
            </div>
          </section>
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

      {showSavedConfirmation && savedSummary && (
        <Modal
          title="Saved Changes"
          buttonLabel="Done"
          overlayClassName="rider-save-modal-overlay"
          cardClassName="rider-save-modal-card"
          onClose={() => {
            setShowSavedConfirmation(false)
            setSavedSummary(null)
          }}
        >
          <p className="rider-save-modal-subtitle">
            Your administrator account details have been updated.
          </p>
          <div className="rider-save-modal-summary">
            {savedProfileRows.map((row) => (
              <div
                className={`rider-save-modal-row${row.changed ? ' is-updated' : ''}`}
                key={row.key}
              >
                <span className="rider-save-modal-label">{row.label}</span>
                <strong className="rider-save-modal-value">{row.value}</strong>
                {row.changed && (
                  <span className="rider-save-modal-updated">Updated</span>
                )}
              </div>
            ))}
          </div>
        </Modal>
      )}
    </div>
  )
}
