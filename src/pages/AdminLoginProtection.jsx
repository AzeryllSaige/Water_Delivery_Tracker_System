
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import {
  getSecuritySettings,
  updateSecuritySettings,
} from '../services/api.js'

export default function AdminLoginProtection() {
  const navigate = useNavigate()

  const [maxAttempts, setMaxAttempts] = useState('5')
  const [lockoutDuration, setLockoutDuration] = useState('15')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadSettings() {
      try {
        const data = await getSecuritySettings()
        setMaxAttempts(String(data.maxFailedLoginAttempts))
        setLockoutDuration(String(data.lockoutDurationMinutes))
      } catch (err) {
        setError(err.message || 'Failed to load security settings.')
      } finally {
        setLoading(false)
      }
    }

    loadSettings()
  }, [])

  async function handleSave() {
    setSaving(true)
    setMessage('')
    setError('')

    try {
      const data = await updateSecuritySettings({
        maxFailedLoginAttempts: Number(maxAttempts),
        lockoutDurationMinutes: Number(lockoutDuration),
      })

      setMaxAttempts(String(data.maxFailedLoginAttempts))
      setLockoutDuration(String(data.lockoutDurationMinutes))
      setMessage('Security settings saved successfully.')
    } catch (err) {
      setError(err.message || 'Failed to save security settings.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="screen with-nav admin-screen">
      <header className="admin-page-header">
        <button
          type="button"
          onClick={() => navigate('/admin/settings/security')}
          aria-label="Back"
        >
          <Icon name="arrow-left" size={20} />
        </button>
        <h1>Failed Login Protection</h1>
      </header>

      <main style={{ padding: '20px' }}>
        <p>
          Configure how many unsuccessful login attempts are allowed before
          an account is temporarily locked.
        </p>

        {loading ? (
          <p>Loading security settings...</p>
        ) : (
          <>
            <label htmlFor="maxAttempts">
              Maximum failed login attempts
            </label>
            <select
              id="maxAttempts"
              value={maxAttempts}
              onChange={(e) => setMaxAttempts(e.target.value)}
              style={{ display: 'block', width: '100%', padding: '12px', margin: '10px 0 20px' }}
            >
              <option value="3">3 attempts</option>
              <option value="5">5 attempts</option>
              <option value="10">10 attempts</option>
            </select>

            <label htmlFor="lockoutDuration">
              Account lockout duration
            </label>
            <select
              id="lockoutDuration"
              value={lockoutDuration}
              onChange={(e) => setLockoutDuration(e.target.value)}
              style={{ display: 'block', width: '100%', padding: '12px', margin: '10px 0 20px' }}
            >
              <option value="5">5 minutes</option>
              <option value="10">10 minutes</option>
              <option value="15">15 minutes</option>
            </select>

            {message && <p style={{ color: 'green' }}>{message}</p>}
            {error && <p style={{ color: 'red' }}>{error}</p>}

            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              style={{ width: '100%', padding: '14px' }}
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </>
        )}
      </main>
    </div>
  )
}
