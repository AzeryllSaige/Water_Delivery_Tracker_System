
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import { useState, useEffect, useRef } from 'react'
import StatusBar from '../../components/StatusBar.jsx'
import BottomNav from '../../components/BottomNav.jsx'
import Icon from '../../components/Icon.jsx'
import Modal from '../../components/Modal.jsx'
import {
  compressProfilePicture,
  formatProfileAddress,
  getProfileAddressFields,
} from '../../services/api.js'
import { isEmail } from '../../utils/validators.js'
import '../ProfilePhotoUploadFeedback.css'

const summaryFields = [
  ['fullName', 'Full Name'],
  ['email', 'Email Address'],
  ['phoneNumber', 'Phone Number'],
  ['licenseNumber', 'License Number'],
  ['licensePlate', 'License Plate Number'],
  ['vehicleType', 'Vehicle Type'],
  ['barangay', 'Barangay'],
  ['municipality', 'Municipality'],
  ['province', 'Province'],
  ['additionalNotes', 'Additional Notes'],
  ['isActive', 'Account Status'],
  ['profilePhoto', 'Profile Photo'],
]

export default function RiderEditProfile() {
  const { user, updateRiderProfile } = useAuth()
  const navigate = useNavigate()

  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [photoError, setPhotoError] = useState('')
  const [photoSuccess, setPhotoSuccess] = useState('')
  const [photoProcessing, setPhotoProcessing] = useState(false)
  const [saved, setSaved] = useState(false)
  const [savedSummary, setSavedSummary] = useState(null)
  const photoInput = useRef(null)
  const originalData = useRef(null)
  const originalPhoto = useRef('')
  const [profilePhoto, setProfilePhoto] = useState('')

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phoneNumber: '',
    licenseNumber: '',
    licensePlate: '',
    vehicleType: '',
    isActive: true,
    barangay: '',
    municipality: '',
    province: '',
    additionalNotes: '',
  })

  // Load real user information from the backend profile.
  useEffect(() => {
    if (user) {
      const locationFields = getProfileAddressFields(user)
      const loadedFormData = {
        fullName: user.fullName || user.name || '',
        email: user.email || '',
        phoneNumber: user.phoneNumber || '',
        licenseNumber: user.licenseNumber || '',
        licensePlate: user.licensePlate || '',
        vehicleType: user.vehicleType || '',
        isActive: user.isActive ?? true,
        ...locationFields,
      }
      const loadedPhoto = user.profilePhoto || user.profilePicturePath || ''
      setFormData(loadedFormData)
      setProfilePhoto(loadedPhoto)
      originalData.current = loadedFormData
      originalPhoto.current = loadedPhoto
    }
  }, [user])

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  const handlePhotoChange = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''

    if (!file) return

    setPhotoError('')
    setPhotoSuccess('')

    if (!file.type.startsWith('image/')) {
      setPhotoError('Please choose an image file.')
      return
    }

    setPhotoProcessing(true)
    try {
      setProfilePhoto(await compressProfilePicture(file))
      setPhotoSuccess('Profile picture uploaded successfully!')
    } catch (error) {
      setPhotoError(error.message || 'Unable to process the selected photo.')
    } finally {
      setPhotoProcessing(false)
    }
  }

  const handleSave = async () => {
    setPhotoSuccess('')
    const locationFields = {
      barangay: formData.barangay.trim(),
      municipality: formData.municipality.trim(),
      province: formData.province.trim(),
      additionalNotes: formData.additionalNotes.trim(),
    }
    const profileToSave = {
      fullName: formData.fullName.trim(),
      email: formData.email.trim(),
      phoneNumber: formData.phoneNumber.trim(),
      licenseNumber: formData.licenseNumber.trim(),
      licensePlate: formData.licensePlate.trim(),
      vehicleType: formData.vehicleType.trim(),
      isActive: formData.isActive,
      ...locationFields,
      address: formatProfileAddress({ ...locationFields, address: '' }),
      profilePhoto,
    }

    if (
      !profileToSave.fullName ||
      !profileToSave.phoneNumber ||
      !profileToSave.licenseNumber
    ) {
      setError('Please complete your full name, phone number, and license number.')
      return
    }

    if (!isEmail(profileToSave.email)) {
      setError('Please enter a valid email address.')
      return
    }

    setSaving(true)
    setError('')

    try {
      const changedFields = [
        ...Object.keys(profileToSave).filter((field) => {
          if (field === 'profilePhoto') return false
          return profileToSave[field] !== originalData.current?.[field]
        }),
        ...(profilePhoto !== originalPhoto.current ? ['profilePhoto'] : []),
      ]

      await updateRiderProfile(profileToSave)
      setSavedSummary({ profile: profileToSave, changedFields })

      setSaved(true)
    } catch (saveError) {
      setError(saveError.message || 'Unable to save profile changes. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = () => {
    setPhotoSuccess('')
    navigate('/rider/profile')
  }

  const savedProfileRows = savedSummary
    ? summaryFields.map(([key, label]) => ({
      key,
      label,
      value: key === 'isActive'
        ? savedSummary.profile.isActive ? 'Active' : 'Inactive'
        : key === 'profilePhoto'
          ? savedSummary.changedFields.includes(key) ? 'Updated' : 'No change'
          : String(savedSummary.profile[key] || '').trim() || 'Not provided',
      changed: savedSummary.changedFields.includes(key),
    }))
    : []

  return (
    <div className="screen with-nav edit-rider-screen">
      <StatusBar />

      {/* Header */}
      <header className="edit-rider-header">
        <Link
          to="/rider/profile"
          className="back-btn"
          onClick={() => setPhotoSuccess('')}
        >
          <Icon name="chevron-left" size={19} color="#141a29" />
        </Link>
        <h1 className="edit-rider-title">Edit Rider</h1>
      </header>

      {/* Content */}
      <main className="edit-rider-content">
        {/* Profile Photo Section */}
        <section className="profile-photo-section">
          <div className="photo-card">
            <h2 className="section-title">Profile Photo</h2>
            <div className="photo-preview">
              <button
                type="button"
                className="avatar-placeholder"
                onClick={() => photoInput.current?.click()}
                disabled={photoProcessing || saving}
                aria-label={profilePhoto ? 'Change profile photo' : 'Add profile photo'}
                style={{
                  border: 0,
                  padding: 0,
                  cursor: 'pointer',
                }}
              >
                {profilePhoto
                  ? (
                    <img
                      src={profilePhoto}
                      alt=""
                      style={{
                        width: '100%',
                        height: '100%',
                        borderRadius: '50%',
                        objectFit: 'cover',
                      }}
                    />
                  )
                  : <Icon name="user" size={40} color="#6b758c" />}
                <span className="camera-badge" aria-hidden="true">
                  <Icon name="camera" size={16} color="#fff" />
                </span>
              </button>
              <input
                ref={photoInput}
                type="file"
                accept="image/*"
                hidden
                aria-label="Choose profile photo"
                onChange={handlePhotoChange}
                disabled={photoProcessing || saving}
              />
            </div>
            <p className="photo-hint">
              Tap the camera icon to update your photo.
            </p>
            {photoError && (
              <p className="form-error" role="alert">
                {photoError}
              </p>
            )}
          </div>
        </section>

        {photoSuccess && (
          <div className="profile-photo-upload-feedback success" role="status">
            {photoSuccess}
          </div>
        )}

        {/* Personal Information Section */}
        <section className="personal-info-section">
          <h2 className="section-title">Personal Information</h2>

          <div className="info-card">
            {/* Full Name */}
            <div className="input-field">
              <div className="input-icon">
                <Icon name="user" size={21} color="#6b758c" />
              </div>

              <div className="input-content">
                <label className="input-label">Full Name *</label>
                <input
                  type="text"
                  value={formData.fullName}
                  onChange={(e) => handleInputChange('fullName', e.target.value)}
                  className="input-value"
                  placeholder="Full Name"
                />
              </div>
            </div>

            {/* Email Address */}
            <div className="input-field">
              <div className="input-icon">
                <Icon name="mail" size={21} color="#6b758c" />
              </div>

              <div className="input-content">
                <label className="input-label">Email Address</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  className="input-value"
                  placeholder="Email Address"
                />
              </div>
            </div>

            {/* Phone Number */}
            <div className="input-field">
              <div className="input-icon">
                <Icon name="phone" size={21} color="#6b758c" />
              </div>

              <div className="input-content">
                <label className="input-label">Phone Number *</label>
                <input
                  type="tel"
                  value={formData.phoneNumber}
                  onChange={(e) => handleInputChange('phoneNumber', e.target.value)}
                  className="input-value"
                  placeholder="Phone Number"
                />
              </div>
            </div>

            {/* License Number */}
            <div className="input-field license-field">
              <div className="input-icon">
                <Icon name="id-card" size={21} color="#0b7aad" />
              </div>

              <div className="input-content">
                <label className="input-label">License Number *</label>
                <input
                  type="text"
                  value={formData.licenseNumber}
                  onChange={(e) => handleInputChange('licenseNumber', e.target.value)}
                  className="input-value"
                  placeholder="License Number"
                />
              </div>
            </div>

            {/* License Plate Number */}
            <div className="input-field">
              <div className="input-icon">
                <Icon name="id-card" size={21} color="#0b7aad" />
              </div>

              <div className="input-content">
                <label className="input-label">License Plate Number</label>
                <input
                  type="text"
                  value={formData.licensePlate}
                  onChange={(e) => handleInputChange('licensePlate', e.target.value)}
                  className="input-value"
                  placeholder="License Plate Number"
                />
              </div>
            </div>

            {/* Vehicle Type */}
            <div className="input-field">
              <div className="input-icon">
                <Icon name="bike" size={21} color="#6b758c" />
              </div>

              <div className="input-content">
                <label className="input-label">Vehicle Type</label>
                <input
                  type="text"
                  value={formData.vehicleType}
                  onChange={(e) => handleInputChange('vehicleType', e.target.value)}
                  className="input-value"
                  placeholder="Vehicle Type"
                />
              </div>
            </div>

            {[
              ['barangay', 'Barangay'],
              ['municipality', 'Municipality'],
              ['province', 'Province'],
              ['additionalNotes', 'Additional notes'],
            ].map(([field, label]) => (
              <div className="input-field" key={field}>
                <div className="input-icon">
                  <Icon name="map-pin" size={21} color="#6b758c" />
                </div>
                <div className="input-content">
                  <label className="input-label" htmlFor={`rider-${field}`}>
                    {label}
                  </label>
                  <input
                    id={`rider-${field}`}
                    type="text"
                    value={formData[field]}
                    onChange={(e) => handleInputChange(field, e.target.value)}
                    className="input-value"
                    placeholder={label}
                  />
                </div>
              </div>
            ))}
          </div>

          <section className="account-status-section">
            <h2 className="section-title">Account Status</h2>
            <div className="status-card">
              <div className="status-options" role="group" aria-label="Account status">
                {[true, false].map((isActive) => (
                  <button
                    key={String(isActive)}
                    type="button"
                    className={`status-btn${formData.isActive === isActive ? ' active' : ''}`}
                    aria-pressed={formData.isActive === isActive}
                    onClick={() => handleInputChange('isActive', isActive)}
                  >
                    <span className={`status-dot ${isActive ? 'active' : 'inactive'}`} />
                    <span className="status-label">{isActive ? 'Active' : 'Inactive'}</span>
                  </button>
                ))}
              </div>
            </div>
          </section>

          <footer className="edit-rider-footer">
            <button
              type="button"
              className="footer-btn cancel-btn"
              onClick={handleCancel}
              disabled={saving || photoProcessing}
            >
              Cancel
            </button>

            <button
              type="button"
              className="footer-btn save-btn"
              onClick={handleSave}
              disabled={saving || photoProcessing}
            >
              {saving ? 'Saving...' : photoProcessing ? 'Preparing photo...' : 'Save Changes'}
            </button>
          </footer>

          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
        </section>
      </main>

      <BottomNav />

      {saved && (
        <Modal
          title="Saved Changes"
          buttonLabel="Done"
          onClose={() => navigate('/rider/profile')}
          overlayClassName="rider-save-modal-overlay"
          cardClassName="rider-save-modal-card"
        >
          <p className="rider-save-modal-subtitle">
            Your rider profile details have been updated.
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
