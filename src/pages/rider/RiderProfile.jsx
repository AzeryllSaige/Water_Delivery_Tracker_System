
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import StatusBar from '../../components/StatusBar.jsx'
import BottomNav from '../../components/BottomNav.jsx'
import Icon from '../../components/Icon.jsx'
import Modal from '../../components/Modal.jsx'
import { formatProfileAddress } from '../../services/api.js'
import { useI18n } from '../../i18n.jsx'
import { applyTheme, getSavedTheme, persistTheme } from '../../utils/theme.js'

export default function RiderProfile() {
  const { user, logout } = useAuth()
  const { setLanguage: setGlobalLanguage } = useI18n()
  const [showLogoutConfirmation, setShowLogoutConfirmation] = useState(false)
  const [logoutError, setLogoutError] = useState('')
  const [darkMode, setDarkMode] = useState(getSavedTheme)
  const [pushNotifications, setPushNotifications] = useState(true)
  const [emailDigests, setEmailDigests] = useState(true)
  const [language, setLanguage] = useState('English')
  const [languageOpen, setLanguageOpen] = useState(false)

  const isActive = user?.isActive ?? true

  useEffect(() => {
    const savedPush =
      localStorage.getItem('aquatrack_push_notifications') ??
      localStorage.getItem('rider_push_notifications')
    const savedEmail =
      localStorage.getItem('aquatrack_email_digests') ??
      localStorage.getItem('rider_email_digests')
    const savedLanguage = localStorage.getItem('aquatrack_language')

    applyTheme(getSavedTheme())
    if (savedPush !== null) setPushNotifications(savedPush === 'true')
    if (savedEmail !== null) setEmailDigests(savedEmail === 'true')
    if (savedLanguage) setLanguage(savedLanguage)
  }, [])

  const handleLogout = async () => {
    try {
      await logout()
    } catch (error) {
      setLogoutError(error.message || 'Unable to log out. Please try again.')
    }
  }

  const displayValue = (value) => value?.trim() || 'Not provided'

  const profileDetails = [
    { label: 'Full name', value: displayValue(user?.fullName || user?.name), icon: 'user' },
    { label: 'Email address', value: displayValue(user?.email), icon: 'mail' },
    { label: 'Phone number', value: displayValue(user?.phoneNumber), icon: 'phone' },
    { label: 'License number', value: displayValue(user?.licenseNumber), icon: 'id-card' },
    { label: 'License plate number', value: displayValue(user?.licensePlate), icon: 'id-card' },
    { label: 'Vehicle type', value: displayValue(user?.vehicleType), icon: 'bike' },
    { label: 'Account status', value: isActive ? 'Active' : 'Inactive', icon: 'check' },
    { label: 'Address', value: displayValue(formatProfileAddress(user)), icon: 'map-pin' },
  ]

  const handlePushChange = (checked) => {
    setPushNotifications(checked)
    localStorage.setItem('aquatrack_push_notifications', checked.toString())
    localStorage.setItem('rider_push_notifications', checked.toString())
  }

  const handleEmailChange = (checked) => {
    setEmailDigests(checked)
    localStorage.setItem('aquatrack_email_digests', checked.toString())
    localStorage.setItem('rider_email_digests', checked.toString())
  }

  const handleLanguageChange = (selectedLanguage) => {
    setLanguage(selectedLanguage)
    localStorage.setItem('aquatrack_language', selectedLanguage)
    setGlobalLanguage(selectedLanguage)
    setLanguageOpen(false)
  }

  const languageLabel =
    language === 'English'
      ? 'English (US)'
      : language === 'Filipino'
        ? 'Filipino'
        : language === 'Cebuano'
          ? 'Bisaya'
          : language

  const languages = [
    { code: 'English', label: 'English (US)' },
    { code: 'Filipino', label: 'Filipino' },
    { code: 'Cebuano', label: 'Bisaya' },
  ]

  return (
    <div className="screen with-nav rider-profile-screen">
      <StatusBar />

      <main className="rider-profile-content">
        <header className="rider-profile-header">
          <h1 className="profile-title">Rider Profile</h1>
          <Link to="/rider" className="droplet-logo" aria-label="Rider dashboard">
            <Icon name="droplet" size={20} color="#0b7aad" />
          </Link>
        </header>

        <section className="profile-summary" aria-label="Rider account">
          <div className="avatar-stack">
            {user?.profilePhoto || user?.profilePicturePath ? (
              <img
                src={user.profilePhoto || user.profilePicturePath}
                alt="Rider profile"
              />
            ) : (
              <Icon name="droplet" size={28} color="#0b7aad" />
            )}
          </div>

          <div className="name-info">
            <h2 className="rider-name">
              {displayValue(user?.fullName || user?.name)}
            </h2>
            <span className="profile-account-label">Rider account</span>
            <span className={`availability-badge${isActive ? '' : ' inactive'}`}>
              <span className={`status-dot ${isActive ? 'active' : 'inactive'}`} />
              <span className="status-text">
                {isActive ? 'Active' : 'Inactive'}
              </span>
            </span>
          </div>
        </section>

        <section
          className="profile-details"
          aria-labelledby="personal-information-title"
        >
          <h2 className="profile-section-title" id="personal-information-title">
            Personal information
          </h2>

          <div className="details-card">
            {profileDetails.map((detail) => (
              <div className="detail-row" key={detail.label}>
                <span className="detail-icon">
                  <Icon name={detail.icon} size={15} color="#0b7aad" />
                </span>

                <span className="detail-copy">
                  <span className="detail-label">{detail.label}</span>
                  <span className="detail-value">{detail.value}</span>
                </span>
              </div>
            ))}
          </div>

          <section
            className="profile-account-section"
            aria-labelledby="profile-account-title"
          >
            <h2 className="profile-section-title" id="profile-account-title">
              Account
            </h2>

            <div className="profile-account-card">
              <Link to="/rider/edit-rider" className="edit-account-row">
                <span className="edit-icon-bg">
                  <Icon name="user" size={18} color="#0b7aad" />
                </span>

                <span className="edit-text">
                  <span className="edit-title">Edit account</span>
                  <span className="edit-subtitle">
                    Name, address, and contact number
                  </span>
                </span>

                <Icon name="chevron-right" size={18} color="#94a3b8" />
              </Link>

              <Link to="/rider/delivery-history" className="edit-account-row">
                <span className="edit-icon-bg">
                  <Icon name="cart" size={18} color="#0b7aad" />
                </span>

                <span className="edit-text">
                  <span className="edit-title">Delivery history</span>
                  <span className="edit-subtitle">
                    View your completed deliveries
                  </span>
                </span>

                <Icon name="chevron-right" size={18} color="#94a3b8" />
              </Link>
            </div>
          </section>

          <section
            className="rider-profile-settings"
            aria-label="Application settings"
          >
            <section className="settings-section">
              <h2 className="profile-section-title">Appearance</h2>
              <div className="settings-card">
                <div className="settings-row">
                  <div className="row-left">
                    <div className="icon-wrap">
                      <Icon name="moon" size={20} color="#0b7aad" />
                    </div>
                    <div className="text-group">
                      <h3 className="row-title">Dark mode</h3>
                      <p className="row-subtitle">Switch app appearance</p>
                    </div>
                  </div>
                  <Toggle
                    checked={darkMode}
                    label="Dark mode"
                    onChange={(checked) => {
                      setDarkMode(checked)
                      persistTheme(checked)
                    }}
                  />
                </div>

                <div className="settings-divider" />

                <button
                  type="button"
                  className="settings-row with-chevron"
                  onClick={() => setLanguageOpen((open) => !open)}
                  aria-label={`Change language, current language ${languageLabel}`}
                  aria-expanded={languageOpen}
                >
                  <div className="row-left">
                    <div className="icon-wrap">
                      <Icon name="globe" size={20} color="#0b7aad" />
                    </div>
                    <div className="text-group">
                      <h3 className="row-title">Language</h3>
                      <p className="row-subtitle">{languageLabel}</p>
                    </div>
                  </div>
                  <Icon name="chevron-right" size={18} color="#94a3b8" />
                </button>

                {languageOpen && (
                  <div
                    className="rider-language-options"
                    role="radiogroup"
                    aria-label="Language"
                  >
                    {languages.map((item) => (
                      <button
                        type="button"
                        key={item.code}
                        className={`rider-language-option ${
                          language === item.code ? 'active' : ''
                        }`}
                        role="radio"
                        aria-checked={language === item.code}
                        onClick={() => handleLanguageChange(item.code)}
                      >
                        <span>{item.label}</span>
                        {language === item.code && (
                          <Icon name="check" size={18} color="#0b7aad" />
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </section>

            <section className="settings-section">
              <h2 className="profile-section-title">Notifications</h2>
              <div className="settings-card">
                <div className="settings-row">
                  <div className="row-left">
                    <div className="icon-wrap">
                      <Icon name="bell" size={22} color="#0b7aad" />
                    </div>
                    <div className="text-group">
                      <h3 className="row-title">Push Notifications</h3>
                      <p className="row-subtitle">New order and alerts</p>
                    </div>
                  </div>
                  <Toggle
                    checked={pushNotifications}
                    label="Push notifications"
                    onChange={handlePushChange}
                  />
                </div>

                <div className="settings-divider" />

                <div className="settings-row">
                  <div className="row-left">
                    <div className="icon-wrap">
                      <Icon name="mail" size={20} color="#0b7aad" />
                    </div>
                    <div className="text-group">
                      <h3 className="row-title">Email Digests</h3>
                      <p className="row-subtitle">Daily summary at 8:00 PM</p>
                    </div>
                  </div>
                  <Toggle
                    checked={emailDigests}
                    label="Email digests"
                    onChange={handleEmailChange}
                  />
                </div>
              </div>
            </section>
          </section>

          <button
            className="btn-logout"
            onClick={() => {
              setLogoutError('')
              setShowLogoutConfirmation(true)
            }}
          >
            Log out
          </button>
        </section>
      </main>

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

      <BottomNav />
    </div>
  )
}

function Toggle({ checked, label, onChange }) {
  return (
    <button
      type="button"
      className={`rider-toggle-switch ${checked ? 'active' : ''}`}
      onClick={() => onChange(!checked)}
      aria-label={label}
      aria-checked={checked}
      role="switch"
    >
      <span className="toggle-thumb" />
    </button>
  )
}