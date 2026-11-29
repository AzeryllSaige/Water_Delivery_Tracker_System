import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { updatePassword } from '../services/api.js'

export default function AdminChangePassword() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPasswords, setShowPasswords] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [showUpdated, setShowUpdated] = useState(false)

  const requirements = [
    { label: 'At least 8 characters', met: newPassword.length >= 8 },
    { label: 'One uppercase letter and one number', met: /[A-Z]/.test(newPassword) && /[0-9]/.test(newPassword) },
    { label: 'Different from your current password', met: Boolean(newPassword) && newPassword !== currentPassword },
  ]

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    if (!currentPassword || requirements.some((requirement) => !requirement.met)) {
      setError('Enter your current password and meet all password requirements.')
      return
    }
    if (newPassword !== confirmPassword) {
      setError('Your new passwords do not match.')
      return
    }
    if (saving) return

    setSaving(true)
    try {
      await updatePassword(user?.email || '', currentPassword, newPassword)
      setShowUpdated(true)
    } catch (updateError) {
      setError(updateError.message || 'Could not update password. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const backToSecurity = () => navigate('/admin/settings/security')

  return (
    <div className="screen with-nav admin-screen admin-change-password-screen">
      <header className="admin-page-header">
        <button className="admin-back-btn" onClick={backToSecurity} aria-label="Back to Security">
          <Icon name="arrow-left" size={19} color="#0B6E99" />
        </button>
        <h1>Change Password</h1>
      </header>

      <form className="admin-password-form-card" onSubmit={handleSubmit}>
        <label className="admin-password-field">
          <span>Current password</span>
          <input
            required
            type={showPasswords ? 'text' : 'password'}
            autoComplete="current-password"
            placeholder="Enter current password"
            value={currentPassword}
            onChange={(event) => setCurrentPassword(event.target.value)}
          />
        </label>
        <label className="admin-password-field">
          <span>New password</span>
          <input
            required
            type={showPasswords ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="Enter new password"
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
          />
        </label>
        <label className="admin-password-field">
          <span>Confirm new password</span>
          <input
            required
            type={showPasswords ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="Re-enter new password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
          />
        </label>

        <label className="admin-password-show">
          <input type="checkbox" checked={showPasswords} onChange={(event) => setShowPasswords(event.target.checked)} />
          <span>Show passwords</span>
        </label>

        <ul className="admin-password-requirements">
          {requirements.map(({ label, met }) => (
            <li className={met ? 'met' : ''} key={label}>
              <span aria-hidden="true">{met ? '✓' : '○'}</span>
              {label}
            </li>
          ))}
        </ul>

        {error && <p className="admin-password-error" role="alert">{error}</p>}

        <div className="admin-password-actions">
          <button type="submit" className="admin-account-primary-btn" disabled={saving}>
            {saving ? 'Updating…' : 'Update password'}
          </button>
          <button type="button" className="admin-account-secondary-btn" onClick={backToSecurity}>Cancel</button>
        </div>
      </form>

      {showUpdated && (
        <div className="admin-account-modal-overlay">
          <section className="admin-account-modal admin-store-saved-modal admin-password-updated-modal" role="dialog" aria-modal="true" aria-labelledby="admin-password-updated-title">
            <span className="admin-store-saved-icon"><Icon name="check" size={23} color="#FFFFFF" /></span>
            <h2 id="admin-password-updated-title">Password Updated</h2>
            <button type="button" className="admin-account-primary-btn" onClick={backToSecurity}>Back</button>
          </section>
        </div>
      )}
    </div>
  )
}
