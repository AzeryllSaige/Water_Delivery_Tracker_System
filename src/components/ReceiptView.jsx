import { useEffect } from 'react'
import Icon from './Icon.jsx'
import { useI18n, translateText } from '../i18n.jsx'

/**
 * @param {{
 *   receipt: {
 *     receiptNumber: string,
 *     orderDate: string,
 *     orderStatus: string,
 *     paymentMethod: string,
 *     paymentStatus: string,
 *     items: Array<{productName: string, quantity: number, unit: string, unitPrice: number, lineTotal: number}>,
 *     subtotal: number,
 *     deliveryFee: number,
 *     totalAmount: number
 *   },
 *   onClose: () => void,
 *   onBack?: () => void
 * }} props
 */
export default function ReceiptView({ receipt, onClose, onBack }) {
  const { language } = useI18n()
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

  const getReceiptStatus = (status) => {
    const statusLabels = {
      paid: 'Paid',
      pending: 'Pending',
      completed: 'Completed',
      verified: 'Verified',
      rejected: 'Rejected',
      'not required': 'Not Required',
    }

    return statusLabels[String(status).toLowerCase()] || status
  }

  const getPaymentMethod = (method) => {
    const normalizedMethod = String(method || '').trim().toLowerCase()
    if (normalizedMethod === 'cash' || normalizedMethod === 'cash on delivery') {
      return 'Cash on Delivery'
    }
    if (normalizedMethod === 'gcash') return 'GCash'
    return method || 'Not specified'
  }

  const paymentMethod = getPaymentMethod(receipt.paymentMethod)
  const paymentStatus = getReceiptStatus(receipt.paymentStatus)
  const orderStatus = getReceiptStatus(receipt.orderStatus)

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [onClose])

  const handleDownload = () => {
    const lines = [
      'AquaTrack',
      translateText('Receipt number', language) + ': ' + receipt.receiptNumber,
      translateText('Order date', language) + ': ' + formatDate(receipt.orderDate),
      '',
      `${translateText('Payment method', language)}: ${translateText(paymentMethod, language)}`,
      `${translateText('Payment status', language)}: ${translateText(paymentStatus, language)}`,
      `${translateText('Order status', language)}: ${translateText(orderStatus, language)}`,
      '',
      translateText('Item', language) + ' | ' +
        translateText('Qty', language) + ' | ' +
        translateText('Unit price', language) + ' | ' +
        translateText('Line total', language),
      ...receipt.items.map((item) =>
        `${item.productName} (${item.unit}) | ${item.quantity} | ${formatAmount(item.unitPrice)} | ${formatAmount(item.lineTotal)}`
      ),
      '',
      `${translateText('Subtotal', language)}: ${formatAmount(receipt.subtotal)}`,
      `${translateText('Delivery fee', language)}: ${formatAmount(receipt.deliveryFee)}`,
      `${translateText('Total', language)}: ${formatAmount(receipt.totalAmount)}`,
    ]

    const file = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(file)
    const link = document.createElement('a')
    link.href = url
    link.download = `${receipt.receiptNumber.replace(/[^a-z0-9_-]/gi, '-')}.txt`
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 0)
  }

  return (
    <div
      className="receipt-history-overlay"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section
        className="receipt-history-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="receipt-view-dialog-title"
      >
        <header className="receipt-history-dialog-header">
          {onBack && (
            <button
              type="button"
              className="receipt-history-back"
              onClick={onBack}
            >
              <Icon name="arrow-left" size={18} />
              <span>Back</span>
            </button>
          )}
          <h2 id="receipt-view-dialog-title">Receipt details</h2>
          <button
            type="button"
            className="receipt-history-close"
            onClick={onClose}
          >
            Close
          </button>
        </header>

        <article className="receipt-print-sheet">
          <div className="receipt-print-brand">AquaTrack</div>
          <h2>Receipt</h2>
          <p className="receipt-reference">
            <span>Receipt number</span>: {receipt.receiptNumber}
          </p>
          <p className="receipt-reference">
            <span>Order date</span>: {formatDate(receipt.orderDate)}
          </p>
          <p className="receipt-reference">
            <span>Payment method</span>: {paymentMethod}
          </p>
          <p className="receipt-reference">
            <span>Payment status</span>: {paymentStatus}
          </p>
          <p className="receipt-reference">
            <span>Order status</span>: {orderStatus}
          </p>

          <div className="receipt-items">
            {receipt.items.map((item, index) => (
              <div
                className="receipt-product-row"
                key={`${item.productName}-${index}`}
              >
                <div className="receipt-product-copy">
                  <strong>{item.productName}</strong>
                  <span>
                    {item.quantity} x {formatAmount(item.unitPrice)} / {item.unit}
                  </span>
                </div>
                <strong>{formatAmount(item.lineTotal)}</strong>
              </div>
            ))}
          </div>

          <div className="receipt-totals">
            <div>
              <span>Subtotal</span>
              <span>{formatAmount(receipt.subtotal)}</span>
            </div>
            <div>
              <span>Delivery fee</span>
              <span>{formatAmount(receipt.deliveryFee)}</span>
            </div>
            <div className="receipt-grand-total">
              <strong>Total</strong>
              <strong>{formatAmount(receipt.totalAmount)}</strong>
            </div>
          </div>

        </article>

        <div className="receipt-history-actions">
          <button type="button" onClick={() => window.print()}>
            Print receipt
          </button>
          <button type="button" onClick={handleDownload}>
            Download receipt
          </button>
        </div>
      </section>
    </div>
  )
}
