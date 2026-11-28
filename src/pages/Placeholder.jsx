import { useNavigate } from 'react-router-dom'
import StatusBar from '../components/StatusBar.jsx'
import BottomNav from '../components/BottomNav.jsx'
import { useAuth } from '../context/AuthContext.jsx'

export default function Placeholder({ title }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  return (
    <div className="screen with-nav">
      <StatusBar />
      <div className="placeholder">
        <h1>{title}</h1>
        <p>This screen hasn't been built yet.</p>
        {title === 'Profile' && (
          <>
            <p style={{ marginTop: 16 }}>Signed in as <strong>{user?.email}</strong></p>
            <button className="logout-btn" onClick={async () => { await logout(); navigate('/login', { replace: true }) }}>
              Log out
            </button>
          </>
        )}
      </div>
      <BottomNav />
    </div>
  )
}
