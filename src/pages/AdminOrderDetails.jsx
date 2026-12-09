import './AdminOrderDetails.css'
import { useEffect, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import AdminOrderStatusBadge from '../components/AdminOrderStatusBadge.jsx'
import {
  formatAdminAmount,
  useAdminOrders,
} from '../context/AdminOrdersContext.jsx'
import { getAdminRiders } from '../services/api.js'
import DeliveryMap from '../components/DeliveryMap.jsx'
import MapDirections from '../components/MapDirections.jsx'

function formatDate(date) {
  if (!date) return 'Date unavailable'

  const parsedDate = new Date(date)

  if (Number.isNaN(parsedDate.getTime())) {
    return String(date)
  }

  return parsedDate.toLocaleString('en-PH', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

function isPickupOrder(orderType) {
  const normalizedType = String(orderType || '')
    .toLowerCase()
    .replace(/[^a-z]/g, '')
    .trim()

  return normalizedType === 'pickup' || normalizedType === 'storepickup'
}

// ===============================
// ORDER TIMELINE
// ===============================

function OrderTimeline({ status, dateLabel, isPickup }) {
  const steps = isPickup
    ? [
        { title: 'Order Received' },
        { title: 'Preparing' },
        { title: 'Ready for Pickup' },
        { title: 'Picked Up' },
      ]
    : [
        { title: 'Order Received' },
        { title: 'Preparing' },
        { title: 'Out for Delivery' },
        { title: 'Delivered' },
      ]

  const statusIndex = {
    Pending: 0,
    Preparing: 1,
    'Ready for Pickup': 2,
    'Out for Delivery': 2,
    'Picked Up': 3,
    Delivered: 3,
  }

  const currentIndex = statusIndex[status] ?? -1

  if (status === 'Cancelled') {
    return (
      <section className="admin-detail-card admin-progress-card">
        <h2>Order Progress</h2>

        <div className="admin-timeline">
          <div className="admin-timeline-row done">
            <div className="admin-timeline-track">
              <span className="admin-timeline-node">
                <Icon name="check" size={12} color="#FFFFFF" strokeWidth={3} />
              </span>
            </div>

            <div className="admin-timeline-copy">
              <strong>Order Received</strong>
              <span>{dateLabel}</span>
            </div>
          </div>

          <div className="admin-timeline-row cancelled">
            <div className="admin-timeline-track">
              <span className="admin-timeline-node">
                <span className="admin-cancelled-x">×</span>
              </span>
            </div>

            <div className="admin-timeline-copy">
              <strong>Cancelled</strong>
              <span>This order has been cancelled.</span>
            </div>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="admin-detail-card admin-progress-card">
      <h2>Order Progress</h2>

      <div className="admin-timeline">
        {steps.map((step, index) => {
          const isDone = index < currentIndex
          const isCurrent = index === currentIndex

          const state = isDone
            ? 'done'
            : isCurrent
              ? 'current'
              : 'pending'

          let description

          if (isDone) {
            description = 'Completed'
          } else if (isCurrent) {
            description =
              index === 0
                ? dateLabel
                : status === 'Picked Up'
                  ? 'Pickup confirmed by customer'
                  : status === 'Delivered'
                    ? 'Order successfully delivered'
                    : 'Current Step'
          } else {
            description = 'Pending'
          }

          return (
            <div className={`admin-timeline-row ${state}`} key={step.title}>
              <div className="admin-timeline-track">
                <span className="admin-timeline-node">
                  {isDone && (
                    <Icon
                      name="check"
                      size={12}
                      color="#FFFFFF"
                      strokeWidth={3}
                    />
                  )}
                </span>

                {index < steps.length - 1 && (
                  <span className={`admin-timeline-line${isDone ? ' done' : ''}`} />
                )}
              </div>

              <div className="admin-timeline-copy">
                <strong>{step.title}</strong>
                <span>{description}</span>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}

// ===============================
// UPDATE STATUS SHEET
// ===============================

function UpdateStatusSheet({ order, onClose, onUpdate, blockedReasons = {} }) {
  const isPickup = isPickupOrder(order.orderType)

  const statusOptions = isPickup
    ? [
        {
          status: 'Preparing',
          description: 'Order is being prepared.',
          icon: 'clock',
        },
        {
          status: 'Ready for Pickup',
          description: 'Order is ready for customer pickup.',
          icon: 'check',
        },
        {
          status: 'Picked Up',
          description: 'Customer has collected the order at the store.',
          icon: 'package',
        },
        {
          status: 'Cancelled',
          description: 'Cancel this order. The customer will be notified.',
          icon: 'info',
        },
      ]
    : [
        {
          status: 'Preparing',
          description: 'Order is being prepared.',
          icon: 'clock',
        },
        {
          status: 'Out for Delivery',
          description: 'Rider is on the way to deliver the order.',
          icon: 'bike',
        },
        {
          status: 'Delivered',
          description: 'Order has been successfully delivered.',
          icon: 'check',
        },
        {
          status: 'Cancelled',
          description: 'Cancel this order. The customer and rider will be notified.',
          icon: 'info',
        },
      ]

  const currentStatus = statusOptions.some(
    (option) => option.status === order.status
  )
    ? order.status
    : 'Preparing'

  const [selectedStatus, setSelectedStatus] = useState(currentStatus)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async () => {
    try {
      setSaving(true)
      setError('')

      await onUpdate(selectedStatus)
      onClose()
    } catch (err) {
      setError(err.message || 'Failed to update order status.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div
      className="admin-status-overlay"
      onClick={saving ? undefined : onClose}
    >
      <section
        className="admin-status-sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-status-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="admin-sheet-handle" />

        <header className="admin-sheet-header">
          <span className="admin-sheet-icon">
            <Icon
              name={isPickup ? 'package' : 'truck'}
              size={19}
              color="#0B6E99"
            />
          </span>

          <div>
            <h2 id="admin-status-title">Update Order Status</h2>
            <p>Change the status of #{order.id}</p>
          </div>
        </header>

        <div className="admin-status-options">
          {statusOptions.map((option) => (
            <button
              type="button"
              className={`admin-status-option${selectedStatus === option.status ? ' selected' : ''}`}
              key={option.status}
              onClick={() => setSelectedStatus(option.status)}
              aria-pressed={selectedStatus === option.status}
              disabled={saving || Boolean(blockedReasons[option.status])}
              title={blockedReasons[option.status] || undefined}
            >
              <span className="admin-status-option-icon">
                <Icon name={option.icon} size={16} />
              </span>

              <span className="admin-status-option-copy">
                <strong>{option.status}</strong>
                <span>
                  {blockedReasons[option.status] || option.description}
                </span>
              </span>

              <span className={`admin-radio${selectedStatus === option.status ? ' checked' : ''}`} />
            </button>
          ))}
        </div>

        {error && (
          <div className="admin-status-error" role="alert">
            {error}
          </div>
        )}

        <button
          className="admin-update-submit"
          onClick={handleSubmit}
          disabled={saving || Boolean(blockedReasons[selectedStatus])}
        >
          {saving ? 'Saving...' : 'Update Status'}
        </button>
      </section>
    </div>
  )
}

// ===============================
// ADMIN ORDER DETAILS
// ===============================

export default function AdminOrderDetails() {
  const navigate = useNavigate()
  const location = useLocation()
  const { orderId } = useParams()

  const {
    orders,
    updateOrderStatus,
    updatePaymentStatus,
    assignRider,
  } = useAdminOrders()

  const returnTo = location.state?.returnTo || '/admin'

  const order = orders.find(
    (entry) => String(entry.id) === String(orderId)
  )

  const [isStatusSheetOpen, setStatusSheetOpen] = useState(false)
  const [paymentSaving, setPaymentSaving] = useState(false)
  const [paymentError, setPaymentError] = useState('')

  // RIDER ASSIGNMENT STATES
  const [riders, setRiders] = useState([])
  const [selectedRiderId, setSelectedRiderId] = useState('')
  const [riderLoading, setRiderLoading] = useState(false)
  const [riderSaving, setRiderSaving] = useState(false)
  const [riderError, setRiderError] = useState('')
  const [riderSuccess, setRiderSuccess] = useState('')

  // LOAD ACTIVE RIDERS
  useEffect(() => {
    let active = true

    const loadRiders = async () => {
      try {
        setRiderLoading(true)
        setRiderError('')

        const response = await getAdminRiders()

        if (!active) return

        const activeRiders = (Array.isArray(response) ? response : [])
          .filter((rider) => rider.isActive ?? rider.IsActive)

        setRiders(activeRiders)
      } catch (error) {
        if (active) {
          setRiderError(error.message || 'Failed to load riders.')
        }
      } finally {
        if (active) {
          setRiderLoading(false)
        }
      }
    }

    loadRiders()

    return () => {
      active = false
    }
  }, [orderId])

  // KEEP SELECTED RIDER IN SYNC WITH ORDER
  useEffect(() => {
    if (order?.riderId) {
      setSelectedRiderId(String(order.riderId))
    } else {
      setSelectedRiderId('')
    }
  }, [order?.riderId, orderId])

  if (!order) {
    return (
      <div className="screen with-nav admin-screen">
        <div className="admin-missing-order">
          <h1>Order not found</h1>

          <p>This order could not be found in the loaded orders.</p>

          <button
            className="admin-outline-btn"
            onClick={() => navigate(returnTo)}
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    )
  }

  const handleUpdateStatus = async (status) => {
    await updateOrderStatus(order.id, status)
  }

  const handlePaymentVerification = async (paymentStatus) => {
    try {
      setPaymentSaving(true)
      setPaymentError('')

      await updatePaymentStatus(order.id, paymentStatus)
    } catch (error) {
      setPaymentError(
        error.message || 'Failed to update payment status.'
      )
    } finally {
      setPaymentSaving(false)
    }
  }

  // ASSIGN RIDER
  const handleAssignRider = async () => {
    if (!selectedRiderId) {
      setRiderError('Please select a rider.')
      return
    }

    try {
      setRiderSaving(true)
      setRiderError('')
      setRiderSuccess('')

      await assignRider(order.id, Number(selectedRiderId))

      setRiderSuccess('Rider assigned successfully!')
    } catch (error) {
      setRiderError(error.message || 'Failed to assign rider.')
    } finally {
      setRiderSaving(false)
    }
  }

  const isFinalized = [
    'Picked Up',
    'Delivered',
    'Cancelled',
  ].includes(order.status)

  const detailStatusLabel =
    order.status === 'Out for Delivery'
      ? 'Out for delivery'
      : order.status

  const gallons = Number(order.gallons ?? order.itemCount ?? 0)

  const deliveryInfo = order.deliveryInfo || {}

  const customerName =
    deliveryInfo.name ||
    order.customerName ||
    order.user?.fullName ||
    'Customer'

  const customerPhone =
    deliveryInfo.phone ||
    order.customerPhone ||
    order.user?.phoneNumber ||
    'No phone number'

  const customerAddress =
    deliveryInfo.address ||
    order.address ||
    order.user?.address ||
    'No address provided'

  const orderDate =
    order.dateLabel ||
    order.timeLabel ||
    formatDate(order.orderDate)

  const distance =
    typeof order.distanceKm === 'number'
      ? `${order.distanceKm.toFixed(1)} km`
      : 'Not available'

  const orderType = order.orderType || 'Not specified'
  const isPickup = isPickupOrder(orderType)
  const paymentMethod = order.paymentMethod || 'Not specified'

  const gcashReferenceNumber =
    order.gCashReferenceNumber ||
    order.GCashReferenceNumber ||
    order.gcashReferenceNumber ||
    ''

  const isGCash = paymentMethod.toLowerCase() === 'gcash'
  const paymentStatus = order.paymentStatus || 'Pending'

  const assignedRider = riders.find(
    (rider) =>
      String(rider.userId ?? rider.UserId) === String(order.riderId)
  )

  const assignedRiderName =
    assignedRider?.fullName ||
    assignedRider?.FullName ||
    order.rider ||
    'Not Assigned'

  // Guard rails: stop the admin from moving an order forward when it makes
  // no sense (no rider yet, or a GCash payment that is not verified).
  const blockedReasons = {}

  if (!isPickup && !order.riderId) {
    blockedReasons['Out for Delivery'] = 'Assign a rider first.'
    blockedReasons.Delivered = 'Assign a rider first.'
  }

  if (isGCash && paymentStatus !== 'Verified') {
    const reason =
      paymentStatus === 'Rejected'
        ? 'GCash payment was rejected.'
        : 'Verify the GCash payment first.'

    blockedReasons['Out for Delivery'] =
      blockedReasons['Out for Delivery'] || reason
    blockedReasons.Delivered = blockedReasons.Delivered || reason
    blockedReasons['Ready for Pickup'] = reason
    blockedReasons['Picked Up'] = reason
  }

  // An order can only be finished from the step right before it.
  if (!isPickup && order.status !== 'Out for Delivery') {
    blockedReasons.Delivered =
      blockedReasons.Delivered || 'Set Out for Delivery first.'
  }

  if (isPickup && order.status !== 'Ready for Pickup') {
    blockedReasons['Picked Up'] =
      blockedReasons['Picked Up'] || 'Set Ready for Pickup first.'
  }

  const hasDeliveryPin =
    !isPickup &&
    order.latitude !== null &&
    order.latitude !== undefined &&
    order.longitude !== null &&
    order.longitude !== undefined

  return (
    <div className="screen with-nav admin-screen admin-detail-screen">
      {/* HEADER */}
      <header className="admin-detail-header">
        <button
          className="admin-back-btn"
          onClick={() => navigate(returnTo)}
          aria-label="Back to dashboard"
        >
          <Icon name="arrow-left" size={19} color="#0B6E99" />
        </button>

        <div className="admin-detail-title">
          <h1>Order Details</h1>
          <p>Order #{order.id}</p>
        </div>

        <AdminOrderStatusBadge status={detailStatusLabel} />
      </header>

      {/* CANCELLED ALERT */}
      {order.status === 'Cancelled' && (
        <section className="admin-cancelled-alert" role="status">
          <span className="admin-cancelled-alert-icon">×</span>

          <div>
            <strong>This order has been cancelled</strong>
            <p>Cancelled on {order.cancelledAt || orderDate}.</p>
          </div>
        </section>
      )}

      {/* PICKED UP ALERT */}
      {order.status === 'Picked Up' && (
        <section className="admin-detail-card" role="status">
          <div className="admin-delivery-row">
            <Icon name="check" size={18} />
            <strong>Pickup confirmed by customer</strong>
          </div>

          <p>
            The customer has confirmed that they received their order.
            This order is finalized and cannot be updated.
          </p>
        </section>
      )}

      {/* DELIVERED ALERT */}
      {order.status === 'Delivered' && (
        <section className="admin-detail-card" role="status">
          <div className="admin-delivery-row">
            <Icon name="check" size={18} />
            <strong>Order successfully delivered</strong>
          </div>

          <p>This order is completed and cannot be updated.</p>
        </section>
      )}

      {/* ORDER SUMMARY */}
      <section className="admin-detail-card admin-meta-card">
        <div className="admin-meta-top">
          <span>
            <Icon name="calendar" size={14} />
            {orderDate}
          </span>

          <strong>
            {formatAdminAmount(order.totalAmount)}
            <small>Total</small>
          </strong>
        </div>

        <div className="admin-meta-bottom">
          <div>
            <span>ORDER TYPE</span>
            <strong>
              <Icon name="package" size={12} />
              {orderType}
            </strong>
          </div>

          <div>
            <span>PAYMENT</span>
            <strong>
              <Icon name="credit-card" size={12} />
              {paymentMethod}
            </strong>
          </div>
        </div>

        <div className="admin-meta-bottom">
          <div>
            <span>DISTANCE</span>
            <strong>
              <Icon name="map-pin" size={12} />
              {distance}
            </strong>
          </div>

          <div>
            <span>RIDER ASSIGNED</span>
            <strong>
              <Icon name="user" size={12} />
              {assignedRiderName}
            </strong>
          </div>
        </div>
      </section>

      {/* RIDER ASSIGNMENT */}
      {!isPickup && !isFinalized && (
        <section className="admin-detail-card">
          <h2>Assign Delivery Rider</h2>

          {riderLoading ? (
            <p>Loading riders...</p>
          ) : (
            <>
              <select
                value={selectedRiderId}
                onChange={(event) => {
                  setSelectedRiderId(event.target.value)
                  setRiderError('')
                  setRiderSuccess('')
                }}
                disabled={riderSaving}
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: '8px',
                  border: '1px solid #D1D5DB',
                  marginTop: '10px',
                }}
              >
                <option value="">Select an active rider</option>

                {riders.map((rider) => (
                  <option
                    key={rider.userId ?? rider.UserId}
                    value={rider.userId ?? rider.UserId}
                  >
                    {rider.fullName ?? rider.FullName}
                  </option>
                ))}
              </select>

              {riderError && (
                <div className="admin-status-error" role="alert">
                  {riderError}
                </div>
              )}

              {riderSuccess && (
                <p style={{ color: '#15803D', fontWeight: 600 }}>
                  {riderSuccess}
                </p>
              )}

              {riders.length === 0 && !riderError && (
                <p>No active riders are available.</p>
              )}

              <button
                type="button"
                className="admin-update-submit"
                onClick={handleAssignRider}
                disabled={riderSaving || riders.length === 0}
                style={{ marginTop: '14px' }}
              >
                {riderSaving ? 'Saving...' : 'Save Rider Assignment'}
              </button>
            </>
          )}
        </section>
      )}

      {/* GCASH PAYMENT DETAILS */}
      {isGCash && (
        <section className="admin-detail-card admin-delivery-card">
          <h2>GCash Payment Details</h2>

          <div className="admin-delivery-row">
            <Icon name="credit-card" size={16} />
            <strong>Payment Method: GCash</strong>
          </div>

          <div className="admin-delivery-row">
            <Icon name="receipt" size={16} />

            <span>
              Reference Number:{' '}
              <strong>
                {gcashReferenceNumber || 'No reference number submitted'}
              </strong>
            </span>
          </div>

          <div className="admin-delivery-row">
            <Icon name="clock" size={16} />

            <span>
              Payment Verification:{' '}
              <strong>{paymentStatus}</strong>
            </span>
          </div>

          <p>
            Please verify the reference number and payment in the GCash
            account before confirming the payment.
          </p>

          {paymentError && (
            <div className="admin-status-error" role="alert">
              {paymentError}
            </div>
          )}

          {paymentStatus === 'Pending' && gcashReferenceNumber && (
            <div
              style={{
                display: 'flex',
                gap: '10px',
                marginTop: '16px',
              }}
            >
              <button
                type="button"
                className="admin-update-submit"
                style={{ flex: 1 }}
                disabled={paymentSaving}
                onClick={() => handlePaymentVerification('Verified')}
              >
                {paymentSaving ? 'Saving...' : 'Verify Payment'}
              </button>

              <button
                type="button"
                className="admin-outline-btn"
                style={{
                  flex: 1,
                  borderColor: '#DC2626',
                  color: '#DC2626',
                }}
                disabled={paymentSaving}
                onClick={() => handlePaymentVerification('Rejected')}
              >
                {paymentSaving ? 'Saving...' : 'Reject Payment'}
              </button>
            </div>
          )}

          {paymentStatus === 'Verified' && (
            <p style={{ color: '#15803D', fontWeight: 600 }}>
              Payment successfully verified.
            </p>
          )}

          {paymentStatus === 'Rejected' && (
            <p style={{ color: '#DC2626', fontWeight: 600 }}>
              Payment was rejected.
            </p>
          )}
        </section>
      )}

      {/* ORDER ITEMS */}
      <section className="admin-detail-card admin-items-card">
        <div className="admin-detail-card-heading">
          <h2>Order Items</h2>

          <div className="admin-items-heading-right">
            <span>
              {gallons} {gallons === 1 ? 'Gallon' : 'Gallons'}
            </span>
          </div>
        </div>

        <div className="admin-items-list">
          <div className="admin-item-row">
            <span className="admin-item-icon">
              <Icon name="droplet" size={17} color="#0B6E99" />
            </span>

            <span className="admin-item-copy">
              <strong>Drinking Water</strong>
              <span>{gallons} gallons ordered</span>
            </span>

            <strong className="admin-item-price">
              {formatAdminAmount(order.totalAmount)}
            </strong>
          </div>
        </div>
      </section>

      {/* CUSTOMER INFORMATION */}
      <section className="admin-detail-card admin-delivery-card">
        <h2>Customer Information</h2>

        <div className="admin-delivery-row">
          <Icon name="user" size={15} />
          <strong>{customerName}</strong>
        </div>

        <div className="admin-delivery-row">
          <Icon name="phone" size={15} />
          <span>{customerPhone}</span>
        </div>

        <div className="admin-delivery-row address">
          <Icon name="map-pin" size={15} />
          <span>{customerAddress}</span>
        </div>

        {!isPickup && (
          <>
            {hasDeliveryPin && (
              <DeliveryMap
                address={customerAddress}
                latitude={order.latitude}
                longitude={order.longitude}
              />
            )}

            <MapDirections
              address={customerAddress}
              latitude={order.latitude}
              longitude={order.longitude}
            />
          </>
        )}
      </section>

      {/* ORDER TIMELINE */}
      <OrderTimeline
        status={order.status}
        dateLabel={orderDate}
        isPickup={isPickup}
      />

      {/* ACTION BUTTON */}
      {isFinalized ? (
        <>
          <div className="admin-detail-card">
            <div className="admin-delivery-row">
              <Icon name="lock" size={17} />
              <strong>Order Status Locked</strong>
            </div>

            <p>
              This order is finalized. Its status can no longer be changed.
            </p>
          </div>
          <button
            className="admin-outline-btn admin-locked-back-button"
            onClick={() => navigate(returnTo)}
          >
            Back to Orders
          </button>
        </>
      ) : (
        <button
          className="admin-outline-btn admin-open-status"
          onClick={() => setStatusSheetOpen(true)}
        >
          Update Status
        </button>
      )}

      {/* STATUS SHEET */}
      {isStatusSheetOpen && !isFinalized && (
        <UpdateStatusSheet
          order={order}
          onClose={() => setStatusSheetOpen(false)}
          onUpdate={handleUpdateStatus}
          blockedReasons={blockedReasons}
        />
      )}
    </div>
  )
}
