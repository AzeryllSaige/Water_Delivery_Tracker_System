
import { Link } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import landingArtwork from '../../AquaTrack Refill Ready Delivery-fixed.png'
import {
  useAdminStore,
  formatOperatingTime,
} from '../context/AdminStoreContext.jsx'
import './LandingStoreInfo.css'

const features = [
  {
    icon: 'cart',
    title: 'Order in a few steps',
    description: 'Choose your refill quantity and payment option in one simple flow.',
  },
  {
    icon: 'truck',
    title: 'Follow your delivery',
    description: 'Check order progress and delivery updates from your account.',
  },
  {
    icon: 'clock',
    title: 'Keep everything organized',
    description: 'Review your orders and account details whenever you need them.',
  },
]

export default function Landing() {
  const { store } = useAdminStore()

  const operatingHours = store.operatingHours || []

  return (
    <div className="screen landing-screen">
      <header className="landing-header">
        <Link className="landing-brand" to="/" aria-label="AquaTrack home">
          <span className="landing-brand-icon">
            <Icon name="droplet" size={23} color="#FFFFFF" />
          </span>
          <span className="landing-brand-copy">
            <strong>AquaTrack</strong>
            <small>Water refill made simple</small>
          </span>
        </Link>
      </header>

      <main className="landing-main">
        <section className="landing-copy">
          <p className="landing-eyebrow">A BETTER WAY TO REFILL</p>
          <h1>Clean water, delivered the simple way.</h1>
          <p className="landing-description">
            Order water refills, follow delivery progress, and keep your orders
            together in one easy-to-use place.
          </p>

          <div className="landing-actions">
            <Link className="landing-primary-action" to="/login">
              Get started
              <Icon name="chevron-right" size={18} color="#FFFFFF" />
            </Link>
          </div>

          <p className="landing-note">
            Create an account to place your first order.
          </p>
        </section>

        <div className="landing-visual" aria-hidden="true">
          <img className="landing-illustration" src={landingArtwork} alt="" />
        </div>
      </main>

      <section className="landing-features" aria-label="AquaTrack features">
        {features.map((feature) => (
          <article className="landing-feature-card" key={feature.title}>
            <span className="landing-feature-icon">
              <Icon name={feature.icon} size={22} color="#0B6E99" />
            </span>
            <span className="landing-feature-copy">
              <strong>{feature.title}</strong>
              <span>{feature.description}</span>
            </span>
          </article>
        ))}
      </section>

      <section className="landing-store-section">
        <div className="landing-store-heading">
          <p className="landing-eyebrow">ABOUT OUR STORE</p>
          <h2>Get to Know Our Store</h2>
          <p>
            Meet {store.storeName || 'our store'} and find our location,
            contact information, and operating hours.
          </p>
        </div>

        <div className="landing-store-grid">
          <article className="landing-store-card">
            <span className="landing-store-card-icon">
              <Icon name="store" size={22} color="#0B6E99" />
            </span>

            <h3>Store Details</h3>
            <h4>{store.storeName || 'AquaTrack Store'}</h4>

            <p>
              <Icon name="map-pin" size={15} />
              <span>{store.address || 'Store address not yet provided.'}</span>
            </p>

            <p>
              <Icon name="phone" size={15} />
              {store.contactNumber ? (
                <a href={`tel:${store.contactNumber}`}>
                  {store.contactNumber}
                </a>
              ) : (
                <span>Contact number not yet provided.</span>
              )}
            </p>

            <p>
              <Icon name="mail" size={15} />
              {store.email ? (
                <a href={`mailto:${store.email}`}>{store.email}</a>
              ) : (
                <span>Email address not yet provided.</span>
              )}
            </p>
          </article>

          <article className="landing-store-card">
            <span className="landing-store-card-icon">
              <Icon name="clock" size={22} color="#0B6E99" />
            </span>

            <h3>Operating Hours</h3>

            {operatingHours.map((hours) => (
              <div className="landing-hours-row" key={hours.day}>
                <span>{hours.day}</span>
                <strong className={hours.isOpen ? '' : 'landing-store-closed'}>
                  {hours.isOpen
                    ? `${formatOperatingTime(hours.openTime)} – ${formatOperatingTime(hours.closeTime)}`
                    : 'Closed'}
                </strong>
              </div>
            ))}
          </article>
        </div>
      </section>

      <footer className="landing-footer">
        AquaTrack <span aria-hidden="true">·</span> Water refill made simple
      </footer>
    </div>
  )
}
