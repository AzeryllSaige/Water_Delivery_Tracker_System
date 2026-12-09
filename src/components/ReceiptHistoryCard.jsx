import { useEffect, useState } from 'react'
import Icon from './Icon.jsx'
import { useI18n } from '../i18n.jsx'
import ReceiptView from './ReceiptView.jsx'

/**
 * @typedef {{
 *   id: string,
 *   receiptNumber: string,
 *   orderDate: string,
 *   orderStatus: string,
 *   paymentMethod: string,
 *   paymentStatus: string,
 *   items: Array<{productName: string, quantity: number, unit: string, unitPrice: number, lineTotal: number}>,
 *   subtotal: number,
 *   deliveryFee: number,
 *   totalAmount: number
 * }} ReceiptHistoryRecord
 *
 * @param {{
 *   receipts: ReceiptHistoryRecord[],
 *   loading?: boolean,
 *   error?: string,
 *   onRetry?: () => void
 * }} props
 */
export default function ReceiptHistoryCard({
  receipts,
  loading = false,
  error = '',
  onRetry,
}) {
  const { language } = useI18n()
  const [historyOpen, setHistoryOpen] = useState(false)
  const [dateFilter, setDateFilter] = useState('')
  const [activeFilter, setActiveFilter] = useState('All')
  const [selectedReceipt, setSelectedReceipt] = useState(null)
  const filters = ['All', 'Current', 'Completed', 'Cancelled']
  const activeStatuses = new Set([
    'pending',
    'processing',
    'preparing',
    'ready for pickup',
    'out for delivery',
  ])
  const completedStatuses = new Set(['completed', 'delivered', 'picked up'])
  const cancelledStatuses = new Set(['cancelled', 'canceled'])
  const locale =
    language === 'Filipino'
      ? 'fil-PH'
      : language === 'Cebuano'
        ? 'ceb-PH'
        : 'en-PH'

  const formatDate = (date) => {
    const parsedDate = new Date(date)
    if (Number.isNaN(parsedDate.getTime())) {
      return 'Date unavailable'
    }

    return new Intl.DateTimeFormat(locale, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(parsedDate)
  }

  const formatAmount = (amount) =>
    new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: 'PHP',
      maximumFractionDigits: 2,
    }).format(amount)

  const getOrderStatus = (status) => {
    const statusLabels = {
      pending: 'Pending',
      processing: 'Processing',
      preparing: 'Preparing',
      'ready for pickup': 'Ready for Pickup',
      'out for delivery': 'Out for Delivery',
      completed: 'Completed',
      delivered: 'Delivered',
      'picked up': 'Picked Up',
      cancelled: 'Cancelled',
      canceled: 'Cancelled',
    }
    return statusLabels[String(status || '').toLowerCase()] || status || 'Pending'
  }

  const matchesStatusFilter = (receipt) => {
    const status = String(receipt.orderStatus || '').toLowerCase().trim()
    if (activeFilter === 'Current') return activeStatuses.has(status)
    if (activeFilter === 'Completed') return completedStatuses.has(status)
    if (activeFilter === 'Cancelled') return cancelledStatuses.has(status)
    return true
  }

  const filteredReceipts = receipts.filter((receipt) => {
    const matchesDate =
      !dateFilter || String(receipt.orderDate || '').slice(0, 10) === dateFilter
    return matchesDate && matchesStatusFilter(receipt)
  })

  useEffect(() => {
    if (!historyOpen || selectedReceipt) return undefined

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setHistoryOpen(false)
        setSelectedReceipt(null)
      }
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [historyOpen, selectedReceipt])

  const handleClose = () => {
    setHistoryOpen(false)
    setSelectedReceipt(null)
  }

  return (
    <>
      <button
        type="button"
        className="profile-settings-item profile-view-orders-card receipt-history-trigger"
        onClick={() => setHistoryOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={historyOpen}
      >
        <div className="profile-settings-icon blue-bg">
          <Icon name="wallet" size={18} color="#0b6e99" />
        </div>
        <div className="profile-settings-text">
          <span className="profile-settings-label">Receipt History</span>
          <span className="profile-settings-sub">Search and view your order receipts</span>
        </div>
        <Icon name="chevron-right" size={18} color="#cbd5e1" />
      </button>

      {historyOpen && !selectedReceipt && (
        <div
          className="receipt-history-overlay"
          onClick={(event) => {
            if (event.target === event.currentTarget) handleClose()
          }}
        >
          <section
            className="receipt-history-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="receipt-history-title"
          >
            <header className="receipt-history-dialog-header">
              <h2 id="receipt-history-title">Receipt History</h2>
              <button
                type="button"
                className="receipt-history-close"
                onClick={handleClose}
              >
                Close
              </button>
            </header>

            <div className="receipt-date-search">
              <label htmlFor="receipt-date-filter">
                Search receipts by date
              </label>
              <div className="receipt-date-controls">
                <input
                  id="receipt-date-filter"
                  type="date"
                  value={dateFilter}
                  onChange={(event) => setDateFilter(event.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setDateFilter('')}
                  disabled={!dateFilter}
                >
                  Clear date
                </button>
              </div>
            </div>

            <div
              className="receipt-history-filters"
              role="tablist"
              aria-label="Filter receipts by status"
            >
              {filters.map((filter) => (
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeFilter === filter}
                  className={`receipt-history-filter ${activeFilter === filter ? 'active' : ''}`}
                  key={filter}
                  onClick={() => setActiveFilter(filter)}
                >
                  {filter}
                </button>
              ))}
            </div>

            <div className="receipt-history-results">
              {loading ? (
                <p className="receipt-history-empty">
                  Loading receipt history...
                </p>
              ) : error ? (
                <div className="receipt-history-empty" role="alert">
                  <p>{error}</p>
                  {onRetry && (
                    <button type="button" onClick={onRetry}>
                      Try again
                    </button>
                  )}
                </div>
              ) : filteredReceipts.length ? (
                filteredReceipts.map((receipt) => (
                  <button
                    type="button"
                    className="receipt-history-item"
                    key={receipt.id}
                    onClick={() => setSelectedReceipt(receipt)}
                  >
                    <span className="receipt-history-item-copy">
                      <strong>{receipt.receiptNumber}</strong>
                      <span>
                        {formatDate(receipt.orderDate)} - {receipt.items.length}{' '}
                        <span>items</span>
                      </span>
                    </span>
                    <span className="receipt-history-item-total">
                      <strong>{formatAmount(receipt.totalAmount)}</strong>
                      <span
                        className={`receipt-order-status ${String(receipt.orderStatus || '')
                          .toLowerCase()
                          .replace(/\s+/g, '-')}`}
                      >
                        {getOrderStatus(receipt.orderStatus)}
                      </span>
                    </span>
                    <Icon name="chevron-right" size={18} />
                  </button>
                ))
              ) : (
                <p className="receipt-history-empty">
                  {dateFilter ? 'No receipts found for this date.' : 'No receipts available.'}
                </p>
              )}
            </div>
          </section>
        </div>
      )}
      {selectedReceipt && (
        <ReceiptView
          receipt={selectedReceipt}
          onBack={() => setSelectedReceipt(null)}
          onClose={handleClose}
        />
      )}
    </>
  )
}
