import { useNavigate, useLocation } from 'react-router-dom';

export default function OrderSuccess() {
  const navigate = useNavigate();
  const location = useLocation();
  const stateOrder = location.state?.order;
  const orderId = stateOrder?.id || location.state?.orderId || '#AQ-48920';

  const orders = JSON.parse(localStorage.getItem('aquatrack_orders') || '[]');
  const order = stateOrder || orders.find(o => o.id === orderId) || {
    quantity: 2,
    gallons: 2,
    totalVolume: '2 Gallons',
    totalAmount: 50,
    paymentMethod: 'Cash on Delivery',
  };
  const quantity = order.quantity ?? order.gallons ?? 2;
  const totalVolume = order.totalVolume || `${order.totalGallons ?? quantity} Gallons`;
  const referenceDigits = String(order.gcashRef || '').replace(/\D/g, '').slice(0, 13);
  const formattedReference = referenceDigits
    ? [referenceDigits.slice(0, 4), referenceDigits.slice(4, 7), referenceDigits.slice(7, 10), referenceDigits.slice(10)]
      .filter(Boolean)
      .join(' ')
    : 'XXXX XXX XXX XXX';

  return (
    <div className="screen with-nav success-screen">
      <div className="success-content">
        <div className="success-icon">✓</div>
        <h1 className="success-title">Order Placed Successfully!</h1>
        <p className="success-sub">
          {order.paymentMethod === 'Cash on Delivery'
            ? "Your refill request is complete and the delivery team has been notified."
            : "Your refill request is in. We are checking your GCash payment, then the delivery team will be notified."}
        </p>

        <div className="order-details-card">
          <div className="detail-row header"><span>ORDER NUMBER</span> <span>{orderId}</span></div>
          <div className="detail-row"><span>Water refills</span> <span>{quantity}</span></div>
          <div className="detail-row"><span>Total volume</span> <span>{totalVolume}</span></div>
          <div className="detail-row"><span>Delivery schedule</span> <span>Today, 3:00 PM</span></div>
          <div className="detail-row"><span>Payment method</span> <span>{order.paymentMethod}</span></div>

          {order.paymentMethod === 'GCash' && (
            <>
              <div className="detail-row"><span>GCash ref. no.</span> <span>{formattedReference}</span></div>
              <div className="detail-row"><span>Payment status</span> <span className="status-pill">Paid</span></div>
            </>
          )}

          <div className="detail-row total"><span>{order.paymentMethod === 'GCash' ? 'Amount sent' : 'Total to pay'}</span> <span className="total-val">₱{order.totalAmount}</span></div>

          {order.paymentMethod === 'Cash on Delivery' && (
            <p className="payment-note">Please prepare ₱{order.totalAmount} in cash for the rider ({quantity} gallons × ₱25).</p>
          )}
        </div>

        <div className="success-actions">
          <button className="btn-done" onClick={() => navigate('/home')}>Done</button>
          <button className="btn-track" onClick={() => navigate('/orders', { state: { order, orderId } })}>Track Your Order</button>
          <button className="btn-another" onClick={() => navigate('/orders/new')}>Make Another Order</button>
        </div>
      </div>
    </div>
  );
}
