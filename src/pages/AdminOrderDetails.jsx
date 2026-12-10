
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
    Completed: 4,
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
// INDIVIDUAL PAYMENT TRANSACTION
// ===============================

function PaymentTransactionCard({ transaction, onProcess }) {
  const [receivedAmount, setReceivedAmount] = useState(
    String(transaction.submittedAmount ?? '')
  )
  const [rejectionReason, setRejectionReason] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const status = transaction.status || 'Pending'
  const isPending = status.toLowerCase() === 'pending'

  const handleProcess = async (paymentStatus) => {
    try {
      setSaving(true)
      setError('')

      const details = {
        paymentTransactionId: transaction.id ?? null,
      }

      if (paymentStatus === 'Verified') {
        const amount = Number(receivedAmount)

        if (!Number.isFinite(amount) || amount <= 0) {
          throw new Error('Enter a valid amount received.')
        }

        if (amount > Number(transaction.submittedAmount)) {
          throw new Error(
            'Received amount cannot exceed the submitted amount.'
          )
        }

        details.receivedAmount = amount
      }

      if (paymentStatus === 'Rejected') {
        details.rejectionReason = rejectionReason.trim() || null
      }

      await onProcess(paymentStatus, details)
    } catch (err) {
      setError(err.message || 'Failed to process payment.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div
      style={{
        border: '1px solid #E2E8F0',
        borderRadius: '12px',
        padding: '14px',
        marginTop: '12px',
        background: '#FFFFFF',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '10px',
          flexWrap: 'wrap',
        }}
      >
        <strong>Payment Transaction</strong>

        <span
          style={{
            fontSize: '12px',
            fontWeight: 700,
            padding: '5px 9px',
            borderRadius: '20px',
            background:
              status === 'Verified'
                ? '#DCFCE7'
                : status === 'Rejected'
                  ? '#FEE2E2'
                  : '#FEF3C7',
            color:
              status === 'Verified'
                ? '#166534'
                : status === 'Rejected'
                  ? '#991B1B'
                  : '#92400E',
          }}
        >
          {status}
        </span>
      </div>

      <div style={{ marginTop: '12px', display: 'grid', gap: '9px' }}>
        <div>
          <span style={{ color: '#64748B', fontSize: '12px' }}>
            GCash Reference Number
          </span>
          <strong
            style={{
              display: 'block',
              overflowWrap: 'anywhere',
            }}
          >
            {transaction.referenceNumber || 'No reference number'}
          </strong>
        </div>

        <div>
          <span style={{ color: '#64748B', fontSize: '12px' }}>
            Submitted Amount
          </span>
          <strong style={{ display: 'block' }}>
            {formatAdminAmount(transaction.submittedAmount)}
          </strong>
        </div>

        {transaction.receivedAmount != null && (
          <div>
            <span style={{ color: '#64748B', fontSize: '12px' }}>
              Actual Amount Received
            </span>
            <strong style={{ display: 'block' }}>
              {formatAdminAmount(transaction.receivedAmount)}
            </strong>
          </div>
        )}

        {transaction.submittedAt && (
          <div>
            <span style={{ color: '#64748B', fontSize: '12px' }}>
              Submitted At
            </span>
            <strong style={{ display: 'block' }}>
              {formatDate(transaction.submittedAt)}
            </strong>
          </div>
        )}

        {transaction.verifiedAt && (
          <div>
            <span style={{ color: '#64748B', fontSize: '12px' }}>
              Verified At
            </span>
            <strong style={{ display: 'block' }}>
              {formatDate(transaction.verifiedAt)}
            </strong>
          </div>
        )}

        {transaction.rejectionReason && (
          <div style={{ color: '#DC2626', fontSize: '13px' }}>
            Rejection reason: {transaction.rejectionReason}
          </div>
        )}
      </div>

      {isPending && (
        <div style={{ marginTop: '15px' }}>
          <label
            style={{
              display: 'block',
              fontSize: '13px',
              fontWeight: 700,
              marginBottom: '7px',
            }}
          >
            Actual Amount Received (₱)
          </label>

          <input
            type="number"
            min="0.01"
            max={transaction.submittedAmount}
            step="0.01"
            value={receivedAmount}
            onChange={(event) => setReceivedAmount(event.target.value)}
            disabled={saving}
            placeholder="Enter actual amount received"
            style={{
              width: '100%',
              padding: '11px',
              border: '1px solid #CBD5E1',
              borderRadius: '8px',
              boxSizing: 'border-box',
            }}
          />

          <label
            style={{
              display: 'block',
              fontSize: '13px',
              fontWeight: 700,
              margin: '13px 0 7px',
            }}
          >
            Rejection Reason (if rejecting)
          </label>

          <input
            type="text"
            value={rejectionReason}
            onChange={(event) => setRejectionReason(event.target.value)}
            disabled={saving}
            placeholder="Optional rejection reason"
            style={{
              width: '100%',
              padding: '11px',
              border: '1px solid #CBD5E1',
              borderRadius: '8px',
              boxSizing: 'border-box',
            }}
          />

          {error && (
            <div
              className="admin-status-error"
              role="alert"
              style={{ marginTop: '12px' }}
            >
              {error}
            </div>
          )}

          <div
            style={{
              display: 'flex',
              gap: '10px',
              marginTop: '14px',
            }}
          >
            <button
              type="button"
              className="admin-update-submit"
              style={{ flex: 1, margin: 0 }}
              disabled={saving}
              onClick={() => handleProcess('Verified')}
            >
              {saving ? 'Saving...' : 'Verify'}
            </button>

            <button
              type="button"
              className="admin-outline-btn"
              style={{
                flex: 1,
                borderColor: '#DC2626',
                color: '#DC2626',
              }}
              disabled={saving}
              onClick={() => handleProcess('Rejected')}
            >
              {saving ? 'Saving...' : 'Reject'}
            </button>
          </div>
        </div>
      )}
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

  const [riders, setRiders] = useState([])
  const [selectedRiderId, setSelectedRiderId] = useState('')
  const [riderLoading, setRiderLoading] = useState(false)
  const [riderSaving, setRiderSaving] = useState(false)
  const [riderError, setRiderError] = useState('')
  const [riderSuccess, setRiderSuccess] = useState('')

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

  const handlePaymentTransaction = async (paymentStatus, details) => {
    await updatePaymentStatus(
      order.id,
      paymentStatus,
      details
    )
  }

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
    'Completed',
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
  const isGCash = paymentMethod.toLowerCase() === 'gcash'

  const paymentTransactions = order.paymentTransactions || []

  const totalAmount = Number(order.totalAmount || 0)

  const verifiedAmount = paymentTransactions.reduce(
    (total, transaction) => {
      if (transaction.status !== 'Verified') return total

      return total + Number(
        transaction.receivedAmount ??
        transaction.submittedAmount ??
        0
      )
    },
    0
  )

  const outstandingBalance = Math.max(
    0,
    totalAmount - verifiedAmount
  )

  const isFullyPaid = isGCash
    ? (
        order.paymentStatus === 'Verified' ||
        outstandingBalance <= 0.009
      )
    : true

  const assignedRider = riders.find(
    (rider) =>
      String(rider.userId ?? rider.UserId) === String(order.riderId)
  )

  const assignedRiderName =
    assignedRider?.fullName ||
    assignedRider?.FullName ||
    order.rider ||
    'Not Assigned'

  // ORDER STATUS GUARDS
  const blockedReasons = {}

  if (!isPickup && !order.riderId) {
    blockedReasons['Out for Delivery'] = 'Assign a rider first.'
    blockedReasons.Delivered = 'Assign a rider first.'
  }

  if (isGCash && !isFullyPaid) {
    const reason = `GCash payment is not fully verified. Outstanding balance: ${formatAdminAmount(outstandingBalance)}.`

    blockedReasons['Out for Delivery'] =
      blockedReasons['Out for Delivery'] || reason

    blockedReasons.Delivered =
      blockedReasons.Delivered || reason

    blockedReasons['Ready for Pickup'] = reason
    blockedReasons['Picked Up'] = reason
  }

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
          <Icon name="arrow-left" size={19} color="#FFFFFF" />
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
            {formatAdminAmount(totalAmount)}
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

      {/* GCASH PAYMENT TRANSACTIONS */}
      {isGCash && (
        <section className="admin-detail-card admin-delivery-card">
          <h2>GCash Payment Transactions</h2>

          <div className="admin-delivery-row">
            <Icon name="credit-card" size={16} />
            <strong>Payment Method: GCash</strong>
          </div>

          <div
            style={{
              background: '#F1F5F9',
              borderRadius: '10px',
              padding: '14px',
              marginTop: '14px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '9px' }}>
              <span>Total Order Amount</span>
              <strong>{formatAdminAmount(totalAmount)}</strong>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '9px' }}>
              <span>Verified Payments</span>
              <strong style={{ color: '#15803D' }}>
                {formatAdminAmount(verifiedAmount)}
              </strong>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                paddingTop: '10px',
                borderTop: '1px solid #CBD5E1',
              }}
            >
              <strong>Outstanding Balance</strong>
              <strong
                style={{
                  color: outstandingBalance > 0.009 ? '#DC2626' : '#15803D',
                }}
              >
                {formatAdminAmount(outstandingBalance)}
              </strong>
            </div>
          </div>

          {isFullyPaid ? (
            <p style={{ color: '#15803D', fontWeight: 700 }}>
              <Icon name="check-circle" size={15} inline />
              {' '}Full payment verified. Order can proceed.
            </p>
          ) : (
            <p style={{ color: '#B45309', fontWeight: 600 }}>
              Partial or pending payment. Verify the remaining balance before
              allowing pickup or delivery.
            </p>
          )}

          <h3 style={{ marginTop: '18px' }}>
            Submitted Transactions ({paymentTransactions.length})
          </h3>

          {paymentTransactions.length > 0 ? (
            paymentTransactions.map((transaction, index) => (
              <PaymentTransactionCard
                key={transaction.id ?? `payment-${index}`}
                transaction={transaction}
                onProcess={handlePaymentTransaction}
              />
            ))
          ) : (
            <p>
              No payment transactions were returned for this order.
              Refresh the order or check the backend response.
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
              {formatAdminAmount(totalAmount)}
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
          className="admin-outline-btn admin-status-action"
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
