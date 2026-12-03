
import { useEffect, useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import StatusBar from '../../components/StatusBar.jsx'
import Icon from '../../components/Icon.jsx'
import * as api from '../../services/api.js'

export default function RiderMarkDelivered() {
  const { orderId } = useParams()
  const navigate = useNavigate()

  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [delivered, setDelivered] = useState(false)
  const [completedAt, setCompletedAt] = useState('')

  useEffect(() => {
    let isMounted = true

    async function loadOrder() {
      try {
        setLoading(true)
        setError('')

        const data = await api.getRiderOrderById(orderId)

        if (isMounted) {
          setOrder(data)

          if (data.status === 'delivered') {
            setDelivered(true)
          }
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Unable to load delivery information.')
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    loadOrder()

    return () => {
      isMounted = false
    }
  }, [orderId])

  const handleConfirmDelivery = async () => {
    try {
      setSubmitting(true)
      setError('')

      await api.markRiderOrderDelivered(orderId)

      // Reload the order to verify the backend status.
      const updatedOrder = await api.getRiderOrderById(orderId)

      if (updatedOrder.status !== 'delivered') {
        throw new Error('The delivery update could not be verified. Please check the order status.')
      }

      setOrder(updatedOrder)
      setCompletedAt(new Date().toLocaleString())
      setDelivered(true)
    } catch (err) {
      setError(err.message || 'Failed to confirm delivery. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="screen mark-delivered-screen">
        <StatusBar />
        <p>Loading delivery information...</p>
      </div>
    )
  }

  if (!order) {
    return (
      <div className="screen mark-delivered-screen">
        <StatusBar />
        <p>{error || 'Order information could not be found.'}</p>
        <Link to="/rider/orders" className="btn-back-to-orders">
          Back to Orders
        </Link>
      </div>
    )
  }

  return (
    <div className="screen mark-delivered-screen">
      <StatusBar />

      <Link to="/rider/settings" className="settings-link">
        <div className="settings-icon-bg">
          <Icon name="settings" size={20} color="#0b7aad" />
        </div>
      </Link>

      <div className="success-section">
        <div className="success-circle">
          <Icon
            name={delivered ? 'droplet' : 'package'}
            size={48}
            color="#00a896"
          />
        </div>

        <h2 className="success-title">
          {delivered ? 'Delivered Successfully!' : 'Confirm Delivery'}
        </h2>

        <p className="success-subtitle">
          {delivered
            ? 'Water delivery has been completed and recorded.'
            : 'Review the delivery details before confirming.'}
        </p>
      </div>

      <div className="delivery-summary-card">
        <p className="summary-title">DELIVERY SUMMARY</p>

        <div className="summary-row">
          <span className="summary-label">Order Code</span>
          <span className="summary-value">#{order.id}</span>
        </div>
        <div className="summary-divider" />

        <div className="summary-row">
          <span className="summary-label">Customer</span>
          <span className="summary-value">{order.customer}</span>
        </div>
        <div className="summary-divider" />

        <div className="summary-row">
          <span className="summary-label">Location</span>
          <span className="summary-value">{order.location}</span>
        </div>
        <div className="summary-divider" />

        <div className="summary-row">
          <span className="summary-label">Items Delivered</span>
          <span className="summary-value">{order.items}</span>
        </div>
        <div className="summary-divider" />

        <div className="summary-row">
          <span className="summary-label">Payment Method</span>
          <span className="summary-value">{order.paymentMethod || 'Not specified'}</span>
        </div>
        <div className="summary-divider" />

        <div className="summary-row">
          <span className="summary-label">
            {delivered ? 'Completed At' : 'Order Status'}
          </span>
          <span className="summary-value completed-at-value">
            {delivered ? (completedAt || 'Previously completed') : order.statusLabel}
          </span>
        </div>
      </div>

      {error && (
        <p role="alert" className="error-message">
          {error}
        </p>
      )}

      <div className="bottom-button-wrapper">
        {delivered ? (
          <Link to="/rider/orders" className="btn-back-to-orders">
            Back to Orders
          </Link>
        ) : order.status === 'out_for_delivery' ? (
          <button
            type="button"
            className="btn-back-to-orders"
            onClick={handleConfirmDelivery}
            disabled={submitting}
          >
            {submitting ? 'Confirming Delivery...' : 'Confirm Delivery'}
          </button>
        ) : (
          <button
            type="button"
            className="btn-back-to-orders"
            onClick={() => navigate('/rider/orders')}
          >
            Back to Orders
          </button>
        )}
      </div>
    </div>
  )
}
