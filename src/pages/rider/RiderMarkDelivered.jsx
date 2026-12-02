import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import StatusBar from '../../components/StatusBar.jsx'
import Icon from '../../components/Icon.jsx'
import * as api from '../../services/api.js'

export default function RiderMarkDelivered() {
  const { orderId } = useParams()
  const [delivery, setDelivery] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let current = true
    api.markRiderOrderDelivered(orderId).then((result) => {
      if (current) setDelivery(result)
    }).catch((markError) => {
      if (current) setError(markError.message || 'Unable to complete this delivery.')
    })
    return () => { current = false }
  }, [orderId])

  if (error) {
    return (
      <div className="screen mark-delivered-screen">
        <StatusBar />
        <p className="form-error" role="alert">{error}</p>
        <Link to="/rider/orders" className="link-bold">Back to orders</Link>
      </div>
    )
  }

  if (!delivery) {
    return (
      <div className="screen mark-delivered-screen">
        <StatusBar />
        <div className="center-loading"><div className="spinner dark" /></div>
      </div>
    )
  }

  const completedAt = delivery.completedAt
    ? new Date(delivery.completedAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
    : '3:14 PM'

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
          <Icon name="check" size={34} color="#00a896" strokeWidth={3} />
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
          <span className="summary-value">#{delivery.id}</span>
        </div>
        <div className="summary-divider" />

        <div className="summary-row">
          <span className="summary-label">Customer</span>
          <span className="summary-value">{delivery.customer}</span>
        </div>
        <div className="summary-divider" />

        <div className="summary-row">
          <span className="summary-label">Location</span>
          <span className="summary-value">{delivery.location}</span>
        </div>
        <div className="summary-divider" />

        <div className="summary-row">
          <span className="summary-label">Items Delivered</span>
          <span className="summary-value">{delivery.items}</span>
        </div>
        <div className="summary-divider" />

        <div className="summary-row">
          <span className="summary-label">Completed At</span>
          <span className="summary-value completed-at-value">{completedAt}</span>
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