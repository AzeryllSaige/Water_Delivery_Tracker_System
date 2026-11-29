import { NavLink } from 'react-router-dom'
import Icon from './Icon.jsx'
import { useAuth } from '../context/AuthContext.jsx'

const customerItems = [
  { to: '/home', icon: 'home', label: 'Home' },
  { to: '/orders', icon: 'cart', label: 'Orders' },
  { to: '/notifications', icon: 'bell', label: 'Notifications' },
  { to: '/profile', icon: 'user', label: 'Profile' },
]

export default function BottomNav() {
  const { user } = useAuth()
  const items = user?.role === 'admin'
    ? [
      { to: '/admin', icon: 'home', label: 'Home' },
      { to: '/admin/orders', icon: 'cart', label: 'Orders' },
      { to: '/admin/customers', icon: 'user', label: 'Customers' },
      { to: '/admin/settings', icon: 'settings', label: 'Settings' },
    ]
    : customerItems

  return (
    <nav className={`bottom-nav${user?.role === 'admin' ? ' admin-bottom-nav' : ''}`} aria-label="Primary navigation">
      {items.map((item) => (
        <NavLink key={item.to} to={item.to} end={item.to === '/admin' || item.to === '/home'} className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
          <Icon name={item.icon} size={24} />
          <span>{item.label}</span>
        </NavLink>
      ))}
    </nav>
  )
}

