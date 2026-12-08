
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
  const normalizedStatus = String(status).toLowerCase()

  const isCancelled =
    normalizedStatus === 'cancelled' ||
    normalizedStatus === 'canceled'

  const isFinished =
    normalizedStatus === 'delivered' ||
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
    preparing: 1,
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
              {/* CONNECTING LINE */}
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

              {/* STEP CIRCLE */}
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
                  border: active && !isFinished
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

              {/* STEP LABEL */}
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

      {/* CURRENT STATUS MESSAGE */}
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

        {normalizedStatus === 'preparing' &&
          'Your water order is currently being prepared.'}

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

        {(normalizedStatus === 'delivered' ||
          normalizedStatus === 'completed') &&
          'Your order has been successfully completed.'}
      </div>
    </div>
  )
}

export default function DeliveryStatus() {
  const navigate = useNavigate()

  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [cancelingId, setCancelingId] = useState(null)
  const [confirmingId, setConfirmingId] = useState(null)

  // ===============================
  // LOAD ORDERS
  // ===============================

  const loadOrders = useCallback(async ({ silent = false } = {}) => {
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
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadOrders()

    // Refresh quietly so the customer sees status changes without reloading.
    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') {
        loadOrders({ silent: true })
      }
    }, 10000)

    return () => clearInterval(interval)
  }, [loadOrders])

  // ===============================
  // CANCEL ORDER
  // ===============================

  const handleCancelOrder = async (orderId) => {
    const confirmed = window.confirm(
      'Are you sure you want to cancel this order?'
    )

    if (!confirmed) return

    try {
      setCancelingId(orderId)
      setError('')

      await api.cancelOrder(orderId)

      alert('Order cancelled successfully!')

      await loadOrders()
    } catch (err) {
      console.error('Failed to cancel order:', err)
      setError(err.message || 'Unable to cancel this order.')
    } finally {
      setCancelingId(null)
    }
  }

  // ===============================
  // CONFIRM PICKUP
  // ===============================

  const handleConfirmPickup = async (orderId) => {
    const confirmed = window.confirm(
      'Have you already picked up and received your water order?'
    )

    if (!confirmed) return

    try {
      setConfirmingId(orderId)
      setError('')

      await api.confirmPickup(orderId)

      alert('Pickup confirmed successfully! Thank you.')

      await loadOrders()
    } catch (err) {
      console.error('Failed to confirm pickup:', err)
      setError(err.message || 'Unable to confirm pickup.')
    } finally {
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
    'ready for pickup',
    'out for delivery',
  ].includes(status)
})

  const getStatusClass = (status) => {
    const normalized = String(status).toLowerCase()

    if (
      normalized === 'completed' ||
      normalized === 'delivered' ||
      normalized === 'picked up'
    ) {
      return 'completed'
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

      {/* HEADER */}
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
          onClick={loadOrders}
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

        {/* NEW ORDER BUTTON */}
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

        {/* LOADING */}
        {loading && (
          <div style={{ textAlign: 'center', padding: '35px 15px' }}>
            <p>Loading your orders...</p>
          </div>
        )}

        {/* ERROR */}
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
              onClick={loadOrders}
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

        <h3>No current orders</h3>

<p style={{ color: '#777', fontSize: '14px' }}>
  You have no active orders. Completed and cancelled orders
  can be viewed in your Order History.
</p>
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

            <h3>No orders yet</h3>

            <p style={{ color: '#777', fontSize: '14px' }}>
              Your orders will appear here after you place an order.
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

        {/* ORDER LIST */}
      {!loading && !error && activeOrders.length > 0 && (
          <>
            <h2 className="section-title">
  Current Orders ({activeOrders.length})
</h2>

           {activeOrders.map((order) => {
              const orderId = getOrderId(order)
              const status = getStatus(order)
              const statusClass = getStatusClass(status)

              const normalizedStatus = String(status).toLowerCase()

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

              const isPickup =
                ['pickup', 'pick up'].includes(
                  String(orderType).toLowerCase()
                )

              const canConfirmPickup =
                isPickup &&
                normalizedStatus === 'ready for pickup'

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
                  {/* ORDER HEADER */}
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
                      {status}
                    </span>
                  </div>

                  {/* ORDER PROGRESS */}
                  <OrderProgress
                    status={status}
                    isDelivery={isDelivery}
                  />

                  {/* ORDER DETAILS */}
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
                      <span style={{ color: '#777' }}>
                        Gallons
                      </span>

                      <strong>{gallons} gallons</strong>
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                      }}
                    >
                      <span style={{ color: '#777' }}>
                        Order type
                      </span>

                      <span>{orderType}</span>
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                      }}
                    >
                      <span style={{ color: '#777' }}>
                        Payment
                      </span>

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
                      <span style={{ color: '#777' }}>
                        Order date
                      </span>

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

                  {/* DELIVERY MAP */}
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

                  {/* TOTAL */}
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

                  {/* CONFIRM PICKUP BUTTON */}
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
                        opacity:
                          confirmingId === orderId
                            ? 0.7
                            : 1,
                      }}
                    >
                      {confirmingId === orderId
                        ? 'Confirming Pickup...'
                        : '✓ Confirm Pickup'}
                    </button>
                  )}

                  {/* CANCEL BUTTON */}
                  {canCancel && (
                    <button
                      onClick={() => handleCancelOrder(orderId)}
                      disabled={cancelingId === orderId}
                      style={{
                        width: '100%',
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
                        opacity:
                          cancelingId === orderId
                            ? 0.6
                            : 1,
                      }}
                    >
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
    </div>
  )
}
