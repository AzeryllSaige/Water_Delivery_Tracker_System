import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'
import Icon from './Icon.jsx'
import Modal from './Modal.jsx'
import {
  getChatConversations,
  getNotifications,
  getProfilePictureUrl,
} from '../services/api.js'
import { getUnreadConversationCount } from '../utils/chat.js'

function readStoredSidebarProfilePhoto(user) {
  if (!user) return ''

  if (user.role === 'rider') {
    return user.id
      ? localStorage.getItem(`aquatrack_rider_profile_photo_${user.id}`) || ''
      : ''
  }

  if (user.role !== 'customer') return ''

  const identityId = user.id ?? user.userId ?? user.customerId ?? 'current'
  const savedProfile = localStorage.getItem(`aquatrack_profile_${identityId}`)
  if (!savedProfile) return ''

  try {
    const profile = JSON.parse(savedProfile)
    if (!profile || typeof profile !== 'object' || Array.isArray(profile)) {
      return ''
    }

    return profile.photoUrl || profile.avatarUrl || profile.profilePicture || ''
  } catch (error) {
    console.error('Could not restore the sidebar profile photo.', error)
    return ''
  }
}

export default function BottomNav() {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, logout } = useAuth()
  const [failedPhoto, setFailedPhoto] = useState('')
  const [showLogoutConfirmation, setShowLogoutConfirmation] = useState(false)
  const [logoutError, setLogoutError] = useState('')
  const [unreadMessageCount, setUnreadMessageCount] = useState(0)
  const [unreadNotificationCount, setUnreadNotificationCount] = useState(0)

  useEffect(() => {
    let active = true

    async function refreshUnreadCounts() {
      const notificationRequest = getNotifications()
      const messageRequest =
        user?.role === 'admin'
          ? Promise.resolve([])
          : getChatConversations()
      const [notificationResult, messageResult] = await Promise.allSettled([
        notificationRequest,
        messageRequest,
      ])

      if (!active) return

      if (notificationResult.status === 'fulfilled') {
        const notifications = Array.isArray(notificationResult.value)
          ? notificationResult.value
          : []
        setUnreadNotificationCount(
          notifications.filter(
            (notification) =>
              !(notification.isRead ?? notification.IsRead ?? false)
          ).length
        )
      } else {
        console.error(
          'Unable to load the navigation notification count.',
          notificationResult.reason
        )
      }

      if (messageResult.status === 'fulfilled') {
        const conversations = Array.isArray(messageResult.value)
          ? messageResult.value
          : []
        setUnreadMessageCount(getUnreadConversationCount(conversations))
      } else {
        console.error(
          'Unable to load the navigation message count.',
          messageResult.reason
        )
      }
    }

    if (!user?.role) {
      setUnreadMessageCount(0)
      setUnreadNotificationCount(0)
      return () => {
        active = false
      }
    }

    refreshUnreadCounts()
    const intervalId = window.setInterval(refreshUnreadCounts, 15000)

    return () => {
      active = false
      window.clearInterval(intervalId)
    }
  }, [location.pathname, user?.id, user?.role])

  const handleLogout = async () => {
    try {
      await logout()
      navigate('/login', { replace: true })
    } catch (error) {
      setLogoutError(error.message || 'Unable to log out. Please try again.')
    }
  }

  const customerItems = [
    { to: '/home', icon: 'home', label: 'Home' },
    { to: '/orders/new', icon: 'cart', label: 'New Order' },
    {
      to: '/messages',
      icon: 'message',
      label: 'Messages',
      badgeKey: 'messages',
    },
    {
      to: '/notifications',
      icon: 'bell',
      label: 'Notifications',
      badgeKey: 'notifications',
    },
    { to: '/profile', icon: 'user', label: 'Profile' },
  ]

  const riderItems = [
    { to: '/rider', icon: 'home', label: 'Home' },
    { to: '/rider/orders', icon: 'cart', label: 'Orders' },
    {
      to: '/rider/messages',
      icon: 'message',
      label: 'Messages',
      badgeKey: 'messages',
    },
    {
      to: '/rider/notifications',
      icon: 'bell',
      label: 'Notifications',
      badgeKey: 'notifications',
    },
    { to: '/rider/profile', icon: 'user', label: 'Profile' },
  ]

  const adminItems = [
    { to: '/admin', icon: 'home', label: 'Home' },
    { to: '/admin/orders', icon: 'cart', label: 'Orders' },
    { to: '/admin/customers', icon: 'user', label: 'Customers' },
    {
      to: '/admin/notifications',
      icon: 'bell',
      label: 'Notifications',
      badgeKey: 'notifications',
    },
    { to: '/admin/settings', icon: 'settings', label: 'Settings' },
  ]

  const items =
    user?.role === 'rider'
      ? riderItems
      : user?.role === 'admin'
        ? adminItems
        : customerItems

  const accountName = user?.role === 'rider'
    ? user?.fullName || user?.name
    : user?.name || user?.fullName
  const emailFirstName = user?.email?.split('@')[0]?.split(/[._-]/)[0]
  const firstName =
    String(accountName || emailFirstName || 'User').trim().split(/\s+/)[0] ||
    'User'
  const displayFirstName = firstName.toUpperCase()
  const accountTitle = displayFirstName
  const accountInitial = displayFirstName[0]
  const storedProfilePhoto = readStoredSidebarProfilePhoto(user)
  const rawProfilePhoto =
    storedProfilePhoto ||
    user?.profilePhoto ||
    user?.avatar ||
    user?.avatarUrl ||
    user?.profilePicture ||
    user?.photoUrl ||
    user?.profilePicturePath ||
    ''
  const profilePhoto = typeof rawProfilePhoto === 'string'
    ? getProfilePictureUrl(rawProfilePhoto)
    : ''
  const showProfilePhoto = profilePhoto && profilePhoto !== failedPhoto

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

      {items.map((item) => {
        const badgeCount =
          item.badgeKey === 'messages'
            ? unreadMessageCount
            : item.badgeKey === 'notifications'
              ? unreadNotificationCount
              : 0
        const accessibleCountLabel =
          item.badgeKey === 'messages'
            ? `${badgeCount} unread conversations`
            : `${badgeCount} unread notifications`

        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={
              item.to === '/home' ||
              item.to === '/rider' ||
              item.to === '/admin'
            }
            aria-label={
              badgeCount > 0
                ? `${item.label}, ${accessibleCountLabel}`
                : undefined
            }
            className={({ isActive }) =>
              `nav-item${isActive ? ' active' : ''}`
            }
          >
            <span className="nav-item-icon">
              <Icon name={item.icon} size={24} />
              {badgeCount > 0 && (
                <span className="nav-count-badge" aria-hidden="true">
                  {badgeCount > 99 ? '99+' : badgeCount}
                </span>
              )}
            </span>
            <span>{item.label}</span>
          </NavLink>
        )
      })}
      <div className="sidebar-account-group">
        <div className="sidebar-account">
          <span className="sidebar-account-initial" aria-hidden="true">
            {showProfilePhoto ? (
              <img
                src={profilePhoto}
                alt=""
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  borderRadius: 'inherit',
                }}
                onError={() => setFailedPhoto(profilePhoto)}
              />
            ) : (
              accountInitial
            )}
          </span>
          <span className="sidebar-account-copy">
            <strong>{accountTitle}</strong>
            <small>
              {user?.role === 'rider'
                ? 'Rider'
                : user?.role === 'admin'
                  ? 'Admin'
                  : 'Customer'}
            </small>
          </span>
          <Icon name="user" size={18} />
        </div>
        <button
          type="button"
          className="sidebar-sign-out"
          onClick={() => {
            setLogoutError('')
            setShowLogoutConfirmation(true)
          }}
        >
          <Icon name="log-out" size={18} />
          <span>Sign Out</span>
        </button>
      </div>
      {showLogoutConfirmation && (
        <Modal
          title="Are you sure you want to log out?"
          icon="info"
          overlayClassName="logout-confirm-overlay"
          cardClassName="logout-confirm-card"
          buttonLabel="Yes"
          onClose={handleLogout}
          secondaryLabel="No"
          onSecondary={() => {
            setLogoutError('')
            setShowLogoutConfirmation(false)
          }}
        >
          {logoutError || 'You will be signed out of your account.'}
        </Modal>
      )}
    </nav>
  )
}
