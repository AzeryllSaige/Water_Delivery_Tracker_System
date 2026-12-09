
import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import * as api from '../services/api.js'
import './OrderDetails.css'

function formatMoney(amount) {
  return `₱${Number(amount || 0).toLocaleString('en-PH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

function formatDate(date) {
  if (!date) return 'Date unavailable'

  const parsedDate = new Date(date)

  if (Number.isNaN(parsedDate.getTime())) {
    return 'Date unavailable'
  }

  return parsedDate.toLocaleString('en-PH', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

function getStatusClass(status) {
  return String(status || '')
    .toLowerCase()
    .replace(/\s+/g, '-')
}

export default function OrderDetails() {
  const { orderId } = useParams()
  const navigate = useNavigate()

  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionLoading, setActionLoading] = useState(false)
  const [dialog, setDialog] = useState(null)

  function goBackToOrderHistory() {
    navigate('/order-history')
  }

  const loadOrder = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.getOrderById(orderId)
      const orderData = response?.data || response

      setOrder(orderData)
    } catch (err) {
      setError(err.message || 'Unable to load order details.')
    } finally {
      setLoading(false)
    }
  }, [orderId])

  useEffect(() => {
    loadOrder()
  }, [loadOrder])

  function openConfirmation(action) {
    if (actionLoading) return

    if (action === 'pickup') {
      setDialog({
        type: 'confirm',
        action: 'pickup',
        title: 'Confirm Pickup',
        message: 'Have you already picked up and received your water order?',
        confirmLabel: 'Yes, Confirm Pickup',
      })
    } else {
      setDialog({
        type: 'confirm',
        action: 'cancel',
        title: 'Cancel Order',
        message: 'Are you sure you want to cancel this order?',
        confirmLabel: 'Yes, Cancel Order',
      })
    }
  }

  async function handleDialogConfirm() {
    if (!dialog || dialog.type !== 'confirm' || actionLoading) return

    const action = dialog.action

    try {
      setActionLoading(true)

      if (action === 'pickup') {
        await api.confirmPickup(orderId)
      } else {
        await api.cancelOrder(orderId)
      }

      setDialog(null)
      await loadOrder()
    } catch (err) {
      setDialog({
        type: 'error',
        title: 'Action Failed',
        message:
          err.message ||
          (action === 'pickup'
            ? 'Unable to confirm pickup. Please try again.'
            : 'Unable to cancel order. Please try again.'),
      })
    } finally {
      setActionLoading(false)
    }
  }

  // LOADING
  if (loading) {
    return (
      <div className="screen order-details-page">
        <div className="order-details-loading">
          <div className="order-details-spinner"></div>
          <p>Loading order details...</p>
        </div>
      </div>
    )
  }

  // ERROR
  if (error || !order) {
    return (
      <div className="screen order-details-page">
        <button
          className="order-details-back"
          onClick={goBackToOrderHistory}
        >
          <Icon name="arrow-left" />
          Back to Order History
        </button>

        <div className="order-details-error">
          <Icon name="alert-circle" />
          <h2>Unable to Load Order</h2>
          <p>{error || 'Order not found.'}</p>

          <button onClick={loadOrder}>
            Try Again
          </button>
        </div>
      </div>
    )
  }

  // ORDER DATA
  const id = order.orderId ?? order.OrderId ?? order.id
  const status = order.status ?? order.Status ?? 'Pending'
  const gallons = order.gallons ?? order.Gallons ?? 0
  const orderType = order.orderType ?? order.OrderType ?? ''
  const address = order.address ?? order.Address ?? ''
  const paymentMethod = order.paymentMethod ?? order.PaymentMethod ?? ''
  const totalAmount = order.totalAmount ?? order.TotalAmount ?? 0
  const orderDate = order.orderDate ?? order.OrderDate ?? order.createdAt

  const isDelivery = orderType.toLowerCase() === 'delivery'
  const isPickup = orderType.toLowerCase() === 'pickup'

  const deliveryFee = isDelivery ? 30 : 0
  const subtotal = Number(gallons) * 25

  const canCancel = status === 'Pending'

  const canConfirmPickup =
    isPickup && status === 'Ready for Pickup'

  return (
    <div className="screen order-details-page">

      {/* BACK BUTTON */}
      <button
        className="order-details-back"
        onClick={goBackToOrderHistory}
      >
        <Icon name="arrow-left" />
        Back to Order History
      </button>

      {/* HEADER */}
      <div className="order-details-header">
        <div>
          <h1>Order Details</h1>
          <p>Order #{id}</p>
        </div>

        <span
          className={`order-details-status ${getStatusClass(status)}`}
        >
          {status}
        </span>
      </div>

      {/* ORDER INFORMATION */}
      <div className="order-details-card">
        <div className="order-details-section-title">
          <Icon name="clipboard-list" />
          <h2>Order Information</h2>
        </div>

        <div className="order-details-row">
          <span>Order Number</span>
          <strong>#{id}</strong>
        </div>

        <div className="order-details-row">
          <span>Order Date</span>
          <strong>{formatDate(orderDate)}</strong>
        </div>

        <div className="order-details-row">
          <span>Order Type</span>
          <strong>{orderType}</strong>
        </div>

        <div className="order-details-row">
          <span>Order Status</span>
          <strong>{status}</strong>
        </div>
      </div>

      {/* WATER ORDER */}
      <div className="order-details-card">
        <div className="order-details-section-title">
          <Icon name="droplet" />
          <h2>Water Order</h2>
        </div>

        <div className="order-details-product">
          <div className="order-details-water-icon">
            <Icon name="droplet" />
          </div>

          <div className="order-details-product-info">
            <strong>Galloon of Drinking Water</strong>
            <span>{gallons} gallons × ₱25.00</span>
          </div>

          <strong>{formatMoney(subtotal)}</strong>
        </div>
      </div>

      {/* DELIVERY INFORMATION */}
      {isDelivery && (
        <div className="order-details-card">
          <div className="order-details-section-title">
            <Icon name="map-pin" />
            <h2>Delivery Information</h2>
          </div>

          <div className="order-details-address">
            <span>Delivery Address</span>
            <strong>
              {address || 'No delivery address provided.'}
            </strong>
          </div>
        </div>
      )}

      {/* PICKUP INFORMATION */}
      {isPickup && (
        <div className="order-details-card">
          <div className="order-details-section-title">
            <Icon name="store" />
            <h2>Pickup Information</h2>
          </div>

          <p className="order-details-pickup-text">
            Your order will be picked up at the store.
            Please wait until your order is marked
            <strong> Ready for Pickup </strong>
            before visiting.
          </p>
        </div>
      )}

      {/* PAYMENT */}
      <div className="order-details-card">
        <div className="order-details-section-title">
          <Icon name="wallet" />
          <h2>Payment Summary</h2>
        </div>

        <div className="order-details-row">
          <span>Water Subtotal</span>
          <strong>{formatMoney(subtotal)}</strong>
        </div>

        {isDelivery && (
          <div className="order-details-row">
            <span>Delivery Fee</span>
            <strong>{formatMoney(deliveryFee)}</strong>
          </div>
        )}

        <div className="order-details-row">
          <span>Payment Method</span>
          <strong>{paymentMethod}</strong>
        </div>

        <div className="order-details-total">
          <span>Total Amount</span>
          <strong>{formatMoney(totalAmount)}</strong>
        </div>
      </div>

      {/* ACTIONS */}
      {(canCancel || canConfirmPickup) && (
        <div className="order-details-actions">

          {canCancel && (
            <button
              className="order-details-cancel-button"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
              }}
              onClick={() => openConfirmation('cancel')}
              disabled={actionLoading}
            >
              <svg
                aria-hidden="true"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
              Cancel Order
            </button>
          )}

          {canConfirmPickup && (
            <button
              className="order-details-confirm-button"
              onClick={() => openConfirmation('pickup')}
              disabled={actionLoading}
            >
              Confirm Pickup
            </button>
          )}

        </div>
      )}

      {/* COMPLETED / CANCELLED MESSAGE */}
      {['Delivered', 'Picked Up', 'Cancelled'].includes(status) && (
        <div className="order-details-completed">
          <Icon name="check-circle" />
          <p>
            {status === 'Cancelled'
              ? 'This order has been cancelled.'
              : 'This order has been completed.'}
          </p>
        </div>
      )}

      {/* CUSTOM CONFIRMATION MODAL */}
      {dialog && (
        <div
          className="order-dialog-overlay"
          onClick={(event) => {
            if (
              event.target === event.currentTarget &&
              !actionLoading
            ) {
              setDialog(null)
            }
          }}
        >
          <div
            className="order-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="order-dialog-title"
            aria-describedby="order-dialog-message"
          >
            <div
              className={`order-dialog-icon ${
                dialog.type === 'error' ? 'error' : ''
              }`}
            >
              <Icon
                name={
                  dialog.type === 'error'
                    ? 'alert-circle'
                    : dialog.action === 'cancel'
                      ? 'alert-triangle'
                      : 'check-circle'
                }
              />
            </div>

            <h2 id="order-dialog-title">
              {dialog.title}
            </h2>

            <p id="order-dialog-message">
              {dialog.message}
            </p>

            <div className="order-dialog-actions">
              {dialog.type === 'confirm' ? (
                <>
                  <button
                    type="button"
                    className="order-dialog-secondary"
                    onClick={() => setDialog(null)}
                    disabled={actionLoading}
                  >
                    No, Go Back
                  </button>

                  <button
                    type="button"
                    className={`order-dialog-primary ${
                      dialog.action === 'cancel'
                        ? 'danger'
                        : ''
                    }`}
                    onClick={handleDialogConfirm}
                    disabled={actionLoading}
                  >
                    {actionLoading
                      ? 'Processing...'
                      : dialog.confirmLabel}
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  className="order-dialog-primary"
                  onClick={() => setDialog(null)}
                >
                  Okay
                </button>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  )
}
