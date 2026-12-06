import { Link } from 'react-router-dom'
import Icon from './Icon.jsx'

export default function AuthCardLogo() {
  return (
    <Link
      className="reg-logo"
      to="/"
      aria-label="AquaTrack home"
      style={{
        cursor: 'pointer',
        textDecoration: 'none',
        transition: 'opacity 150ms ease, transform 150ms ease',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.opacity = '0.86'
        e.currentTarget.style.transform = 'translateY(-1px)'
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.opacity = ''
        e.currentTarget.style.transform = ''
      }}
      onFocus={(e) => {
        e.currentTarget.style.outline = '2px solid #0B6E99'
        e.currentTarget.style.outlineOffset = '4px'
      }}
      onBlur={(e) => {
        e.currentTarget.style.outline = ''
        e.currentTarget.style.outlineOffset = ''
      }}
    >
      <Icon name="droplet" size={20} color="#4d5259" />
      <div>
        <div className="reg-logo-name">AquaTrack</div>
        <div className="reg-logo-tag">Water refill made simple</div>
      </div>
    </Link>
  )
}
