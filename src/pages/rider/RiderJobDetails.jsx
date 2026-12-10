
import { useEffect, useState, useCallback, useRef } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import StatusBar from '../../components/StatusBar.jsx'
import Icon from '../../components/Icon.jsx'
import * as api from '../../services/api.js'
import DeliveryMap from '../../components/DeliveryMap.jsx'
import MapDirections from '../../components/MapDirections.jsx'

export default function RiderJobDetails() {
  const { orderId } = useParams()
  const navigate = useNavigate()

  const [job, setJob] = useState(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [actionError, setActionError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  // Live GPS tracking state
  const [riderLocation, setRiderLocation] = useState(null)
  const [gpsActive, setGpsActive] = useState(false)
  const [gpsError, setGpsError] = useState('')

  const lastSentAtRef = useRef(0)
  const sendingLocationRef = useRef(false)

  const loadJob = useCallback(async (showLoading = true) => {
    try {
      if (showLoading) setLoading(true)
      setError('')

      const order = await api.getRiderOrderById(orderId)
      setJob(order)
    } catch (err) {
      setError(err.message || 'Unable to load order details.')
    } finally {
      setLoading(false)
    }
  }, [orderId])

  useEffect(() => {
    loadJob()
  }, [loadJob])

  // =====================================
  // RIDER LIVE GPS TRACKING
  // =====================================

  useEffect(() => {
    if (!job || job.status !== 'out_for_delivery') {
      setGpsActive(false)
      setGpsError('')
      return undefined
    }

    if (!navigator.geolocation) {
      setGpsActive(false)
      setGpsError('GPS is not supported by this browser.')
      return undefined
    }

    let active = true
    lastSentAtRef.current = 0
    sendingLocationRef.current = false

    setGpsActive(true)
    setGpsError('Waiting for GPS signal...')

    const watchId = navigator.geolocation.watchPosition(
      async (position) => {
        if (!active) return

        const location = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy ?? null,
          heading: position.coords.heading ?? null,
          speed: position.coords.speed ?? null,
        }

        // Show the rider's current position on their map.
        setRiderLocation(location)
        setGpsError('')

        // Send location to the backend at most once every 5 seconds.
        const now = Date.now()

        if (
          now - lastSentAtRef.current < 5000 ||
          sendingLocationRef.current
        ) {
          return
        }

        lastSentAtRef.current = now
        sendingLocationRef.current = true

        try {
          await api.updateRiderLocation(job.id, location)

          if (active) {
            setGpsError('')
          }
        } catch (err) {
          if (active) {
            setGpsError(
              err.message || 'Unable to send your GPS location to the server.'
            )
          }
        } finally {
          sendingLocationRef.current = false
        }
      },
      (gpsErr) => {
        if (!active) return

        setGpsActive(false)

        if (gpsErr.code === 1) {
          setGpsError(
            'Location permission denied. Please allow location access in your browser.'
          )
        } else if (gpsErr.code === 2) {
          setGpsError('Your current location is unavailable. Check your GPS.')
        } else if (gpsErr.code === 3) {
          setGpsError('GPS request timed out. Waiting for another GPS update...')
        } else {
          setGpsError('Unable to access your current location.')
        }
      },
      {
        enableHighAccuracy: true,
        maximumAge: 5000,
        timeout: 15000,
      }
    )

    return () => {
      active = false
      navigator.geolocation.clearWatch(watchId)
      setGpsActive(false)
    }
  }, [job?.id, job?.status])

  const handleNavigate = () => {
    navigate(`/rider/navigate/${job.id}`)
  }

  const handleMarkDelivered = () => {
    navigate(`/rider/mark-delivered/${job.id}`)
  }

  const handleAcceptOrder = async () => {
    try {
      setSubmitting(true)
      setActionError('')
      setSuccessMessage('')

      await api.acceptRiderOrder(job.id)

      await loadJob(false)
      setSuccessMessage('Order accepted successfully.')
    } catch (err) {
      setActionError(err.message || 'Unable to accept this order.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleStartDelivery = async () => {
    try {
      setSubmitting(true)
      setActionError('')
      setSuccessMessage('')

      await api.startRiderDelivery(job.id)

      await loadJob(false)
      setSuccessMessage('Delivery started successfully.')
    } catch (err) {
      setActionError(err.message || 'Unable to start delivery.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="screen with-nav rider-job-details-screen">
        <StatusBar />
        <div className="center-loading">
          <span className="spinner" />
        </div>
      </div>
    )
  }

  if (error || !job) {
    return (
      <div className="screen with-nav rider-job-details-screen">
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

  const canAccept =
    job.status === 'pending' ||
    job.status === 'preparing'

  const canStartDelivery = job.status === 'accepted'

  const isOutForDelivery =
    job.status === 'out_for_delivery'

  const isAwaitingCustomer =
    job.status === 'delivered'

  const isCompleted =
    job.status === 'completed'

  return (
    <div className="screen with-nav rider-job-details-screen">
      <StatusBar />

      {/* Header */}
      <header className="job-details-header">
        <Link to="/rider/orders" className="back-btn">
          <Icon name="chevron-left" size={19} color="#141a29" />
        </Link>

        <h1 className="job-details-title">
          Order #{job.id}
        </h1>
      </header>

      <main className="rider-job-details-content">

        {/* Status Badge */}
        <div className={`job-status-badge ${job.statusClass}`}>
          <span>{job.statusLabel}</span>
        </div>

        {/* Success Message */}
        {successMessage && (
          <div
            style={{
              padding: '12px 14px',
              marginBottom: '14px',
              borderRadius: '10px',
              background: '#dcfce7',
              color: '#166534',
              fontSize: '14px',
            }}
          >
            {successMessage}
          </div>
        )}

        {/* Action Error */}
        {actionError && (
          <div
            role="alert"
            style={{
              padding: '12px 14px',
              marginBottom: '14px',
              borderRadius: '10px',
              background: '#fee2e2',
              color: '#b91c1c',
              fontSize: '14px',
            }}
          >
            {actionError}
          </div>
        )}

        {/* Order Info Card */}
        <div className="job-info-card">
          <div className="info-row">
            <span className="info-label">Customer</span>
            <span className="info-value">{job.customer}</span>
          </div>

          <div className="info-divider" />

          <div className="info-row">
            <span className="info-label">Phone</span>
            <span className="info-value">
              {job.phone || 'Not provided'}
            </span>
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
            <span className="info-value">
              {job.paymentMethod || 'Not provided'}
            </span>
          </div>

          <div className="info-divider" />

          <div className="info-row info-row-total">
            <span className="info-label">Total Amount</span>
            <span className="info-value">
              ₱{Number(job.totalAmount || 0).toFixed(2)}
            </span>
          </div>
        </div>

        {/* GPS Tracking Status */}
        {isOutForDelivery && (
          <div
            role="status"
            style={{
              padding: '12px 14px',
              marginBottom: '12px',
              borderRadius: '10px',
              background: gpsError ? '#fff7ed' : '#eff6ff',
              color: gpsError ? '#c2410c' : '#1d4ed8',
              fontSize: '13px',
              lineHeight: 1.5,
            }}
          >
            <strong>
              {gpsActive ? 'Live GPS tracking active' : 'GPS tracking'}
            </strong>
            <br />
            {gpsError || 'Your location is being shared with the customer.'}
          </div>
        )}

        {/* Delivery Map */}
        <DeliveryMap
          address={job.location}
          latitude={job.latitude}
          longitude={job.longitude}
          orderId={job.id}
          status={job.status}
          riderLocation={riderLocation}
          isRider
        />

        <MapDirections
          address={job.location}
          latitude={job.latitude}
          longitude={job.longitude}
        />

        {/* Action Buttons */}
        <div className="job-action-buttons">

          {/* Accept Order */}
          {canAccept && (
            <button
              className="btn-mark-delivered"
              onClick={handleAcceptOrder}
              disabled={submitting}
            >
              <Icon name="check" size={18} color="#fff" />
              <span>
                {submitting ? 'Accepting...' : 'Accept Order'}
              </span>
            </button>
          )}

          {/* Start Delivery */}
          {canStartDelivery && (
            <>
              <button
                className="btn-view-details"
                onClick={handleNavigate}
              >
                <Icon name="map-pin" size={18} color="#0b7aad" />
                <span>Navigate</span>
              </button>

              <button
                className="btn-mark-delivered"
                onClick={handleStartDelivery}
                disabled={submitting}
              >
                <Icon name="truck" size={18} color="#fff" />
                <span>
                  {submitting ? 'Starting...' : 'Start Delivery'}
                </span>
              </button>
            </>
          )}

          {/* Out for Delivery */}
          {isOutForDelivery && (
            <>
              <button
                className="btn-view-details"
                onClick={handleNavigate}
              >
                <Icon name="map-pin" size={18} color="#0b7aad" />
                <span>Navigate</span>
              </button>

              <button
                className="btn-mark-delivered"
                onClick={handleMarkDelivered}
              >
                <Icon name="check" size={18} color="#fff" />
                <span>Mark as Delivered</span>
              </button>
            </>
          )}

          {/* Awaiting Customer Confirmation */}
          {isAwaitingCustomer && (
            <div
              style={{
                width: '100%',
                padding: '14px',
                borderRadius: '10px',
                background: '#eff6ff',
                color: '#1d4ed8',
                textAlign: 'center',
                fontSize: '14px',
                lineHeight: 1.5,
              }}
            >
              <strong>Delivery Reported</strong>
              <br />
              Waiting for the customer to confirm receipt.
            </div>
          )}

          {/* Completed */}
          {isCompleted && (
            <div
              style={{
                width: '100%',
                padding: '14px',
                borderRadius: '10px',
                background: '#dcfce7',
                color: '#166534',
                textAlign: 'center',
                fontSize: '14px',
                lineHeight: 1.5,
              }}
            >
              <strong>Order Completed</strong>
              <br />
              The customer has confirmed receipt.
            </div>
          )}

        </div>

        <div className="bottom-nav-spacer" />
      </main>
    </div>
  )
}
