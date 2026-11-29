import { Link, useParams } from 'react-router-dom'
import StatusBar from '../../components/StatusBar.jsx'
import Icon from '../../components/Icon.jsx'

export default function RiderMarkDelivered() {
  const { orderId } = useParams()

  return (
    <div className="screen mark-delivered-screen">
      <StatusBar />

      {/* Settings icon at top-right */}
      <Link to="/rider/settings" className="settings-link">
        <div className="settings-icon-bg">
          <Icon name="settings" size={20} color="#0b7aad" />
        </div>
      </Link>

      {/* Success Section */}
      <div className="success-section">
        {/* Success Circle */}
        <div className="success-circle">
          <Icon name="droplet" size={48} color="#00a896" />
        </div>

        {/* Title & Subtitle */}
        <h2 className="success-title">Delivered Successfully!</h2>
        <p className="success-subtitle">Water delivery dispatched and completed</p>
      </div>

      {/* Summary Card */}
      <div className="delivery-summary-card">
        <p className="summary-title">DELIVERY SUMMARY</p>

        <div className="summary-row">
          <span className="summary-label">Order Code</span>
          <span className="summary-value">#{orderId}</span>
        </div>
        <div className="summary-divider" />

        <div className="summary-row">
          <span className="summary-label">Customer</span>
          <span className="summary-value">Ivan Lingo</span>
        </div>
        <div className="summary-divider" />

        <div className="summary-row">
          <span className="summary-label">Location</span>
          <span className="summary-value">Makati City</span>
        </div>
        <div className="summary-divider" />

        <div className="summary-row">
          <span className="summary-label">Items Delivered</span>
          <span className="summary-value">2 × 10 Gal</span>
        </div>
        <div className="summary-divider" />

        <div className="summary-row">
          <span className="summary-label">Completed At</span>
          <span className="summary-value completed-at-value">3:14 PM</span>
        </div>
      </div>

      {/* Bottom Button */}
      <div className="bottom-button-wrapper">
        <Link to="/rider/orders" className="btn-back-to-orders">
          Back to Orders
        </Link>
      </div>
    </div>
  )
}