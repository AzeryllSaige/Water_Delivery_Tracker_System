import { Link, useParams, useNavigate } from 'react-router-dom'
import StatusBar from '../../components/StatusBar.jsx'
import Icon from '../../components/Icon.jsx'
import mapPreview from '../../assets/rider-map/map-preview.png'
import ellipse from '../../assets/rider-map/ellipse.svg'

export default function RiderJobDetails() {
  const { orderId } = useParams()
  const navigate = useNavigate()

  // Sample job data - in real app would come from API
  const job = {
    id: orderId,
    customer: 'Ivan Lingo',
    phone: '+63 917 123 4567',
    location: '123 Makati Ave, Makati City',
    items: '2 × 10 Gal',
    time: '3:00 PM',
    status: 'Out for delivery',
    notes: 'Leave at reception if no answer'
  }

  const handleNavigate = () => {
    navigate(`/rider/navigate/${job.id}`)
  }

  const handleMarkDelivered = () => {
    navigate(`/rider/mark-delivered/${job.id}`)
  }

  return (
    <div className="screen with-nav">
      <StatusBar />

      {/* Header */}
      <header className="job-details-header">
        <Link to="/rider/orders" className="back-btn">
          <Icon name="chevron-left" size={19} color="#141a29" />
        </Link>
        <h1 className="job-details-title">Order #{job.id}</h1>
      </header>

      {/* Status Badge */}
      <div className="job-status-badge out-for-delivery">
        <span>{job.status}</span>
      </div>

      {/* Order Info Card */}
      <div className="job-info-card">
        <div className="info-row">
          <span className="info-label">Customer</span>
          <span className="info-value">{job.customer}</span>
        </div>
        <div className="info-divider" />
        <div className="info-row">
          <span className="info-label">Phone</span>
          <span className="info-value">{job.phone}</span>
        </div>
        <div className="info-divider" />
        <div className="info-row">
          <span className="info-label">Location</span>
          <span className="info-value">{job.location}</span>
        </div>
        <div className="info-divider" />
        <div className="info-row">
          <span className="info-label">Items</span>
          <span className="info-value">{job.items}</span>
        </div>
        <div className="info-divider" />
        <div className="info-row">
          <span className="info-label">Time</span>
          <span className="info-value">{job.time}</span>
        </div>
      </div>

      {/* Map Preview from Figma */}
      <div className="detail-map-container">
        <img
          src={mapPreview}
          alt="Route map preview"
          className="detail-map-image"
        />
        <div className="eta-banner">
          <div className="eta-left">
            <span className="eta-main">ETA 10 min</span>
            <span className="eta-distance">2.0 km away</span>
          </div>
          <div className="live-indicator">
            <img src={ellipse} alt="" className="live-dot" />
            <span className="live-text">LIVE</span>
          </div>
        </div>
      </div>

      {/* Route */}
      <div className="detail-route">
        <div className="route-point current">
          <div className="route-dot current" />
          <div className="route-text">
            <span className="route-label">Your Location</span>
            <span className="route-address">Current GPS Position</span>
          </div>
        </div>
        <div className="route-line" />
        <div className="route-point destination">
          <div className="route-dot destination" />
          <div className="route-text">
            <span className="route-label">Delivery Address</span>
            <span className="route-address">{job.location}</span>
          </div>
        </div>
      </div>

      {/* Action Buttons - View Details & Mark as Delivered per Figma node 450-62 */}
      <div className="job-action-buttons">
        <button className="btn-view-details" onClick={handleNavigate}>
          <Icon name="map-pin" size={18} color="#0b7aad" />
          <span>Navigate</span>
        </button>
        <button className="btn-mark-delivered" onClick={handleMarkDelivered}>
          <Icon name="check" size={18} color="#fff" />
          <span>Mark as Delivered</span>
        </button>
      </div>

      <div className="bottom-nav-spacer" />
    </div>
  )
}