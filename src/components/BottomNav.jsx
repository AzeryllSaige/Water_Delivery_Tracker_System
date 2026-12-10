
import { NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import Icon from './Icon.jsx'

export default function BottomNav() {
  const { user } = useAuth()

  const customerItems = [
    { to: '/home', icon: 'home', label: 'Home' },
    { to: '/orders/new', icon: 'cart', label: 'Orders' },
    { to: '/messages', icon: 'message-circle', label: 'Messages' },
    { to: '/notifications', icon: 'bell', label: 'Notifications' },
    { to: '/profile', icon: 'user', label: 'Profile' },
  ]

  const riderItems = [
    { to: '/rider', icon: 'home', label: 'Home' },
    { to: '/rider/orders', icon: 'cart', label: 'Orders' },
    { to: '/rider/messages', icon: 'message-circle', label: 'Messages' },
    { to: '/rider/profile', icon: 'user', label: 'Profile' },
    { to: '/rider/settings', icon: 'settings', label: 'Settings' },
  ]

  const adminItems = [
    { to: '/admin', icon: 'home', label: 'Home' },
    { to: '/admin/orders', icon: 'cart', label: 'Orders' },
    { to: '/admin/customers', icon: 'user', label: 'Customers' },
    { to: '/admin/settings', icon: 'settings', label: 'Settings' },
  ]

  const items =
    user?.role === 'rider'
      ? riderItems
      : user?.role === 'admin'
        ? adminItems
        : customerItems

  return (
    <nav
      className={`bottom-nav${user?.role === 'admin' ? ' admin-bottom-nav' : ''}`}
      aria-label="Primary navigation"
    >
      <div className="nav-brand" aria-label="AquaTrack">
        <span className="nav-brand-icon">
          <Icon name="droplet" size={20} color="#fff" />
        </span>
        <span>AquaTrack</span>
      </div>

      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={
            item.to === '/home' ||
            item.to === '/rider' ||
            item.to === '/admin'
          }
          className={({ isActive }) =>
            `nav-item${isActive ? ' active' : ''}`
          }
        >
          <Icon name={item.icon} size={24} />
          <span>{item.label}</span>
        </NavLink>
      ))}
    </nav>
  )
}
