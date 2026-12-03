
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
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let isMounted = true

    const loadJob = async () => {
      try {
        setLoading(true)
        setError('')

        const order = await api.getRiderOrderById(orderId)

        if (isMounted) {
          setJob(order)
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Unable to load order details.')
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    loadJob()

    return () => {
      isMounted = false
    }
  }, [orderId])

  const handleNavigate = () => {
    navigate(`/rider/navigate/${job.id}`)
  }

  const handleMarkDelivered = () => {
    navigate(`/rider/mark-delivered/${job.id}`)
  }

  if (loading) {
    return (
      <div className="screen with-nav">
        <StatusBar />
        <div className="center-loading">
          <span className="spinner" />
        </div>
      </div>
    )
  }

  if (error || !job) {
    return (
      <div className="screen with-nav">
        <StatusBar />
        <header className="job-details-header">
          <Link to="/rider/orders" className="back-btn">
            <Icon name="chevron-left" size={19} color="#141a29" />
          </Link>
          <h1 className="job-details-title">Order Details</h1>
        </header>

        <div className="empty-state">
          <Icon name="alert-circle" size={42} color="#ef4444" />
          <p className="empty-text">
            {error || 'Order not found.'}
          </p>
          <Link to="/rider/orders" className="btn-back-to-orders">
            Back to Orders
          </Link>
        </div>
      </div>
    )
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
          <span className="info-value">{job.phone || 'Not provided'}</span>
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
          <span className="info-label">Order Date</span>
          <span className="info-value">{job.time}</span>
        </div>

        <div className="info-divider" />

        <div className="info-row">
          <span className="info-label">Payment</span>
          <span className="info-value">{job.paymentMethod || 'Not provided'}</span>
        </div>

        <div className="info-divider" />

        <div className="info-row">
          <span className="info-label">Total Amount</span>
          <span className="info-value">
            ₱{Number(job.totalAmount || 0).toFixed(2)}
          </span>
        </div>
      </div>

      {/* Map Preview */}
      <div className="detail-map-container">
        <img
          src={mapPreview}
          alt="Route map preview"
          className="detail-map-image"
        />
        <div className="eta-banner">
          <div className="eta-left">
            <span className="eta-main">Delivery Location</span>
            <span className="eta-distance">Assigned order destination</span>
          </div>
          <div className="live-indicator">
            <img src={ellipse} alt="" className="live-dot" />
            <span className="live-text">ORDER</span>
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

      {/* Action Buttons */}
      <div className="job-action-buttons">
        <button className="btn-view-details" onClick={handleNavigate}>
          <Icon name="map-pin" size={18} color="#0b7aad" />
          <span>Navigate</span>
        </button>

        {job.status === 'out_for_delivery' && (
          <button className="btn-mark-delivered" onClick={handleMarkDelivered}>
            <Icon name="check" size={18} color="#fff" />
            <span>Mark as Delivered</span>
          </button>
        )}
      </div>

      <div className="bottom-nav-spacer" />
    </div>
  )
}
