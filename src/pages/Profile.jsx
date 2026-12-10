
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import Modal from '../components/Modal.jsx'
import ReceiptHistoryCard from '../components/ReceiptHistoryCard.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import {
  getMyReceipts,
  getProfile,
  getProfilePictureUrl,
} from '../services/api.js'
import './ProfilePage.css'

const resolveAvatarUrl = (path) => {
  if (!path || typeof path !== 'string') return ''

  if (
    path.startsWith('data:') ||
    path.startsWith('http://') ||
    path.startsWith('https://')
  ) {
    return path
  }

  return getProfilePictureUrl(path)
}

export default function Profile() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()

  const [profile, setProfile] = useState(null)
  const [profileAvatar, setProfileAvatar] = useState('')
  const [receipts, setReceipts] = useState([])
  const [receiptLoading, setReceiptLoading] = useState(true)
  const [receiptError, setReceiptError] = useState('')
  const [showLogoutConfirmation, setShowLogoutConfirmation] = useState(false)
  const [logoutError, setLogoutError] = useState('')

  // Load customer profile and preserve saved profile picture.
  useEffect(() => {
    let isMounted = true

    const loadProfile = async () => {
      const identityId =
        user?.id ?? user?.userId ?? user?.customerId ?? 'current'

      let savedPhoto = ''

      try {
        const saved = localStorage.getItem(
          `aquatrack_profile_${identityId}`
        )

        if (saved) {
          const parsed = JSON.parse(saved)

          savedPhoto =
            parsed.photoUrl ||
            parsed.avatarUrl ||
            parsed.profilePicture ||
            ''
        }
      } catch (error) {
        console.error('Could not restore customer profile photo:', error)
      }

      const currentPhoto =
        user?.avatarUrl ||
        user?.profilePicture ||
        user?.photoUrl ||
        user?.profilePhoto ||
        user?.profilePicturePath ||
        ''

      const existingPhoto = currentPhoto || savedPhoto

      if (existingPhoto && isMounted) {
        setProfileAvatar(resolveAvatarUrl(existingPhoto))
      } else if (isMounted) {
        setProfileAvatar('')
      }

      try {
        const data = await getProfile()

        if (!isMounted) return

        setProfile(data)

        const backendAvatar =
          data?.avatarUrl ||
          data?.profilePicture ||
          data?.photoUrl ||
          data?.profilePicturePath ||
          ''

        const finalPhoto = backendAvatar || existingPhoto

        if (finalPhoto) {
          const imageUrl = resolveAvatarUrl(finalPhoto)

          setProfileAvatar(imageUrl)

          // Keep the saved customer photo available after refresh.
          try {
            const saved = localStorage.getItem(
              `aquatrack_profile_${identityId}`
            )

            const existingData = saved ? JSON.parse(saved) : {}

            localStorage.setItem(
              `aquatrack_profile_${identityId}`,
              JSON.stringify({
                ...existingData,
                photoUrl: imageUrl,
                avatarUrl: imageUrl,
                profilePicture: imageUrl,
              })
            )
          } catch (error) {
            console.error('Could not save customer profile photo:', error)
          }
        }
      } catch (error) {
        console.error('Failed to load profile:', error)
      }
    }

    if (user) {
      loadProfile()
    }

    return () => {
      isMounted = false
    }
  }, [user])

  // Load receipt history.
  const loadReceipts = async () => {
    try {
      setReceiptLoading(true)
      setReceiptError('')
      setReceipts(await getMyReceipts())
    } catch (error) {
      console.error('Failed to load receipt history:', error)
      setReceiptError(error.message || 'Unable to load receipt history.')
    } finally {
      setReceiptLoading(false)
    }
  }

  useEffect(() => {
    loadReceipts()
  }, [])

  const handleLogout = async () => {
    try {
      await logout()
      navigate('/login')
    } catch (error) {
      setLogoutError(error.message || 'Unable to log out. Please try again.')
    }
  }

  const fullName = profile?.fullName || user?.name || 'Customer'

  return (
    <div className="screen with-nav profile-screen">
      <div className="profile-scroll-content">

        <div className="profile-main-card">
          <div className="profile-main-header">

            <div className="profile-avatar-circle">
              {profileAvatar ? (
                <img
                  key={profileAvatar}
                  src={profileAvatar}
                  alt={`${fullName} profile`}
                  className="profile-avatar-img"
                  onError={() => {
                    console.error(
                      'Unable to load customer profile picture:',
                      profileAvatar
                    )
                  }}
                />
              ) : (
                <Icon name="user" size={48} color="#0b6e99" />
              )}
            </div>

            <div className="profile-heading-copy">
              <h1 className="profile-user-name">
                {fullName}
              </h1>

              <p className="profile-user-since">
                ID: AT-8B421 · Customer since Jan 2025
              </p>
            </div>

            <button
              type="button"
              className="profile-header-edit"
              onClick={() => navigate('/profile/edit')}
            >
              Edit profile
            </button>
          </div>

          <section className="profile-section profile-personal-section">
            <h2 className="profile-group-title">Contact details</h2>

            <div className="profile-contact-list">

              <div className="profile-info-card profile-contact-card">
                <div className="profile-info-row">
                  <div className="profile-info-icon">
                    <Icon name="phone" size={18} color="#0b6e99" />
                  </div>

                  <div className="profile-info-text">
                    <span className="profile-info-label">
                      Mobile number
                    </span>

                    <span className="profile-info-value">
                      {profile?.phoneNumber || 'No mobile number provided'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="profile-info-card profile-contact-card">
                <div className="profile-info-row">
                  <div className="profile-info-icon">
                    <Icon name="map-pin" size={18} color="#0b6e99" />
                  </div>

                  <div className="profile-info-text">
                    <span className="profile-info-label">Location</span>

                    <span className="profile-info-value">
                      {profile?.address || 'No address provided'}
                    </span>
                  </div>
                </div>
              </div>

            </div>
          </section>
        </div>

        <div className="profile-layout">

          <div className="profile-column profile-primary-column">
            <section className="profile-section profile-history-section">
              <div className="profile-settings-group">
                <h2 className="profile-group-title">Orders</h2>

                <div className="profile-settings-list">

                  <button
                    className="profile-settings-item profile-view-orders-card"
                    onClick={() => navigate('/order-history')}
                  >
                    <div className="profile-settings-icon blue-bg">
                      <Icon name="cart" size={18} color="#0b6e99" />
                    </div>

                    <div className="profile-settings-text">
                      <span className="profile-settings-label">
                        View All Orders
                      </span>

                      <span className="profile-settings-sub">
                        View your previous and completed orders
                      </span>
                    </div>

                    <Icon name="chevron-right" size={18} color="#cbd5e1" />
                  </button>

                  <ReceiptHistoryCard
                    receipts={receipts}
                    loading={receiptLoading}
                    error={receiptError}
                    onRetry={loadReceipts}
                  />

                </div>
              </div>
            </section>
          </div>

          <div className="profile-column profile-secondary-column">

            <section className="profile-section profile-settings-section">
              <div className="profile-settings-group">
                <h2 className="profile-group-title">Account</h2>

                <div className="profile-settings-list">
                  <button
                    className="profile-settings-item"
                    onClick={() => navigate('/profile/password')}
                  >
                    <div className="profile-settings-icon blue-bg">
                      <Icon name="lock" size={18} color="#0b6e99" />
                    </div>

                    <div className="profile-settings-text">
                      <span className="profile-settings-label">
                        Change password
                      </span>

                      <span className="profile-settings-sub">
                        Update your password
                      </span>
                    </div>

                    <Icon name="chevron-right" size={18} color="#cbd5e1" />
                  </button>
                </div>
              </div>
            </section>

            <section className="profile-section profile-preferences-section">
              <div className="profile-settings-group">
                <h2 className="profile-group-title">Preferences</h2>

                <div className="profile-settings-list">

                  <button
                    className="profile-settings-item profile-language-item"
                    onClick={() => navigate('/profile/language')}
                  >
                    <div className="profile-settings-icon blue-bg">
                      <Icon name="globe" size={18} color="#0b6e99" />
                    </div>

                    <div className="profile-settings-text">
                      <span className="profile-settings-label">
                        Language
                      </span>

                      <span className="profile-settings-sub">
                        {user?.language || 'English'}
                      </span>
                    </div>

                    <Icon name="chevron-right" size={18} color="#cbd5e1" />
                  </button>

                  <button
                    className="profile-settings-item"
                    onClick={() => navigate('/profile/settings')}
                  >
                    <div className="profile-settings-icon blue-bg">
                      <Icon name="moon" size={18} color="#0b6e99" />
                    </div>

                    <div className="profile-settings-text">
                      <span className="profile-settings-label">
                        Dark mode
                      </span>

                      <span className="profile-settings-sub">
                        Switch the app appearance
                      </span>
                    </div>

                    <Icon name="chevron-right" size={18} color="#cbd5e1" />
                  </button>

                </div>
              </div>
            </section>

            <section className="profile-section profile-support-section">
              <div className="profile-settings-group">
                <h2 className="profile-group-title">Support</h2>

                <div className="profile-settings-list">
                  <button
                    className="profile-settings-item"
                    onClick={() => navigate('/profile/feedback')}
                  >
                    <div className="profile-settings-icon blue-bg">
                      <Icon name="mail" size={18} color="#0b6e99" />
                    </div>

                    <div className="profile-settings-text">
                      <span className="profile-settings-label">
                        Send feedback
                      </span>
                    </div>

                    <Icon name="chevron-right" size={18} color="#cbd5e1" />
                  </button>
                </div>
              </div>
            </section>

          </div>
        </div>

        <button
          className="profile-logout-btn"
          onClick={() => {
            setLogoutError('')
            setShowLogoutConfirmation(true)
          }}
        >
          Log out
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
    </div>
  )
}
