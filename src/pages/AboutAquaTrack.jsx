import './AboutAquaTrack.css'
import { useNavigate } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import {
  useAdminStore,
  formatOperatingTime,
} from '../context/AdminStoreContext.jsx'

export default function AboutAquaTrack() {
  const navigate = useNavigate()
  const { store } = useAdminStore()

  return (
    <div className="screen with-nav profile-screen about-page-screen">
      <div className="about-scroll-content">

        {/* Top Header Bar */}
        <div className="about-top-bar">
          <button
            className="about-back-btn"
            onClick={() => navigate('/profile')}
            aria-label="Back"
          >
            <Icon name="arrow-left" size={18} color="#0B6E99" />
          </button>

          <div className="about-brand-group">
            <div className="about-brand-icon">
              <Icon name="droplet" size={18} color="#0B6E99" />
            </div>

            <div className="about-brand-text">
              <span className="about-brand-name">AquaTrack</span>
              <span className="about-brand-sub">
                Water refill made simple
              </span>
            </div>
          </div>
        </div>

        {/* Teal Hero Banner Card */}
        <div className="about-hero-card">
          <span className="about-hero-eyebrow">
            CLEAN WATER, DELIVERED
          </span>

          <h1 className="about-hero-title">
            Your trusted water delivery partner
          </h1>

          <p className="about-hero-body">
            Order refills, track every delivery, and keep your water
            transactions organized in one simple platform.
          </p>

          <button
            className="about-hero-cta"
            onClick={() => navigate('/orders')}
          >
            Order Now
          </button>
        </div>

        {/* About AquaTrack Overview */}
        <div className="about-overview-section">
          <h2 className="about-section-heading">
            About AquaTrack
          </h2>

          <p className="about-section-description">
            AquaTrack makes clean water accessible and delivery
            effortless. Our platform turns every refill order into
            a reliable, trackable, and transparent experience.
          </p>
        </div>

        {/* Feature Cards */}
        <div className="about-feature-cards-list">
          <div className="about-feature-card">
            <h3 className="about-feature-title">Easy Ordering</h3>
            <p className="about-feature-text">
              Place water refill orders in just a few taps.
            </p>
          </div>

          <div className="about-feature-card">
            <h3 className="about-feature-title">Reliable Delivery</h3>
            <p className="about-feature-text">
              Get your water delivered when you need it.
            </p>
          </div>

          <div className="about-feature-card">
            <h3 className="about-feature-title">
              Transparent Records
            </h3>
            <p className="about-feature-text">
              View orders, payments, and delivery records.
            </p>
          </div>
        </div>

        {/* Store Information */}
        <section className="about-store-section">
          <h2 className="about-section-heading">
            Store Information
          </h2>

          <div className="about-store-card">
            <h3>{store.storeName}</h3>

            <div className="about-store-info-row">
              <Icon name="map-pin" size={18} color="#0B6E99" />
              <div>
                <strong>Store Address</strong>
                <p>{store.address || 'Not available'}</p>
              </div>
            </div>

            <div className="about-store-info-row">
              <Icon name="phone" size={18} color="#0B6E99" />
              <div>
                <strong>Contact Number</strong>
                <p>{store.contactNumber || 'Not available'}</p>
              </div>
            </div>

            <div className="about-store-info-row">
              <Icon name="mail" size={18} color="#0B6E99" />
              <div>
                <strong>Email Address</strong>
                <p>{store.email || 'Not available'}</p>
              </div>
            </div>
          </div>
        </section>

        {/* Updated Operating Hours */}
        <section className="about-store-hours-section">
          <h2 className="about-section-heading">
            Operating Hours
          </h2>

          <div className="about-store-card">
            {store.operatingHours.map((entry) => (
              <div
                className="about-store-hours-row"
                key={entry.day}
              >
                <strong>{entry.day}</strong>

                <span className={entry.isOpen ? 'hours-open' : 'hours-closed'}>
                  {entry.isOpen
                    ? `${formatOperatingTime(entry.openTime)} – ${formatOperatingTime(entry.closeTime)}`
                    : 'Closed'}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Bottom CTA Block */}
        <div className="about-bottom-cta-block">
          <h3 className="about-cta-heading">
            Ready for simpler water delivery?
          </h3>

          <p className="about-cta-subtext">
            Order, track, and manage your refills with AquaTrack.
          </p>

          <button
            className="about-cta-button"
            onClick={() => navigate('/orders')}
          >
            Get Started
          </button>
        </div>

      </div>
    </div>
  )
}
