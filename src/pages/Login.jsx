import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
<<<<<<< HEAD
import StatusBar from '../components/StatusBar.jsx'
=======
>>>>>>> ef23007e8884ce5b3faa9593bbcbdb75b55c45e7
import { useAuth, homeForRole } from '../context/AuthContext.jsx'
import { isEmail } from '../utils/validators.js'

export default function Login() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!email.trim() || !password) return setError('Please enter your email and password.')
    if (!isEmail(email)) return setError('Please enter a valid email address.')
    setError('')
    setBusy(true)
    try {
      const user = await login(email, password)
      navigate(homeForRole(user.role), { replace: true })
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
      <form className="login-card" onSubmit={handleSubmit} noValidate>
        <div className="login-brand">
          <div className="logo-circle"><Icon name="droplet" size={20} color="#fff" /></div>
          <div>
            <div className="login-brand-name">AquaTrack</div>
            <div className="login-brand-tag">Water refill made simple</div>
          </div>
        </div>

        <h1 className="login-title">Log in account</h1>
        <p className="login-sub">Welcome back - sign in to continue</p>

        <label className="login-label" htmlFor="email">Email</label>
        <div className="login-input">
          <Icon name="mail" size={18} color="#71849f" />
          <input id="email" type="email" autoComplete="email" placeholder="you@example.com"
            value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>

        <div className="login-label-row">
          <label className="login-label" htmlFor="password">Password</label>
          <Link className="link-bold" to="/forgot-password">Forgot password?</Link>
        </div>
        <div className="login-input">
          <Icon name="lock" size={18} color="#71849f" />
          <input id="password" type={show ? 'text' : 'password'} autoComplete="current-password" placeholder="••••••••"
            value={password} onChange={(e) => setPassword(e.target.value)} />
          <button type="button" className="icon-btn" onClick={() => setShow(!show)}
            aria-label={show ? 'Hide password' : 'Show password'}>
            <Icon name={show ? 'eye-off' : 'eye'} size={18} color="#71849f" />
          </button>
        </div>

        {error && <p className="form-error" role="alert">{error}</p>}

        <button type="submit" className="login-btn" disabled={busy}>
          {busy ? <span className="spinner light" /> : 'Log in'}
        </button>

        <p className="login-foot">
          Don't have an account? <Link to="/register" className="link-bold">Register</Link>
        </p>
<<<<<<< HEAD
=======
        <p className="demo-hint">
          Customer demo: ivan@example.com / Password123
          <br />
          Admin demo: admin@aquatrack.ph / Admin123
        </p>
>>>>>>> ef23007e8884ce5b3faa9593bbcbdb75b55c45e7
      </form>
    </div>
  )
}
