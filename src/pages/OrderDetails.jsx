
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

function getValue(object, ...keys) {
  for (const key of keys) {
    if (object?.[key] !== undefined && object?.[key] !== null) {
      return object[key]
    }
  }

  return undefined
}

export default function OrderDetails() {
  const { orderId } = useParams()
  const navigate = useNavigate()

  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionLoading, setActionLoading] = useState(false)
  const [dialog, setDialog] = useState(null)

  const [paymentReference, setPaymentReference] = useState('')
  const [paymentAmount, setPaymentAmount] = useState('')
  const [paymentLoading, setPaymentLoading] = useState(false)
  const [paymentMessage, setPaymentMessage] = useState('')
  const [paymentError, setPaymentError] = useState('')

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

  async function handleAdditionalPayment(event) {
    event.preventDefault()

    if (paymentLoading) return

    setPaymentError('')
    setPaymentMessage('')

    const reference = paymentReference.trim()
    const amount = Number(paymentAmount)

    if (!/^\d{13}$/.test(reference)) {
      setPaymentError('Please enter a valid 13-digit GCash reference number.')
      return
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      setPaymentError('Enter a valid payment amount.')
      return
    }

    if (amount > outstandingBalance) {
      setPaymentError(
        `The amount cannot exceed the outstanding balance of ${formatMoney(outstandingBalance)}.`
      )
      return
    }

    try {
      setPaymentLoading(true)

      await api.submitAdditionalPayment(orderId, {
        gCashReferenceNumber: reference,
        submittedAmount: amount,
      })

      setPaymentReference('')
      setPaymentAmount('')
      setPaymentMessage(
        'Your additional payment was submitted. Please wait for admin verification.'
      )

      await loadOrder()
    } catch (err) {
      setPaymentError(
        err.message || 'Unable to submit payment. Please try again.'
      )
    } finally {
      setPaymentLoading(false)
    }
  }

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

          <button onClick={loadOrder}>Try Again</button>
        </div>
      </div>
    )
  }

  const id = getValue(order, 'orderId', 'OrderId', 'id')
  const status = getValue(order, 'status', 'Status') || 'Pending'
  const gallons = getValue(order, 'gallons', 'Gallons') || 0
  const orderType = getValue(order, 'orderType', 'OrderType') || ''
  const address = getValue(order, 'address', 'Address') || ''
  const paymentMethod = getValue(order, 'paymentMethod', 'PaymentMethod') || ''
  const totalAmount = Number(
    getValue(order, 'totalAmount', 'TotalAmount') || 0
  )
  const orderDate = getValue(order, 'orderDate', 'OrderDate', 'createdAt')
  const paymentStatus =
    getValue(order, 'paymentStatus', 'PaymentStatus') || 'Pending'

  const transactions =
    getValue(order, 'paymentTransactions', 'PaymentTransactions') || []

  const isDelivery = orderType.toLowerCase() === 'delivery'
  const isPickup = orderType.toLowerCase() === 'pickup'
  const isGCash = paymentMethod.toLowerCase() === 'gcash'

  const deliveryFee = isDelivery ? 30 : 0
  const subtotal = Number(gallons) * 25

  const verifiedAmountFromTransactions = transactions
    .filter((transaction) => {
      const transactionStatus = getValue(
        transaction,
        'paymentStatus',
        'PaymentStatus'
      )

      return String(transactionStatus || '').toLowerCase() === 'verified'
    })
    .reduce((sum, transaction) => {
      return sum + Number(
        getValue(transaction, 'receivedAmount', 'ReceivedAmount') || 0
      )
    }, 0)

  const verifiedAmount = Number(
    getValue(order, 'verifiedAmount', 'VerifiedAmount') ??
    verifiedAmountFromTransactions
  )

  const outstandingBalance = Math.max(
    0,
    Number(
      getValue(order, 'outstandingBalance', 'OutstandingBalance') ??
      totalAmount - verifiedAmount
    )
  )

  const canSubmitAdditionalPayment =
    isGCash &&
    outstandingBalance > 0 &&
    status !== 'Cancelled'

  const canCancel = status === 'Pending'

  const canConfirmPickup =
    isPickup &&
    status === 'Ready for Pickup' &&
    (!isGCash || outstandingBalance <= 0)

  return (
    <div className="screen order-details-page">
      <button
        className="order-details-back"
        onClick={goBackToOrderHistory}
      >
        <Icon name="arrow-left" />
        Back to Order History
      </button>

      <div className="order-details-header">
        <div>
          <h1>Order Details</h1>
          <p>Order #{id}</p>
        </div>

        <span className={`order-details-status ${getStatusClass(status)}`}>
          {status}
        </span>
      </div>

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
            <strong>Gallon of Drinking Water</strong>
            <span>{gallons} gallons × ₱25.00</span>
          </div>

          <strong>{formatMoney(subtotal)}</strong>
        </div>
      </div>

      {isDelivery && (
        <div className="order-details-card">
          <div className="order-details-section-title">
            <Icon name="map-pin" />
            <h2>Delivery Information</h2>
          </div>

          <div className="order-details-address">
            <span>Delivery Address</span>
            <strong>{address || 'No delivery address provided.'}</strong>
          </div>
        </div>
      )}

      {isPickup && (
        <div className="order-details-card">
          <div className="order-details-section-title">
            <Icon name="store" />
            <h2>Pickup Information</h2>
          </div>

          <p className="order-details-pickup-text">
            Your order will be picked up at the store. Please wait until your
            order is marked <strong>Ready for Pickup</strong> before visiting.
          </p>
        </div>
      )}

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

        {isGCash && (
          <div className="order-payment-balance">
            <div className="order-details-row">
              <span>Verified Payments</span>
              <strong className="payment-verified-amount">
                {formatMoney(verifiedAmount)}
              </strong>
            </div>

            <div className="order-details-row">
              <span>Outstanding Balance</span>
              <strong className={outstandingBalance > 0 ? 'payment-balance-due' : 'payment-verified-amount'}>
                {formatMoney(outstandingBalance)}
              </strong>
            </div>

            <div className="order-details-row">
              <span>Payment Status</span>
              <strong className={`payment-status-text ${getStatusClass(paymentStatus)}`}>
                {paymentStatus}
              </strong>
            </div>
          </div>
        )}
      </div>

      {isGCash && (
        <div className="order-details-card">
          <div className="order-details-section-title">
            <Icon name="receipt" />
            <h2>GCash Payment Transactions</h2>
          </div>

          {transactions.length > 0 ? (
            <div className="order-payment-transactions">
              {transactions.map((transaction, index) => {
                const transactionId = getValue(
                  transaction,
                  'paymentTransactionId',
                  'PaymentTransactionId'
                )

                const reference = getValue(
                  transaction,
                  'gCashReferenceNumber',
                  'GCashReferenceNumber'
                )

                const submitted = getValue(
                  transaction,
                  'submittedAmount',
                  'SubmittedAmount'
                )

                const received = getValue(
                  transaction,
                  'receivedAmount',
                  'ReceivedAmount'
                )

                const transactionStatus = getValue(
                  transaction,
                  'paymentStatus',
                  'PaymentStatus'
                ) || 'Pending'

                const submittedAt = getValue(
                  transaction,
                  'submittedAt',
                  'SubmittedAt'
                )

                const rejectionReason = getValue(
                  transaction,
                  'rejectionReason',
                  'RejectionReason'
                )

                return (
                  <div
                    className="order-payment-transaction"
                    key={transactionId ?? index}
                  >
                    <div className="order-payment-transaction-header">
                      <strong>Payment #{index + 1}</strong>
                      <span className={`order-payment-transaction-status ${getStatusClass(transactionStatus)}`}>
                        {transactionStatus}
                      </span>
                    </div>

                    <div className="order-details-row">
                      <span>GCash Reference</span>
                      <strong>{reference || 'Not available'}</strong>
                    </div>

                    <div className="order-details-row">
                      <span>Submitted Amount</span>
                      <strong>{formatMoney(submitted)}</strong>
                    </div>

                    {received !== undefined && received !== null && (
                      <div className="order-details-row">
                        <span>Received Amount</span>
                        <strong>{formatMoney(received)}</strong>
                      </div>
                    )}

                    <div className="order-details-row">
                      <span>Date Submitted</span>
                      <strong>{formatDate(submittedAt)}</strong>
                    </div>

                    {rejectionReason && (
                      <p className="order-payment-rejection">
                        Rejection reason: {rejectionReason}
                      </p>
                    )}
                  </div>
                )
              })}
            </div>
          ) : (
            <p className="order-payment-empty">
              No GCash payment transactions found.
            </p>
          )}
        </div>
      )}

      {canSubmitAdditionalPayment && (
        <div className="order-details-card order-additional-payment-card">
          <div className="order-details-section-title">
            <Icon name="wallet" />
            <h2>Submit Additional Payment</h2>
          </div>

          <p className="order-additional-payment-description">
            Your order still has an unpaid balance. Submit another GCash
            payment to complete your order payment.
          </p>

          <div className="order-additional-payment-balance">
            <span>Remaining balance</span>
            <strong>{formatMoney(outstandingBalance)}</strong>
          </div>

          <form onSubmit={handleAdditionalPayment}>
            <label htmlFor="additional-payment-amount">
              Amount Paid (₱)
            </label>

            <input
              id="additional-payment-amount"
              type="number"
              min="0.01"
              max={outstandingBalance}
              step="0.01"
              placeholder="Enter amount paid"
              value={paymentAmount}
              onChange={(event) => setPaymentAmount(event.target.value)}
              required
              disabled={paymentLoading}
            />

            <label htmlFor="additional-payment-reference">
              GCash Reference Number
            </label>

            <input
              id="additional-payment-reference"
              type="text"
              inputMode="numeric"
              maxLength={13}
              placeholder="Enter 13-digit reference number"
              value={paymentReference}
              onChange={(event) => {
                setPaymentReference(
                  event.target.value.replace(/\D/g, '').slice(0, 13)
                )
              }}
              required
              disabled={paymentLoading}
            />

            {paymentError && (
              <p className="order-payment-feedback error">
                {paymentError}
              </p>
            )}

            {paymentMessage && (
              <p className="order-payment-feedback success">
                {paymentMessage}
              </p>
            )}

            <button
              type="submit"
              className="order-additional-payment-button"
              disabled={paymentLoading}
            >
              {paymentLoading ? 'Submitting Payment...' : 'Submit GCash Payment'}
            </button>
          </form>
        </div>
      )}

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

            <h2 id="order-dialog-title">{dialog.title}</h2>
            <p id="order-dialog-message">{dialog.message}</p>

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
                      dialog.action === 'cancel' ? 'danger' : ''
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
