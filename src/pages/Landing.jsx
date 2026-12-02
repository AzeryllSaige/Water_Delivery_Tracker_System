import { Link } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import landingArtwork from '../assets/water-delivery-hero.svg'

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
            <Link className="landing-primary-action" to="/register">
              Get started
              <Icon name="chevron-right" size={18} color="#FFFFFF" />
            </Link>
          </div>
          <p className="landing-note">Create an account to place your first order.</p>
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

      <footer className="landing-footer">
        AquaTrack <span aria-hidden="true">·</span> Water refill made simple
      </footer>
    </div>
  )
}
