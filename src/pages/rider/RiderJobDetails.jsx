import { useEffect, useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import StatusBar from '../../components/StatusBar.jsx'
import Icon from '../../components/Icon.jsx'
import mapPreview from '../../assets/rider-map/map-preview.png'
import ellipse from '../../assets/rider-map/ellipse.svg'
import * as api from '../../services/api.js'

export default function RiderJobDetails() {
  const { orderId } = useParams()
  const navigate = useNavigate()
  const [job, setJob] = useState(null)
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    let current = true
    api.getRiderOrder(orderId).then((order) => {
      if (!current) return
      if (!order) throw new Error('This order could not be found.')
      setJob(order)
    }).catch((error) => {
      if (current) setLoadError(error.message || 'Unable to load this order.')
    })
    return () => { current = false }
  }, [orderId])

  const handleMarkDelivered = () => {
    navigate(`/rider/mark-delivered/${job.id}`)
  }

  if (loadError) {
    return (
      <div className="screen rider-job-details-screen">
        <StatusBar />
        <p className="form-error" role="alert">{loadError}</p>
        <Link to="/rider/orders" className="link-bold">Back to orders</Link>
      </div>
    )
  }

  if (!job) {
    return (
      <div className="screen rider-job-details-screen">
        <StatusBar />
        <div className="center-loading"><div className="spinner dark" /></div>
      </div>
    )
  }

  const canMarkDelivered = job.status === 'out_for_delivery'

  return (
    <div className="screen with-nav rider-job-details-screen">
      <StatusBar />

      {/* Header */}
      <header className="job-details-header">
        <Link to="/rider/orders" className="back-btn">
          <Icon name="chevron-left" size={19} />
        </Link>
        <h1 className="job-details-title">Order #{job.id}</h1>
      </header>

      {/* Status Badge */}
      <div className={`job-status-badge ${job.statusClass}`}>
        <span>{job.statusLabel}</span>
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
          <span className="info-value">{job.phone || '—'}</span>
        </div>
        <div className="info-divider" />
        <div className="info-row">
          <span className="info-label">Location</span>
          <span className="info-value">{job.address || job.location}</span>
        </div>
        <div className="info-divider" />
        <div className="info-row">
          <span className="info-label">Items</span>
          <span className="info-value">{job.items}</span>
        </div>
        <div className="info-divider" />
        <div className="info-row">
          <span className="info-label">Time</span>
          <span className="info-value">{job.time || job.date || '—'}</span>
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
            <span className="eta-main">ETA {job.etaMinutes || 10} min</span>
            <span className="eta-distance">{job.distanceKm || 2} km away</span>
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
            <span className="route-address">{job.address || job.location}</span>
          </div>
        </div>
      </div>

      {/* Delivery action */}
      {canMarkDelivered && (
        <div className="job-action-buttons">
          <button type="button" className="btn-mark-delivered" onClick={handleMarkDelivered}>
            <Icon name="check" size={18} color="#fff" />
            <span>Mark as Delivered</span>
          </button>
        </div>
      )}

      <div className="bottom-nav-spacer" />
    </div>
  )
}