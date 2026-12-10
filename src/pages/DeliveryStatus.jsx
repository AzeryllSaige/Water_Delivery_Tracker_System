
import './DeliveryStatus.css'
import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import StatusBar from '../components/StatusBar.jsx'
import DeliveryMap from '../components/DeliveryMap.jsx'
import * as api from '../services/api.js'

// ===============================
// ORDER PROGRESS TRACKER
// ===============================

function OrderProgress({ status, isDelivery }) {
  const normalizedStatus = String(status).toLowerCase().trim()

  const isCancelled =
    normalizedStatus === 'cancelled' ||
    normalizedStatus === 'canceled'

  const isFinished =
    normalizedStatus === 'completed' ||
    normalizedStatus === 'picked up'

  const pickupSteps = [
    'Order Received',
    'Preparing',
    'Ready for Pickup',
    'Picked Up',
  ]

  const deliverySteps = [
    'Order Received',
    'Preparing',
    'Out for Delivery',
    'Delivered',
  ]

  const steps = isDelivery ? deliverySteps : pickupSteps

  const statusIndex = {
    pending: 0,
    processing: 1,
    preparing: 1,
    accepted: 1,
    'ready for pickup': 2,
    'out for delivery': 2,
    delivered: steps.length - 1,
    completed: steps.length - 1,
    'picked up': steps.length - 1,
  }

  const currentStep = statusIndex[normalizedStatus] ?? 0

  if (isCancelled) {
    return (
      <div
        style={{
          marginTop: '16px',
          padding: '12px',
          borderRadius: '10px',
          background: '#fff0f0',
          color: '#c62828',
          textAlign: 'center',
          fontWeight: 600,
        }}
      >
        Order Cancelled
      </div>
    )
  }

  return (
    <div
      style={{
        marginTop: '18px',
        padding: '14px 8px',
        background: '#f8fbfd',
        borderRadius: '12px',
      }}
    >
      <h4
        style={{
          margin: '0 0 16px',
          fontSize: '14px',
          color: '#0b6e99',
        }}
      >
        Order Progress
      </h4>

      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          width: '100%',
        }}
      >
        {steps.map((step, index) => {
          const completed = index < currentStep
          const active = index === currentStep
          const reached = index <= currentStep

          return (
            <div
              key={step}
              style={{
                flex: 1,
                position: 'relative',
                textAlign: 'center',
                minWidth: 0,
              }}
            >
              {index !== steps.length - 1 && (
                <div
                  style={{
                    position: 'absolute',
                    top: '13px',
                    left: '50%',
                    width: '100%',
                    height: '3px',
                    background: completed ? '#0b6e99' : '#dce5ea',
                    zIndex: 0,
                  }}
                />
              )}

              <div
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  background: reached ? '#0b6e99' : '#dce5ea',
                  color: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 8px',
                  position: 'relative',
                  zIndex: 1,
                  border:
                    active && !isFinished
                      ? '3px solid #b9e4f5'
                      : 'none',
                  boxSizing: 'border-box',
                }}
              >
                {completed || (isFinished && reached) ? (
                  <Icon name="check" size={14} color="#FFFFFF" />
                ) : (
                  <span style={{ fontSize: '11px', fontWeight: 700 }}>
                    {index + 1}
                  </span>
                )}
              </div>

              <span
                style={{
                  display: 'block',
                  fontSize: '10px',
                  lineHeight: 1.3,
                  color: reached ? '#0b6e99' : '#8a969d',
                  fontWeight: active ? 700 : 500,
                  padding: '0 2px',
                  overflowWrap: 'anywhere',
                }}
              >
                {step}
              </span>
            </div>
          )
        })}
      </div>

      <div
        style={{
          marginTop: '14px',
          textAlign: 'center',
          fontSize: '12px',
          color: '#52636d',
        }}
      >
        {normalizedStatus === 'pending' &&
          'Your order has been received and is waiting to be prepared.'}

        {(normalizedStatus === 'preparing' ||
          normalizedStatus === 'processing') &&
          'Your water order is currently being prepared.'}

        {normalizedStatus === 'accepted' &&
          'Your rider has accepted the delivery assignment.'}

        {normalizedStatus === 'ready for pickup' &&
          !isDelivery &&
          'Your order is ready! You can now pick it up.'}

        {normalizedStatus === 'ready for pickup' &&
          isDelivery &&
          'Your order is ready and waiting for delivery.'}

        {normalizedStatus === 'out for delivery' &&
          'Your rider is on the way to deliver your order.'}

        {normalizedStatus === 'picked up' &&
          'You have confirmed that you received your order. Thank you!'}

        {normalizedStatus === 'delivered' &&
          isDelivery &&
          'Your rider reported this order as delivered. Please confirm that you received it.'}

        {normalizedStatus === 'delivered' &&
          !isDelivery &&
          'Your order has been marked as delivered.'}

        {normalizedStatus === 'completed' &&
          'You confirmed receipt of your order. Your order is now completed.'}
      </div>
    </div>
  )
}

// ===============================
// MAIN COMPONENT
// ===============================

export default function DeliveryStatus() {
  const navigate = useNavigate()

  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [cancelingId, setCancelingId] = useState(null)
  const [confirmingId, setConfirmingId] = useState(null)
  const [dialog, setDialog] = useState(null)

  // ===============================
  // LOAD ORDERS
  // ===============================

  const loadOrders = useCallback(async (silent = false) => {
    try {
      if (!silent) setLoading(true)
      setError('')

      const response = await api.getMyOrders()

      const orderList = Array.isArray(response)
        ? response
        : response?.orders ||
          response?.data ||
          response?.$values ||
          []

      setOrders(Array.isArray(orderList) ? orderList : [])
    } catch (err) {
      console.error('Failed to load orders:', err)
      setError(err.message || 'Failed to load your orders.')
    } finally {
      if (!silent) setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadOrders()

    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') {
        loadOrders(true)
      }
    }, 10000)

    return () => clearInterval(interval)
  }, [loadOrders])

  // ===============================
  // SHOW CONFIRMATION DIALOGS
  // ===============================

  const handleCancelOrder = (orderId) => {
    setDialog({
      action: 'cancel',
      orderId,
      title: 'Cancel Order?',
      message: 'Are you sure you want to cancel this order?',
      confirmLabel: 'Yes, Cancel Order',
    })
  }

  const handleConfirmPickup = (orderId) => {
    setDialog({
      action: 'pickup',
      orderId,
      title: 'Confirm Pickup?',
      message: 'Have you already picked up and received your water order?',
      confirmLabel: 'Yes, Confirm Pickup',
    })
  }

  const handleConfirmDelivery = (orderId) => {
    setDialog({
      action: 'delivery',
      orderId,
      title: 'Confirm Receipt?',
      message:
        'Have you received your water delivery? Confirming will mark this order as completed.',
      confirmLabel: 'Yes, I Received My Order',
    })
  }

  // ===============================
  // PROCESS CONFIRMATION
  // ===============================

  const handleDialogConfirm = async () => {
    if (!dialog?.action || !dialog.orderId) return

    const { action, orderId } = dialog

    try {
      if (action === 'pickup' || action === 'delivery') {
        setConfirmingId(orderId)
      } else {
        setCancelingId(orderId)
      }

      setError('')
      setDialog(null)

      if (action === 'pickup') {
        await api.confirmPickup(orderId)

        setDialog({
          type: 'success',
          title: 'Pickup Confirmed!',
          message: 'Your pickup has been confirmed successfully. Thank you!',
        })
      } else if (action === 'delivery') {
        await api.confirmDelivery(orderId)

        setDialog({
          type: 'success',
          title: 'Receipt Confirmed!',
          message:
            'Thank you! You have confirmed receipt of your delivery. Your order is now completed.',
        })
      } else {
        await api.cancelOrder(orderId)

        setDialog({
          type: 'success',
          title: 'Order Cancelled',
          message: 'Your order has been cancelled successfully.',
        })
      }

      await loadOrders()
    } catch (err) {
      console.error('Order action failed:', err)

      setDialog({
        type: 'error',
        title: 'Action Failed',
        message: err.message || 'Something went wrong. Please try again.',
      })
    } finally {
      setCancelingId(null)
      setConfirmingId(null)
    }
  }

  // ===============================
  // HELPERS
  // ===============================

  const getOrderId = (order) =>
    order.orderId ?? order.id ?? order.OrderId

  const getStatus = (order) =>
    order.status ?? order.Status ?? 'Pending'

  const activeOrders = orders.filter((order) => {
    const status = String(getStatus(order)).toLowerCase().trim()

    return [
      'pending',
      'processing',
      'preparing',
      'accepted',
      'ready for pickup',
      'out for delivery',
      'delivered',
    ].includes(status)
  })

  const getStatusClass = (status) => {
    const normalized = String(status).toLowerCase().trim()

    if (
      normalized === 'completed' ||
      normalized === 'picked up'
    ) {
      return 'completed'
    }

    if (normalized === 'delivered') {
      return 'processing'
    }

    if (
      normalized === 'cancelled' ||
      normalized === 'canceled'
    ) {
      return 'cancelled'
    }

    if (
      normalized === 'processing' ||
      normalized === 'preparing' ||
      normalized === 'accepted' ||
      normalized === 'ready for pickup' ||
      normalized === 'out for delivery'
    ) {
      return 'processing'
    }

    return 'pending'
  }

  const formatDate = (date) => {
    if (!date) return 'Date unavailable'

    const parsedDate = new Date(date)

    if (Number.isNaN(parsedDate.getTime())) {
      return 'Date unavailable'
    }

    return parsedDate.toLocaleString('en-PH', {
      dateStyle: 'medium',
      timeStyle: 'short',
    })
  }

  const formatAmount = (amount) =>
    Number(amount || 0).toLocaleString('en-PH', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })

  // ===============================
  // SCREEN
  // ===============================

  return (
    <div className="screen with-nav">
      <StatusBar />

      <div className="ds-header">
        <div className="ds-header-left">
          <button
            className="back-btn"
            onClick={() => navigate('/home')}
            aria-label="Back"
          >
            <Icon name="arrow-left" size={18} color="#0b6e99" />
          </button>

          <span className="ds-title">My Orders</span>
        </div>

        <button
          onClick={() => loadOrders()}
          style={{
            background: 'none',
            border: 'none',
            color: '#0b6e99',
            cursor: 'pointer',
            fontWeight: 600,
          }}
        >
          Refresh
        </button>
      </div>

      <div className="ds-body">
        <button
          onClick={() => navigate('/orders/new')}
          style={{
            width: '100%',
            padding: '14px',
            background: '#0b6e99',
            color: '#fff',
            border: 'none',
            borderRadius: '12px',
            fontWeight: 600,
            marginBottom: '20px',
            cursor: 'pointer',
          }}
        >
          + Place New Order
        </button>

        {loading && (
          <div style={{ textAlign: 'center', padding: '35px 15px' }}>
            <p>Loading your orders...</p>
          </div>
        )}

        {!loading && error && (
          <div
            style={{
              background: '#fff0f0',
              color: '#c62828',
              padding: '15px',
              borderRadius: '12px',
              marginBottom: '15px',
            }}
          >
            <p>{error}</p>

            <button
              onClick={() => loadOrders()}
              style={{
                marginTop: '8px',
                padding: '8px 14px',
                border: 'none',
                borderRadius: '8px',
                background: '#c62828',
                color: '#fff',
                cursor: 'pointer',
              }}
            >
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && activeOrders.length === 0 && (
          <div
            style={{
              textAlign: 'center',
              padding: '40px 20px',
              background: '#fff',
              borderRadius: '16px',
            }}
          >
            <div style={{ fontSize: '45px', marginBottom: '12px' }}>
              💧
            </div>

            <h3>No current orders</h3>

            <p style={{ color: '#777', fontSize: '14px' }}>
              You have no active orders. Completed and cancelled orders
              can be viewed in your Order History.
            </p>

            <button
              onClick={() => navigate('/orders/new')}
              style={{
                marginTop: '15px',
                padding: '12px 20px',
                background: '#0b6e99',
                color: '#fff',
                border: 'none',
                borderRadius: '10px',
                cursor: 'pointer',
              }}
            >
              Order Water Now
            </button>
          </div>
        )}

        {!loading && !error && activeOrders.length > 0 && (
          <>
            <h2 className="section-title">
              Current Orders ({activeOrders.length})
            </h2>

            {activeOrders.map((order) => {
              const orderId = getOrderId(order)
              const status = getStatus(order)
              const statusClass = getStatusClass(status)
              const normalizedStatus = String(status).toLowerCase().trim()

              const gallons =
                order.gallons ??
                order.quantity ??
                order.Gallons ??
                0

              const orderType =
                order.orderType ??
                order.OrderType ??
                'Pickup'

              const paymentMethod =
                order.paymentMethod ??
                order.PaymentMethod ??
                'Cash'

              const totalAmount =
                order.totalAmount ??
                order.TotalAmount ??
                0

              const address =
                order.address ??
                order.Address ??
                ''

              const orderDate =
                order.orderDate ??
                order.createdAt ??
                order.OrderDate

              const canCancel =
                normalizedStatus === 'pending'

              const isDelivery =
                String(orderType).toLowerCase() === 'delivery'

              const riderId = order.riderId ?? order.RiderId

              const canMessageRider =
                isDelivery &&
                riderId !== null &&
                riderId !== undefined &&
                String(riderId).trim() !== ''

              const isPickup =
                ['pickup', 'pick up'].includes(
                  String(orderType).toLowerCase()
                )

              const canConfirmPickup =
                isPickup &&
                normalizedStatus === 'ready for pickup'

              const canConfirmDelivery =
                isDelivery &&
                normalizedStatus === 'delivered'

              return (
                <div
                  key={orderId}
                  style={{
                    background: '#fff',
                    borderRadius: '16px',
                    padding: '16px',
                    marginBottom: '15px',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
                    border: '1px solid #edf0f2',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      gap: '10px',
                      marginBottom: '12px',
                    }}
                  >
                    <div>
                      <div
                        style={{
                          fontSize: '12px',
                          color: '#777',
                          marginBottom: '4px',
                        }}
                      >
                        Order Number
                      </div>

                      <strong>#AQ-{orderId}</strong>
                    </div>

                    <span
                      className={`ds-badge ${statusClass}`}
                      style={{
                        whiteSpace: 'nowrap',
                        textTransform: 'capitalize',
                      }}
                    >
                      {normalizedStatus === 'delivered'
                        ? 'Awaiting Confirmation'
                        : status}
                    </span>
                  </div>

                  <OrderProgress
                    status={status}
                    isDelivery={isDelivery}
                  />

                  <div
                    style={{
                      display: 'grid',
                      gap: '9px',
                      fontSize: '14px',
                      marginTop: '16px',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                      }}
                    >
                      <span style={{ color: '#777' }}>Gallons</span>
                      <strong>{gallons} gallons</strong>
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                      }}
                    >
                      <span style={{ color: '#777' }}>Order type</span>
                      <span>{orderType}</span>
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                      }}
                    >
                      <span style={{ color: '#777' }}>Payment</span>
                      <span>
                        {paymentMethod === 'Cash'
                          ? 'Cash on Delivery'
                          : paymentMethod}
                      </span>
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                      }}
                    >
                      <span style={{ color: '#777' }}>Order date</span>
                      <span style={{ textAlign: 'right' }}>
                        {formatDate(orderDate)}
                      </span>
                    </div>

                    {isDelivery && address && (
                      <div>
                        <div
                          style={{
                            color: '#777',
                            marginBottom: '4px',
                          }}
                        >
                          Delivery address
                        </div>

                        <div>{address}</div>
                      </div>
                    )}
                  </div>

                  {isDelivery && address && (
                    <div style={{ marginTop: '16px' }}>
                      <h4
                        style={{
                          marginBottom: '10px',
                          color: '#0b6e99',
                        }}
                      >
                        📍 Delivery Location
                      </h4>

                      <DeliveryMap
                        address={address}
                        latitude={order.latitude ?? order.Latitude}
                        longitude={order.longitude ?? order.Longitude}
                      />
                    </div>
                  )}

                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      borderTop: '1px solid #eee',
                      marginTop: '14px',
                      paddingTop: '14px',
                    }}
                  >
                    <span style={{ fontWeight: 600 }}>
                      Total amount
                    </span>

                    <strong
                      style={{
                        fontSize: '18px',
                        color: '#0b6e99',
                      }}
                    >
                      ₱{formatAmount(totalAmount)}
                    </strong>
                  </div>

                  {canMessageRider && (
                    <button
                      onClick={() => navigate(`/orders/${orderId}/chat`)}
                      style={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '8px',
                        padding: '13px',
                        marginTop: '14px',
                        background: '#0b6e99',
                        border: 'none',
                        color: '#fff',
                        borderRadius: '10px',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      <Icon name="message-circle" size={18} />
                      Message Rider
                    </button>
                  )}

                  {canConfirmDelivery && (
                    <button
                      onClick={() => handleConfirmDelivery(orderId)}
                      disabled={confirmingId === orderId}
                      style={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '8px',
                        padding: '14px',
                        marginTop: '14px',
                        background: '#198754',
                        border: 'none',
                        color: '#fff',
                        borderRadius: '10px',
                        fontWeight: 700,
                        cursor:
                          confirmingId === orderId
                            ? 'not-allowed'
                            : 'pointer',
                        opacity: confirmingId === orderId ? 0.7 : 1,
                      }}
                    >
                      <Icon name="check-circle" size={18} color="#fff" />
                      {confirmingId === orderId
                        ? 'Confirming Receipt...'
                        : '✓ Confirm Received'}
                    </button>
                  )}

                  {canConfirmPickup && (
                    <button
                      onClick={() => handleConfirmPickup(orderId)}
                      disabled={confirmingId === orderId}
                      style={{
                        width: '100%',
                        padding: '13px',
                        marginTop: '14px',
                        background: '#198754',
                        border: 'none',
                        color: '#fff',
                        borderRadius: '10px',
                        fontWeight: 700,
                        cursor:
                          confirmingId === orderId
                            ? 'not-allowed'
                            : 'pointer',
                        opacity: confirmingId === orderId ? 0.7 : 1,
                      }}
                    >
                      {confirmingId === orderId
                        ? 'Confirming Pickup...'
                        : '✓ Confirm Pickup'}
                    </button>
                  )}

                  {canCancel && (
                    <button
                      onClick={() => handleCancelOrder(orderId)}
                      disabled={cancelingId === orderId}
                      style={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '8px',
                        padding: '11px',
                        marginTop: '14px',
                        background: '#fff',
                        border: '1px solid #dc3545',
                        color: '#dc3545',
                        borderRadius: '10px',
                        fontWeight: 600,
                        cursor:
                          cancelingId === orderId
                            ? 'not-allowed'
                            : 'pointer',
                        opacity: cancelingId === orderId ? 0.6 : 1,
                      }}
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

                      {cancelingId === orderId
                        ? 'Cancelling...'
                        : 'Cancel Order'}
                    </button>
                  )}
                </div>
              )
            })}
          </>
        )}
      </div>

      {/* AQUATRACK CONFIRMATION MODAL */}
      {dialog && (
        <div
          className="ds-dialog-overlay"
          onClick={() => {
            if (!dialog.action) setDialog(null)
          }}
        >
          <div
            className="ds-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ds-dialog-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className={`ds-dialog-icon ${dialog.type || dialog.action}`}>
              <Icon
                name={
                  dialog.type === 'error'
                    ? 'alert-circle'
                    : dialog.action === 'cancel'
                      ? 'alert-circle'
                      : 'check-circle'
                }
                size={30}
              />
            </div>

            <h2 id="ds-dialog-title">{dialog.title}</h2>

            <p>{dialog.message}</p>

            <div className="ds-dialog-actions">
              {dialog.action ? (
                <>
                  <button
                    className="ds-dialog-secondary"
                    onClick={() => setDialog(null)}
                  >
                    No, Go Back
                  </button>

                  <button
                    className={`ds-dialog-primary ${
                      dialog.action === 'cancel' ? 'danger' : ''
                    }`}
                    onClick={handleDialogConfirm}
                  >
                    {dialog.confirmLabel}
                  </button>
                </>
              ) : (
                <button
                  className="ds-dialog-primary"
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
