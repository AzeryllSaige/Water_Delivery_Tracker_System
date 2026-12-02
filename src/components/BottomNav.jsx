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
  const adminItems = [
    { to: '/admin', icon: 'home', label: 'Home' },
    { to: '/admin/orders', icon: 'cart', label: 'Orders' },
    { to: '/admin/customers', icon: 'user', label: 'Customers' },
    { to: '/admin/settings', icon: 'settings', label: 'Settings' },
  ]
  const items = user?.role === 'admin'
    ? adminItems
    : user?.role === 'rider'
      ? riderItems
      : customerItems
  const navClass = `bottom-nav${user?.role === 'admin' ? ' admin-bottom-nav' : ''}${user?.role === 'rider' ? ' rider-bottom-nav' : ''}`

  return (
    <nav className={navClass} aria-label="Primary navigation">
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.to === '/admin' || item.to === '/rider' || item.to === '/home'}
          className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
        >
          <Icon name={item.icon} size={24} />
          <span>{item.label}</span>
        </NavLink>
      ))}
    </nav>
  )
}
