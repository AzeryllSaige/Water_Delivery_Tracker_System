
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import { useState, useEffect } from 'react'
import StatusBar from '../../components/StatusBar.jsx'
import BottomNav from '../../components/BottomNav.jsx'
import Icon from '../../components/Icon.jsx'
import Modal from '../../components/Modal.jsx'

export default function RiderEditProfile() {
  const { user, updateRiderProfile } = useAuth()
  const navigate = useNavigate()

  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phoneNumber: '',
    licenseNumber: '',
    address: '',
  })

  // Load real user information from the backend profile.
  useEffect(() => {
    if (user) {
      setFormData({
        fullName: user.fullName || user.name || '',
        email: user.email || '',
        phoneNumber: user.phoneNumber || '',
        licenseNumber: user.licenseNumber || '',
        address: user.address || '',
      })
    }
  }, [user])

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  const handleSave = async () => {
    if (
      !formData.fullName.trim() ||
      !formData.phoneNumber.trim() ||
      !formData.licenseNumber.trim()
    ) {
      setError('Please complete your full name, phone number, and license number.')
      return
    }

    setSaving(true)
    setError('')

    try {
      await updateRiderProfile({
        fullName: formData.fullName.trim(),
        phoneNumber: formData.phoneNumber.trim(),
        licenseNumber: formData.licenseNumber.trim(),
        address: formData.address.trim(),
      })

      setSaved(true)
    } catch (saveError) {
      setError(saveError.message || 'Unable to save profile changes. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = () => {
    navigate('/rider/profile')
  }

  return (
    <div className="screen with-nav">
      <StatusBar />

      {/* Header */}
      <header className="edit-rider-header">
        <Link to="/rider/profile" className="back-btn">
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
              <div className="avatar-placeholder">
                <Icon name="user" size={40} color="#6b758c" />
              </div>
              <div className="camera-badge">
                <Icon name="camera" size={16} color="#fff" />
              </div>
            </div>
            <p className="photo-hint">
              Profile photo upload is not available yet.
            </p>
          </div>
        </section>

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

            {/* Email - Read Only */}
            <div className="input-field">
              <div className="input-icon">
                <Icon name="mail" size={21} color="#6b758c" />
              </div>

              <div className="input-content">
                <label className="input-label">Email Address</label>
                <input
                  type="email"
                  value={formData.email}
                  className="input-value"
                  placeholder="Email Address"
                  readOnly
                />
              </div>

              <div className="lock-icon">
                <Icon name="lock" size={22} color="#cbd5e1" />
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

            {/* Address */}
            <div className="input-field">
              <div className="input-icon">
                <Icon name="map-pin" size={21} color="#6b758c" />
              </div>

              <div className="input-content">
                <label className="input-label">Address</label>
                <input
                  type="text"
                  value={formData.address}
                  onChange={(e) => handleInputChange('address', e.target.value)}
                  className="input-value"
                  placeholder="Home Address"
                />
              </div>
            </div>
          </div>

          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
        </section>
      </main>

      {/* Footer Actions */}
      <footer className="edit-rider-footer">
        <button
          type="button"
          className="footer-btn cancel-btn"
          onClick={handleCancel}
          disabled={saving}
        >
          Cancel
        </button>

        <button
          type="button"
          className="footer-btn save-btn"
          onClick={handleSave}
          disabled={saving}
        >
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </footer>

      <BottomNav />

      {saved && (
        <Modal
          title="Saved Changes"
          buttonLabel="Done"
          onClose={() => navigate('/rider/profile')}
        >
          Your rider profile has been updated successfully.
        </Modal>
      )}
    </div>
  )
}
