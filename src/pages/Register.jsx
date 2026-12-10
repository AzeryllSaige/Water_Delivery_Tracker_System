
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import StatusBar from '../components/StatusBar.jsx'
import AuthCardLogo from '../components/AuthCardLogo.jsx'
import Modal from '../components/Modal.jsx'
import PrivacyNotice from '../components/PrivacyNotice.jsx'
import * as api from '../services/api.js'
import { isEmail, isStrongPassword } from '../utils/validators.js'
import './Register.css'

export default function Register() {
  const navigate = useNavigate()

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phoneNumber: '',
    barangay: '',
    municipality: '',
    province: '',
  })

  const [code, setCode] = useState('')
  const [sending, setSending] = useState(false)
  const [codeSent, setCodeSent] = useState(false)
  const [codeMsg, setCodeMsg] = useState('')
  const [consent, setConsent] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [showPrivacy, setShowPrivacy] = useState(false)
  const [created, setCreated] = useState(false)

  // UPDATE FORM
  const update = (key) => (e) => {
    const value = e.target.value

    setForm((current) => ({
      ...current,
      [key]: value,
    }))

    if (key === 'email') {
      setCode('')
      setCodeSent(false)
      setCodeMsg('')
    }

    setError('')
  }

  // ===============================
  // SEND VERIFICATION CODE
  // EMAIL ONLY
  // ===============================

  const sendCode = async () => {
    if (!isEmail(form.email)) {
      setError('Please enter a valid email address.')
      return
    }

    setError('')
    setCodeMsg('')
    setSending(true)

    try {
      await api.sendVerificationCode({
        email: form.email.trim(),
      })

      setCodeSent(true)
      setCode('')

      setCodeMsg(
        'Verification code sent to your email. Please check your inbox or spam folder.'
      )
    } catch (err) {
      setError(
        err.message || 'Unable to send verification code. Please try again.'
      )
    } finally {
      setSending(false)
    }
  }

  // ===============================
  // VERIFY CODE AND CREATE ACCOUNT
  // ===============================

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (
      !form.name.trim() ||
      !form.email.trim() ||
      !form.password ||
      !form.phoneNumber.trim() ||
      !form.barangay.trim() ||
      !form.municipality.trim() ||
      !form.province.trim()
    ) {
      setError('Please fill in all fields.')
      return
    }

    if (!isEmail(form.email)) {
      setError('Please enter a valid email address.')
      return
    }

    if (!isStrongPassword(form.password)) {
      setError(
        'Password must be at least 8 characters with a letter and a number.'
      )
      return
    }

    if (!codeSent) {
      setError('Please send a verification code to your email first.')
      return
    }

    if (!/^\d{6}$/.test(code.trim())) {
      setError('Please enter a valid 6-digit verification code.')
      return
    }

    if (!consent) {
      setError('Please agree to the Privacy Notice to continue.')
      return
    }

    setError('')
    setBusy(true)

    try {
      await api.verifyRegistration({
        fullName: form.name,
        email: form.email,
        password: form.password,
        phoneNumber: form.phoneNumber,
        barangay: form.barangay,
        municipality: form.municipality,
        province: form.province,
        code: code,
      })

      setCreated(true)
    } catch (err) {
      setError(
        err.message ||
        'Invalid or expired verification code. Please try again.'
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="screen auth-screen">
      <StatusBar />

      <div className="reg-content">
        <form className="reg-card" onSubmit={handleSubmit} noValidate>
          <AuthCardLogo />

          <div>
            <h1 className="reg-title">Create account</h1>
            <p className="reg-sub">Join us in a few simple steps</p>
          </div>

          {/* FULL NAME */}
          <div className="field">
            <label htmlFor="name">Full name</label>
            <input
              id="name"
              className="reg-input"
              placeholder="Your name"
              autoComplete="name"
              value={form.name}
              onChange={update('name')}
            />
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
              value={form.email}
              onChange={update('email')}
            />
          </div>

          {/* SEND VERIFICATION CODE */}
          <div className="send-row register-send-row">
            <button
              type="button"
              className="send-code static"
              onClick={sendCode}
              disabled={sending}
            >
              {sending
                ? 'Sending…'
                : codeSent
                  ? 'Resend code'
                  : 'Send code'}
            </button>
          </div>

          {/* VERIFICATION CODE */}
          <div className="field">
            <label htmlFor="verification-code">
              Verification code
            </label>

            <input
              id="verification-code"
              className="reg-input"
              placeholder="Enter the 6-digit code"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={code}
              onChange={(e) => {
                setCode(e.target.value.replace(/\D/g, ''))
                setError('')
              }}
            />

            {codeMsg && (
              <p className="form-ok" role="status">
                {codeMsg}
              </p>
            )}
          </div>

          {/* PHONE NUMBER */}
          <div className="field">
            <label htmlFor="phoneNumber">Phone number</label>
            <input
              id="phoneNumber"
              className="reg-input"
              type="tel"
              placeholder="09XXXXXXXXX"
              autoComplete="tel"
              value={form.phoneNumber}
              onChange={update('phoneNumber')}
            />
          </div>

          {/* LOCATION */}
          <div className="field register-address-section">
            <label aria-hidden="true">Address</label>
            <div className="register-address-fields">
              {[
                ['barangay', 'Barangay', 'address-level3'],
                ['municipality', 'Municipality', 'address-level2'],
                ['province', 'Province', 'address-level1'],
              ].map(([field, label, autoComplete]) => (
                <div className="field" key={field}>
                  <label htmlFor={field}>{label}</label>
                  <input
                    id={field}
                    className="reg-input"
                    placeholder={`Enter your ${label.toLowerCase()}`}
                    autoComplete={autoComplete}
                    value={form[field]}
                    onChange={update(field)}
                    required
                  />
                </div>
              ))}
            </div>
          </div>

          {/* PASSWORD */}
          <div className="field">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              className="reg-input"
              type="password"
              placeholder="Create a password"
              autoComplete="new-password"
              value={form.password}
              onChange={update('password')}
            />
          </div>

          {/* PRIVACY CONSENT */}
          <label className="consent">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
            />

            <span>
              I agree to the{' '}
              <button
                type="button"
                className="link-inline"
                onClick={() => setShowPrivacy(true)}
              >
                Privacy Notice
              </button>
            </span>
          </label>

          {/* ERROR MESSAGE */}
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}

          {/* CREATE ACCOUNT */}
          <button
            type="submit"
            className="reg-btn"
            disabled={busy}
          >
            {busy
              ? <span className="spinner light" />
              : 'Create Account'}
          </button>
        </form>

        <Link to="/login" className="reg-login-link">
          Already have an account? Log in
        </Link>
      </div>

      {/* PRIVACY NOTICE */}
      {showPrivacy && (
        <PrivacyNotice onClose={() => setShowPrivacy(false)} />
      )}

      {/* SUCCESS MODAL */}
      {created && (
        <Modal
          title="ACCOUNT CREATED"
          buttonLabel="Continue to log in"
          onClose={() => navigate('/login')}
          overlayClassName="account-created-overlay"
          cardClassName="account-created-modal"
        >
          Your AquaTrack account was created successfully.
          You can now log in.
        </Modal>
      )}
    </div>
  )
}
