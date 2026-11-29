import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../components/Icon.jsx';

export default function NewOrder() {
  const navigate = useNavigate();
  const [gallons, setGallons] = useState(14);
  const [paymentMethod, setPaymentMethod] = useState('Cash on Delivery');
  const [gcashRef, setGcashRef] = useState('');
  const [referenceError, setReferenceError] = useState('');
  const [copyStatus, setCopyStatus] = useState('');

  const pricePerGallon = 25;
  const totalAmount = gallons * pricePerGallon;
  const paymentNumber = '09XX XXX XXXX';

  const handleCopyNumber = async () => {
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error('Clipboard access is unavailable in this browser.');
      }
      await navigator.clipboard.writeText(paymentNumber);
      setCopyStatus('Copied!');
    } catch (error) {
      setCopyStatus(error instanceof Error ? `Could not copy: ${error.message}` : 'Could not copy the number.');
    }
  };

  const handlePlaceOrder = () => {
    if (paymentMethod === 'GCash' && !/^\d{13}$/.test(gcashRef)) {
      setReferenceError('Enter a valid 13-digit GCash reference number.');
      return;
    }

    const newOrder = {
      id: `#AQ-${Math.floor(10000 + Math.random() * 90000)}`,
      quantity: gallons,
      gallons,
      totalGallons: gallons,
      totalVolume: `${gallons} Gallons`,
      totalAmount,
      paymentMethod,
      gcashRef: paymentMethod === 'GCash' ? gcashRef : null,
      date: new Date().toLocaleDateString(),
      status: 'Processing'
    };

    const orders = JSON.parse(localStorage.getItem('aquatrack_orders') || '[]');
    orders.push(newOrder);
    localStorage.setItem('aquatrack_orders', JSON.stringify(orders));

    navigate('/order-success', { state: { order: newOrder, orderId: newOrder.id } });
  };

  return (
    <div className="screen with-nav new-order-screen">
      <div className="new-order-content">
        <h1 className="new-order-title">New Order</h1>
        <p className="new-order-subtitle">Choose how many gallons you need.</p>

        {/* Quantity Card */}
        <div className="order-card">
          <label className="order-label">Refill Quantity</label>
          <div className="qty-control">
            <button
              type="button"
              className="qty-btn qty-btn-minus"
              onClick={() => setGallons((value) => Math.max(2, value - 1))}
              disabled={gallons === 2}
              aria-label="Decrease refill quantity"
            >
              -
            </button>
            <div className="qty-display">
              <strong>{gallons}</strong>
              <span>Gallons</span>
            </div>
            <button
              type="button"
              className="qty-btn qty-btn-plus"
              onClick={() => setGallons((value) => Math.min(25, value + 1))}
              disabled={gallons === 25}
              aria-label="Increase refill quantity"
            >
              +
            </button>
          </div>
          <input
            type="range"
            min="2"
            max="25"
            step="1"
            value={gallons}
            aria-label="Refill quantity in gallons"
            onChange={(e) => setGallons(Number(e.target.value))}
            className="qty-slider"
          />
          <div className="qty-ticks">
            <span>2</span>
            <span>5</span>
            <span>10</span>
            <span>15</span>
            <span>25</span>
          </div>
        </div>

        {/* Order Summary */}
        <div className="order-card summary-card">
          <h2 className="summary-title">Order Summary</h2>
          <div className="summary-row"><span>Water refills</span> <span>{gallons}</span></div>
          <div className="summary-row"><span>Total volume</span> <span>{gallons} Gallons</span></div>
          <div className="summary-row"><span>Estimated delivery</span> <span>60-90 mins</span></div>
          <div className="summary-row total-row">
            <span>Total Payment ({gallons} × ₱25)</span>
            <span className="total-amount">₱{totalAmount}</span>
          </div>
        </div>

        {/* Payment Method */}
        <h2 className="section-title">Payment Method</h2>
        <div className="payment-options">
          {['Cash on Delivery', 'GCash'].map((method) => {
            const isSelected = paymentMethod === method;
            const isGcashSelected = method === 'GCash' && isSelected;
            return (
              <div key={method} className={`payment-choice-group ${isGcashSelected ? 'gcash-selected' : ''}`}>
                <button
                  type="button"
                  className={`payment-option ${isSelected ? 'active' : ''}`}
                  onClick={() => setPaymentMethod(method)}
                  aria-pressed={isSelected}
                >
                  <span className="payment-left">
                    <Icon name={method === 'GCash' ? 'wallet' : 'truck'} size={20} color="#0B6E99" />
                    <span>
                      <span className="pay-title">{method}</span>
                      <span className="pay-sub">{method === 'GCash' ? 'Pay online via your GCash wallet' : 'Pay when your water arrives'}</span>
                    </span>
                  </span>
                  <span className={`radio-circle ${isSelected ? 'selected' : ''}`} aria-hidden="true" />
                </button>

                {method === 'GCash' && isSelected && (
                  <div className="gcash-details">
                    <div className="qr-box">QR CODE</div>
                    <div className="gcash-info">
                      <div>Send payment to</div>
                      <div className="station-name">[STATION NAME]</div>
                      <div>{paymentNumber}</div>
                      <button type="button" className="copy-btn" onClick={handleCopyNumber}>
                        {copyStatus === 'Copied!' ? 'Copied!' : 'Copy number'}
                      </button>
                      {copyStatus && <span className="gcash-copy-status" role="status">{copyStatus}</span>}
                    </div>
                    <div className="amount-row">
                      <span>Amount to send</span>
                      <span className="bold">₱{totalAmount}</span>
                    </div>
                    <label className="gcash-ref-label" htmlFor="gcash-reference">GCash reference no.</label>
                    <input
                      id="gcash-reference"
                      className="ref-input"
                      placeholder="13-digit number from your receipt"
                      value={gcashRef}
                      maxLength={13}
                      inputMode="numeric"
                      pattern="[0-9]{13}"
                      onChange={(e) => {
                        setGcashRef(e.target.value.replace(/\D/g, '').slice(0, 13));
                        setReferenceError('');
                      }}
                    />
                    {referenceError && <p className="gcash-ref-error" role="alert">{referenceError}</p>}
                    <p className="gcash-steps">
                      1. Open GCash and send ₱{totalAmount} to the number above.<br />
                      2. Enter the reference number from your receipt.<br />
                      3. Place your order. We confirm payment before delivery.
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <button className="place-order-btn" onClick={handlePlaceOrder}>
          Place Order
        </button>
      </div>
    </div>
  );
}
