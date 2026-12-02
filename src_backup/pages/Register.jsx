import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
<<<<<<< HEAD
import StatusBar from '../components/StatusBar.jsx'
=======
>>>>>>> ef23007e8884ce5b3faa9593bbcbdb75b55c45e7
import AuthCardLogo from '../components/AuthCardLogo.jsx'
import Modal from '../components/Modal.jsx'
import PrivacyNotice from '../components/PrivacyNotice.jsx'
import * as api from '../services/api.js'
import { isEmail, isStrongPassword } from '../utils/validators.js'

export default function Register() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', code: '', password: '' })
  const [consent, setConsent] = useState(false)
  const [codeMsg, setCodeMsg] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [showPrivacy, setShowPrivacy] = useState(false)
  const [created, setCreated] = useState(false)

  const update = (key) => (e) => setForm({ ...form, [key]: e.target.value })

  const sendCode = async () => {
    if (!isEmail(form.email)) return setError('Enter a valid email first, then tap “Send code”.')
    setError('')
    setSending(true)
<<<<<<< HEAD
    try {
      await api.sendVerificationCode(form.email)
      setCodeMsg('Code sent. Check your email. (Demo code: 123456)')
    } catch (err) {
      setError(err.message || 'Unable to send a verification code. Please try again.')
    } finally {
      setSending(false)
    }
=======
    await api.sendVerificationCode(form.email)
    setSending(false)
    setCodeMsg('Code sent. Check your email. (Demo code: 123456)')
>>>>>>> ef23007e8884ce5b3faa9593bbcbdb75b55c45e7
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name.trim() || !form.email.trim() || !form.code.trim() || !form.password)
      return setError('Please fill in all fields.')
    if (!isEmail(form.email)) return setError('Please enter a valid email address.')
    if (!isStrongPassword(form.password))
      return setError('Password must be at least 8 characters with a letter and a number.')
    if (!consent) return setError('Please agree to the Privacy Notice to continue.')
    setError('')
    setBusy(true)
    try {
      await api.register(form)
      setCreated(true)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="screen">
<<<<<<< HEAD
      <StatusBar />
=======
>>>>>>> ef23007e8884ce5b3faa9593bbcbdb75b55c45e7
      <div className="reg-content">
        <form className="reg-card" onSubmit={handleSubmit} noValidate>
          <AuthCardLogo />

          <div>
            <h1 className="reg-title">Create account</h1>
            <p className="reg-sub">Join us in a few simple steps</p>
          </div>

          <div className="field">
            <label htmlFor="name">Full name</label>
            <input id="name" className="reg-input" placeholder="Your name" autoComplete="name"
              value={form.name} onChange={update('name')} />
          </div>

          <div className="field">
            <label htmlFor="email">Email</label>
            <input id="email" className="reg-input" type="email" placeholder="you@example.com" autoComplete="email"
              value={form.email} onChange={update('email')} />
          </div>

          <div className="field code-field">
            <label htmlFor="code">Verification code</label>
            <input id="code" className="reg-input" placeholder="Enter code" inputMode="numeric"
              value={form.code} onChange={update('code')} />
            <button type="button" className="send-code" onClick={sendCode} disabled={sending}>
              {sending ? 'Sending…' : 'Send code'}
            </button>
            {codeMsg && <p className="form-ok" role="status">{codeMsg}</p>}
          </div>

          <div className="field">
            <label htmlFor="password">Password</label>
            <input id="password" className="reg-input" type="password" placeholder="Create a password"
              autoComplete="new-password" value={form.password} onChange={update('password')} />
          </div>

          <label className="consent">
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
            <span>
              I agree to the{' '}
              <button type="button" className="link-inline" onClick={() => setShowPrivacy(true)}>Privacy Notice</button>
            </span>
          </label>

          {error && <p className="form-error" role="alert">{error}</p>}

          <button type="submit" className="reg-btn" disabled={busy}>
            {busy ? <span className="spinner light" /> : 'Create Account'}
          </button>
        </form>

        <Link to="/login" className="reg-login-link">Already have an account? Log in</Link>
      </div>

      {showPrivacy && <PrivacyNotice onClose={() => setShowPrivacy(false)} />}
      {created && (
        <Modal title="ACCOUNT CREATED" buttonLabel="Continue to log in" onClose={() => navigate('/login')}>
          Your AquaTrack account was created successfully. You can now log in.
        </Modal>
      )}
    </div>
  )
}
