import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
<<<<<<< HEAD
import StatusBar from '../components/StatusBar.jsx'
import AuthCardLogo from '../components/AuthCardLogo.jsx'
import Modal from '../components/Modal.jsx'
import * as api from '../services/api.js'
import { isEmail, isStrongPassword } from '../utils/validators.js'
=======
import AuthCardLogo from '../components/AuthCardLogo.jsx'
import Modal from '../components/Modal.jsx'
import * as api from '../services/api.js'
import { isEmail } from '../utils/validators.js'
>>>>>>> ef23007e8884ce5b3faa9593bbcbdb75b55c45e7

export default function ForgotPassword() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
<<<<<<< HEAD
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
=======
>>>>>>> ef23007e8884ce5b3faa9593bbcbdb75b55c45e7
  const [sending, setSending] = useState(false)
  const [codeMsg, setCodeMsg] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [verified, setVerified] = useState(false)

  const sendCode = async () => {
    if (!isEmail(email)) return setError('Enter a valid email first, then tap “Send code”.')
    setError('')
    setSending(true)
<<<<<<< HEAD
    try {
      await api.sendVerificationCode(email)
      // same wording whether or not the email exists, so accounts are not revealed
      setCodeMsg('If this email is registered, a code was sent. (Demo code: 123456)')
    } catch (err) {
      setError(err.message || 'Unable to send a verification code. Please try again.')
    } finally {
      setSending(false)
    }
=======
    await api.sendVerificationCode(email)
    setSending(false)
    // same wording whether or not the email exists, so accounts are not revealed
    setCodeMsg('If this email is registered, a code was sent. (Demo code: 123456)')
>>>>>>> ef23007e8884ce5b3faa9593bbcbdb75b55c45e7
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!isEmail(email) || !code.trim()) return setError('Enter your email and the code we sent.')
<<<<<<< HEAD
    if (!isStrongPassword(password)) {
      return setError('Password must be at least 8 characters with a letter and a number.')
    }
    if (password !== confirmPassword) return setError('Your passwords do not match.')
    setError('')
    setBusy(true)
    try {
      await api.resetPassword(email, code, password)
=======
    setError('')
    setBusy(true)
    try {
      await api.verifyResetCode(email, code)
>>>>>>> ef23007e8884ce5b3faa9593bbcbdb75b55c45e7
      setVerified(true)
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
      <div className="reg-content forgot">
        <form className="reg-card" onSubmit={handleSubmit} noValidate>
          <AuthCardLogo />

          <div>
            <h1 className="reg-title">Forgot Password?</h1>
            <p className="reg-sub">Input your email to send code for verification</p>
          </div>

          <div className="field">
            <label htmlFor="email">Email</label>
            <input id="email" className="reg-input" type="email" placeholder="you@example.com" autoComplete="email"
              value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>

          <div className="send-row">
            <button type="button" className="send-code static" onClick={sendCode} disabled={sending}>
              {sending ? 'Sending…' : 'Send code'}
            </button>
          </div>

          <div className="field" style={{ marginTop: -8 }}>
            <label htmlFor="code">Enter code</label>
            <input id="code" className="reg-input" placeholder="Enter sent code from email" inputMode="numeric"
              value={code} onChange={(e) => setCode(e.target.value)} />
            {codeMsg && <p className="form-ok" role="status">{codeMsg}</p>}
          </div>

<<<<<<< HEAD
          <div className="field">
            <label htmlFor="new-password">New password</label>
            <input id="new-password" className="reg-input" type="password" placeholder="Create a new password"
              autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>

          <div className="field">
            <label htmlFor="confirm-password">Confirm new password</label>
            <input id="confirm-password" className="reg-input" type="password" placeholder="Re-enter your new password"
              autoComplete="new-password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
          </div>

          {error && <p className="form-error" role="alert">{error}</p>}

          <button type="submit" className="reg-btn" disabled={busy}>
            {busy ? <span className="spinner light" /> : 'Reset Password'}
=======
          {error && <p className="form-error" role="alert">{error}</p>}

          <button type="submit" className="reg-btn" disabled={busy}>
            {busy ? <span className="spinner light" /> : 'Verify Account'}
>>>>>>> ef23007e8884ce5b3faa9593bbcbdb75b55c45e7
          </button>
        </form>

        <p className="forgot-foot">
          Don't have an account? <Link to="/register" className="link-bold-primary">Register</Link>
        </p>
      </div>

      {verified && (
<<<<<<< HEAD
        <Modal title="PASSWORD RESET" buttonLabel="Back to log in" onClose={() => navigate('/login')}>
          Your password has been updated. Sign in with your new password.
=======
        <Modal title="ACCOUNT VERIFIED" buttonLabel="Back to log in" onClose={() => navigate('/login')}>
          Your AquaTrack account was verified successfully. You can now back to log in.
>>>>>>> ef23007e8884ce5b3faa9593bbcbdb75b55c45e7
        </Modal>
      )}
    </div>
  )
}
