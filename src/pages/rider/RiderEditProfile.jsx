import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import { useState, useEffect, useRef } from 'react'
import StatusBar from '../../components/StatusBar.jsx'
import Icon from '../../components/Icon.jsx'
import Modal from '../../components/Modal.jsx'
import { isEmail } from '../../utils/validators.js'

export default function RiderEditProfile() {
  const { user, updateRiderProfile } = useAuth()
  const navigate = useNavigate()
  const [accountStatus, setAccountStatus] = useState('active') // active, inactive
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  const [photo, setPhoto] = useState('')
  const photoInput = useRef(null)
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    licensePlate: ''
  })

  // Load user data
  useEffect(() => {
    if (user) {
      setFormData({
        fullName: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        licensePlate: user.licensePlate || ''
      })
      setPhoto(user.photo || '')
      setAccountStatus(user.accountStatus || 'active')
    }
  }, [user])

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleAccountStatusChange = (status) => {
    setAccountStatus(status)
  }

  const handlePhotoChange = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError('Choose an image file for your profile photo.')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Choose an image smaller than 5 MB.')
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhoto(reader.result)
        setError('')
      }
    }
    reader.onerror = () => setError('Unable to read this image. Please choose another one.')
    reader.readAsDataURL(file)
  }

  const handleSave = async () => {
    if (!formData.fullName.trim() || !isEmail(formData.email) || !formData.phone.trim() || !formData.licensePlate.trim()) {
      setError('Complete the required fields with a valid email address.')
      return
    }

    setSaving(true)
    setError('')
    try {
      await updateRiderProfile({ ...formData, accountStatus, photo })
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
    <div className="screen edit-rider-screen">
      <StatusBar />

      {/* Header */}
      <header className="edit-rider-header">
        <Link to="/rider/profile" className="back-btn">
          <Icon name="chevron-left" size={19} />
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
                {photo
                  ? <img src={photo} alt="Rider profile" className="rider-photo-preview" />
                  : <Icon name="user" size={40} color="#6b758c" />}
              </div>
              <button
                type="button"
                className="camera-badge"
                onClick={() => photoInput.current?.click()}
                aria-label="Choose a profile photo"
              >
                <Icon name="camera" size={16} color="#fff" />
              </button>
              <input
                ref={photoInput}
                type="file"
                accept="image/*"
                capture="user"
                className="photo-file-input"
                onChange={handlePhotoChange}
                aria-label="Upload a profile photo"
              />
            </div>
            <p className="photo-hint">Tap the camera icon to upload or take a new photo.</p>
          </div>
        </section>

        {/* Personal Information Section */}
        <section className="personal-info-section">
          <h2 className="section-title">Personal Information</h2>
          <div className="info-card">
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
                  readOnly
                />
              </div>
              <div className="lock-icon">
                <Icon name="lock" size={22} color="#cbd5e1" />
              </div>
            </div>

            <div className="input-field">
              <div className="input-icon">
                <Icon name="mail" size={21} color="#6b758c" />
              </div>
              <div className="input-content">
                <label className="input-label">Email Address *</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  className="input-value"
                  placeholder="Email Address"
                />
              </div>
            </div>

            <div className="input-field">
              <div className="input-icon">
                <Icon name="phone" size={21} color="#6b758c" />
              </div>
              <div className="input-content">
                <label className="input-label">Phone Number *</label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                  className="input-value"
                  placeholder="Phone Number"
                />
              </div>
            </div>

            <div className="input-field license-field">
              <div className="input-icon">
                <Icon name="id-card" size={21} color="#0b7aad" />
              </div>
              <div className="input-content">
                <label className="input-label">License Plate Number *</label>
                <input
                  type="text"
                  value={formData.licensePlate}
                  onChange={(e) => handleInputChange('licensePlate', e.target.value)}
                  className="input-value"
                  placeholder="License Plate Number"
                />
              </div>
            </div>
          </div>
          {error && <p className="form-error" role="alert">{error}</p>}
        </section>

        {/* Account Status Section */}
        <section className="account-status-section">
          <h2 className="section-title">Account Status</h2>
          <div className="status-card">
            <div className="status-options">
              <button
                className={`status-btn ${accountStatus === 'active' ? 'active' : ''}`}
                onClick={() => handleAccountStatusChange('active')}
              >
                <span className="status-dot active" />
                <span className="status-label">Active</span>
              </button>
              <button
                className={`status-btn ${accountStatus === 'inactive' ? 'active' : ''}`}
                onClick={() => handleAccountStatusChange('inactive')}
              >
                <span className="status-dot inactive" />
                <span className="status-label">Inactive</span>
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Footer Actions */}
      <footer className="edit-rider-footer">
        <button type="button" className="footer-btn cancel-btn" onClick={handleCancel}>
          Cancel
        </button>
        <button type="button" className="footer-btn save-btn" onClick={handleSave} disabled={saving}>
          {saving ? 'Saving…' : 'Save Changes'}
        </button>
      </footer>

      {saved && (
        <Modal title="Saved Changes" buttonLabel="Done" onClose={() => navigate('/rider/profile')}>
          Your rider profile has been updated.
        </Modal>
      )}
    </div>
  )
}