import { NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import Icon from './Icon.jsx'

export default function BottomNav() {
  const { user } = useAuth()
  const customerItems = [
    { to: '/home', icon: 'home', label: 'Home' },
    { to: '/orders', icon: 'cart', label: 'Orders' },
    { to: '/notifications', icon: 'bell', label: 'Notifications' },
    { to: '/profile', icon: 'user', label: 'Profile' },
  ]

  const riderItems = [
    { to: '/rider', icon: 'home', label: 'Home' },
    { to: '/rider/orders', icon: 'cart', label: 'Orders' },
    { to: '/rider/profile', icon: 'user', label: 'Profile' },
    { to: '/rider/settings', icon: 'settings', label: 'Settings' },
  ]

  const items = user?.role === 'rider' ? riderItems : customerItems

  return (
    <nav className="bottom-nav">
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.to === '/rider' || item.to === '/home'}
          className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
        >
          <Icon name={item.icon} size={24} />
          <span>{item.label}</span>
        </NavLink>
      ))}
    </nav>
  )
}
