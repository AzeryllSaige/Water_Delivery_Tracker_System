
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import ReceiptHistoryCard from '../components/ReceiptHistoryCard.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { getMyReceipts, getProfile } from '../services/api.js'

export default function Profile() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const [profile, setProfile] = useState(null)
  const [receipts, setReceipts] = useState([])
  const [receiptLoading, setReceiptLoading] = useState(true)
  const [receiptError, setReceiptError] = useState('')

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const data = await getProfile()
        setProfile(data)
        const backendAvatar =
          data?.avatarUrl ||
          data?.profilePicture ||
          data?.photoUrl ||
          data?.profilePicturePath ||
          ''
        if (backendAvatar) setProfileAvatar(backendAvatar)
      } catch (error) {
        console.error('Failed to load profile:', error)
      }
    }

    loadProfile()
  }, [])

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
    await logout()
    navigate('/login')
  }

  const fullName = profile
    ? profile.fullName
    : user?.name || 'Customer'
  const [profileAvatar, setProfileAvatar] = useState(
    user?.avatarUrl || user?.profilePicture || user?.photoUrl || ''
  )

  useEffect(() => {
    const identityId =
      user?.id ?? user?.userId ?? user?.customerId ?? 'current'
    const saved = localStorage.getItem(`aquatrack_profile_${identityId}`)
    if (saved) {
      try {
        const parsed = JSON.parse(saved)
        setProfileAvatar(
          parsed.photoUrl ||
          parsed.avatarUrl ||
          parsed.profilePicture ||
          ''
        )
      } catch {
        setProfileAvatar('')
      }
    }
  }, [user])

  return (
    <div className="screen with-nav profile-screen">
      <div className="profile-scroll-content">

        {/* Profile Header */}
        <div className="profile-main-header">
          <div className="profile-avatar-circle">
            {profileAvatar ? (
              <img
                src={profileAvatar}
                alt={`${fullName} profile`}
                className="profile-avatar-img"
              />
            ) : (
              <Icon name="user" size={48} color="#0b6e99" />
            )}
          </div>

          <div className="profile-heading-copy">
            <h1 className="profile-user-name">
              {profile?.fullName || user?.name || 'Customer'}
            </h1>

            <p className="profile-user-since">
              Customer since Jan 2025
            </p>
          </div>
        </div>

        <div className="profile-layout">

          {/* Primary Column */}
          <div className="profile-column profile-primary-column">

            {/* Personal Information */}
            <section className="profile-section profile-personal-section">
              <h2 className="profile-section-title">
                Personal information
              </h2>

              <div className="profile-info-card">

                {/* Customer ID */}
                <div className="profile-info-row">
                  <div className="profile-info-icon">
                    <Icon name="user" size={18} color="#0b6e99" />
                  </div>

                  <div className="profile-info-text">
                    <span className="profile-info-label">
                      Customer ID
                    </span>

                    <span className="profile-info-value">
                      AT-8B421
                    </span>
                  </div>
                </div>

                {/* Full Name */}
                <div className="profile-info-row">
                  <div className="profile-info-icon">
                    <Icon name="user" size={18} color="#0b6e99" />
                  </div>

                  <div className="profile-info-text">
                    <span className="profile-info-label">
                      Full name
                    </span>

                    <span className="profile-info-value">
                      {fullName}
                    </span>
                  </div>
                </div>

                {/* Mobile Number */}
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

                {/* Location */}
                <div className="profile-info-row">
                  <div className="profile-info-icon">
                    <Icon name="map-pin" size={18} color="#0b6e99" />
                  </div>

                  <div className="profile-info-text">
                    <span className="profile-info-label">
                      Location
                    </span>

                    <span className="profile-info-value">
                      {profile?.address || 'No address provided'}
                    </span>
                  </div>
                </div>

              </div>
            </section>

            {/* Order History */}
            <section className="profile-section profile-history-section">
              <h2 className="profile-section-title">
                Order History
              </h2>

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
            </section>

          </div>

          {/* Secondary Column */}
          <div className="profile-column profile-secondary-column">

            {/* Application Settings */}
            <section className="profile-section profile-settings-section">
              <h2 className="profile-section-title">
                Application settings
              </h2>

              <div className="profile-settings-list">

                {/* Edit Account */}
                <button
                  className="profile-settings-item"
                  onClick={() => navigate('/profile/edit')}
                >
                  <div className="profile-settings-icon blue-bg">
                    <Icon name="user" size={18} color="#0b6e99" />
                  </div>

                  <div className="profile-settings-text">
                    <span className="profile-settings-label">
                      Edit account
                    </span>

                    <span className="profile-settings-sub">
                      Name, Location, Contact Number
                    </span>
                  </div>

                  <Icon name="chevron-right" size={18} color="#cbd5e1" />
                </button>

                {/* Change Password */}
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

                {/* Language */}
                <button
                  className="profile-settings-item"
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

                {/* Dark Mode */}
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
            </section>

            {/* Profile Actions */}
            <div className="profile-actions">

              {/* Feedback */}
              <button
                className="profile-feedback-btn"
                onClick={() => navigate('/profile/feedback')}
              >
                <Icon name="mail" size={18} color="#0b6e99" />
                <span>Send feedback</span>
              </button>

              {/* Logout */}
              <button
                className="profile-logout-btn"
                onClick={handleLogout}
              >
                Log out
              </button>

            </div>

          </div>
        </div>
      </div>
    </div>
  )
}
