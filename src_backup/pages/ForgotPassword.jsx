import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import StatusBar from '../components/StatusBar.jsx'
import AuthCardLogo from '../components/AuthCardLogo.jsx'
import Modal from '../components/Modal.jsx'
import * as api from '../services/api.js'
import { isEmail, isStrongPassword } from '../utils/validators.js'

export default function ForgotPassword() {
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const [sending, setSending] = useState(false)
  const [codeMsg, setCodeMsg] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [verified, setVerified] = useState(false)

  // SEND OTP TO EMAIL
  const sendCode = async () => {
    if (!isEmail(email)) {
      setError('Enter a valid email first, then tap "Send code".')
      return
    }

    setError('')
    setCodeMsg('')
    setSending(true)

    try {
      await api.forgotPassword(email)

      setCodeMsg('Verification code sent! Please check your email.')
    } catch (err) {
      setError(err.message || 'Unable to send verification code.')
    } finally {
      setSending(false)
    }
  }

  // RESET PASSWORD
  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!isEmail(email) || !code.trim()) {
      setError('Enter your email and the code we sent.')
      return
    }

    if (!isStrongPassword(password)) {
      setError('Password must be at least 8 characters with a letter and a number.')
      return
    }

    if (password !== confirmPassword) {
      setError('Your passwords do not match.')
      return
    }

    setError('')
    setBusy(true)

    try {
      await api.resetPassword(email, code, password)

      setVerified(true)
    } catch (err) {
      setError(err.message || 'Unable to reset password. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="screen auth-screen">
      <StatusBar />

      <div className="reg-content forgot">
        <form className="reg-card" onSubmit={handleSubmit} noValidate>
          <AuthCardLogo />

          <div>
            <h1 className="reg-title">Forgot Password?</h1>

            <p className="reg-sub">
              Input your email to send code for verification
            </p>
          </div>

          {/* EMAIL */}
          <div className="field">
            <label htmlFor="email">Email</label>

            <input
              id="email"
              className="reg-input"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          {/* SEND CODE */}
          <div className="send-row">
            <button
              type="button"
              className="send-code static"
              onClick={sendCode}
              disabled={sending}
            >
              {sending ? 'Sending…' : 'Send code'}
            </button>
          </div>

          {/* OTP */}
          <div className="field forgot-code-field">
            <label htmlFor="code">Enter code</label>

            <input
              id="code"
              className="reg-input"
              placeholder="Enter sent code from email"
              inputMode="numeric"
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />

            {codeMsg && (
              <p className="form-ok" role="status">
                {codeMsg}
              </p>
            )}
          </div>

          {/* NEW PASSWORD */}
          <div className="field">
            <label htmlFor="new-password">New password</label>

            <input
              id="new-password"
              className="reg-input"
              type="password"
              placeholder="Create a new password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {/* CONFIRM PASSWORD */}
          <div className="field">
            <label htmlFor="confirm-password">Confirm new password</label>

            <input
              id="confirm-password"
              className="reg-input"
              type="password"
              placeholder="Re-enter your new password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>

          {/* ERROR */}
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}

          {/* SUBMIT */}
          <button type="submit" className="reg-btn" disabled={busy}>
            {busy ? <span className="spinner light" /> : 'Reset Password'}
          </button>
        </form>

        <p className="forgot-foot">
          Don't have an account?{' '}
          <Link to="/register" className="link-bold-primary">
            Register
          </Link>
        </p>
      </div>

      {/* SUCCESS MODAL */}
      {verified && (
        <Modal
          title="PASSWORD RESET"
          buttonLabel="Back to log in"
          onClose={() => navigate('/login')}
        >
          Your password has been updated. Sign in with your new password.
        </Modal>
      )}
    </div>
  )
}