import { useLocation, useNavigate } from 'react-router-dom'
import Icon from '../components/Icon.jsx'

export default function AdminSection() {
  const location = useLocation()
  const navigate = useNavigate()
  const title = location.pathname.endsWith('/customers') ? 'Customers' : 'Settings'
  const icon = title === 'Customers' ? 'user' : 'settings'

  return (
    <div className="screen with-nav admin-screen admin-section-screen">
      <header className="admin-page-header">
        <button className="admin-back-btn" onClick={() => navigate('/admin')} aria-label="Back to dashboard">
          <Icon name="arrow-left" size={19} color="#0B6E99" />
        </button>
        <div>
          <h1>{title}</h1>
          <p>AquaTrack admin {title.toLowerCase()}.</p>
        </div>
      </header>
      <div className="admin-section-empty">
        <span><Icon name={icon} size={23} color="#0B6E99" /></span>
        <h2>{title}</h2>
        <p>This admin section is ready for its next workflow.</p>
      </div>
    </div>
  )
}
