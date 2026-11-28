import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import StatusBar from '../components/StatusBar.jsx'
import AuthCardLogo from '../components/AuthCardLogo.jsx'
import Modal from '../components/Modal.jsx'
import * as api from '../services/api.js'
import { isEmail } from '../utils/validators.js'

export default function ForgotPassword() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [sending, setSending] = useState(false)
  const [codeMsg, setCodeMsg] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [verified, setVerified] = useState(false)

  const sendCode = async () => {
    if (!isEmail(email)) return setError('Enter a valid email first, then tap “Send code”.')
    setError('')
    setSending(true)
    await api.sendVerificationCode(email)
    setSending(false)
    // same wording whether or not the email exists, so accounts are not revealed
    setCodeMsg('If this email is registered, a code was sent. (Demo code: 123456)')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!isEmail(email) || !code.trim()) return setError('Enter your email and the code we sent.')
    setError('')
    setBusy(true)
    try {
      await api.verifyResetCode(email, code)
      setVerified(true)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="screen">
      <StatusBar />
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

          {error && <p className="form-error" role="alert">{error}</p>}

          <button type="submit" className="reg-btn" disabled={busy}>
            {busy ? <span className="spinner light" /> : 'Verify Account'}
          </button>
        </form>

        <p className="forgot-foot">
          Don't have an account? <Link to="/register" className="link-bold-primary">Register</Link>
        </p>
      </div>

      {verified && (
        <Modal title="ACCOUNT VERIFIED" buttonLabel="Back to log in" onClose={() => navigate('/login')}>
          Your AquaTrack account was verified successfully. You can now back to log in.
        </Modal>
      )}
    </div>
  )
}
