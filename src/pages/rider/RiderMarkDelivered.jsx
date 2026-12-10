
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
  const [reportedAt, setReportedAt] = useState('')

  useEffect(() => {
    let isMounted = true

    async function loadOrder() {
      try {
        setLoading(true)
        setError('')

        const data = await api.getRiderOrderById(orderId)

        if (isMounted) {
          setOrder(data)

          if (
            data.status === 'delivered' ||
            data.status === 'completed'
          ) {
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

      // Verify that the backend recorded the delivery.
      const updatedOrder = await api.getRiderOrderById(orderId)

      if (
        updatedOrder.status !== 'delivered' &&
        updatedOrder.status !== 'completed'
      ) {
        throw new Error(
          'The delivery update could not be verified. Please check the order status.'
        )
      }

      setOrder(updatedOrder)
      setReportedAt(new Date().toLocaleString())
      setDelivered(true)
    } catch (err) {
      setError(
        err.message || 'Failed to report delivery. Please try again.'
      )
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

  const isCompleted = order.status === 'completed'

  return (
    <div className="screen mark-delivered-screen">
      <StatusBar />

      <Link to="/rider/settings" className="settings-link">
        <div className="settings-icon-bg">
          <Icon name="settings" size={20} color="#0b7aad" />
        </div>
      </Link>

      {/* Delivery Result */}
      <div className="success-section">
        <div className="success-circle">
          <Icon
            name={delivered ? 'check-circle' : 'package'}
            size={48}
            color="#00a896"
          />
        </div>

        <h2 className="success-title">
          {isCompleted
            ? 'Order Completed!'
            : delivered
              ? 'Delivery Reported!'
              : 'Confirm Delivery'}
        </h2>

        <p className="success-subtitle">
          {isCompleted
            ? 'The customer has confirmed receipt. This order is now completed.'
            : delivered
              ? 'Your delivery report has been recorded. The order is now waiting for customer confirmation.'
              : 'Review the delivery details before reporting this order as delivered.'}
        </p>
      </div>

      {/* Customer Confirmation Notice */}
      {delivered && !isCompleted && (
        <div
          style={{
            margin: '0 20px 18px',
            padding: '14px',
            borderRadius: '12px',
            background: '#eff6ff',
            color: '#1d4ed8',
            fontSize: '14px',
            lineHeight: 1.5,
            textAlign: 'center',
          }}
        >
          <strong>Waiting for Customer Confirmation</strong>
          <p style={{ margin: '6px 0 0' }}>
            The customer must confirm that the water has been received before
            this order becomes completed.
          </p>
        </div>
      )}

      {/* Delivery Summary */}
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
          <span className="summary-value">
            {order.paymentMethod || 'Not specified'}
          </span>
        </div>

        <div className="summary-divider" />

        <div className="summary-row">
          <span className="summary-label">Order Status</span>
          <span className="summary-value completed-at-value">
            {order.statusLabel}
          </span>
        </div>

        {delivered && (
          <>
            <div className="summary-divider" />

            <div className="summary-row">
              <span className="summary-label">Delivery Reported At</span>
              <span className="summary-value completed-at-value">
                {reportedAt || 'Previously reported'}
              </span>
            </div>
          </>
        )}
      </div>

      {error && (
        <p role="alert" className="error-message">
          {error}
        </p>
      )}

      {/* Bottom Actions */}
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
            {submitting ? 'Reporting Delivery...' : 'Confirm Delivery'}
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
