
import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import ReceiptView from '../components/ReceiptView.jsx';
import { mapOrderToReceipt } from '../services/api.js';

export default function OrderSuccess() {
  const navigate = useNavigate();
  const location = useLocation();
  const [receiptOpen, setReceiptOpen] = useState(false);

  const order = location.state?.order || {};
  const rawOrderId = order.id || order.orderId || location.state?.orderId;
  const receipt = rawOrderId
    ? mapOrderToReceipt({ ...order, orderId: rawOrderId })
    : null;

  const orderId = rawOrderId
    ? String(rawOrderId).startsWith('#AQ-')
      ? rawOrderId
      : `#AQ-${rawOrderId}`
    : 'Order confirmed';

  const quantity = order.quantity ?? order.gallons ?? 2;

  const totalAmount = Number(order.totalAmount ?? 0);

  const paymentMethod =
    order.paymentMethod === 'Cash'
      ? 'Cash on Delivery'
      : order.paymentMethod || 'Cash on Delivery';

  const totalVolume =
    order.totalVolume || `${quantity} Gallons`;

  const orderType = order.orderType || 'Delivery';

  const orderStatus = order.status || 'Pending';

  const formattedAmount = totalAmount.toLocaleString('en-PH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  return (
    <div className="screen with-nav success-screen">
      <div className="success-content">

        {/* Success Icon */}
        <div className="success-icon">✓</div>

        <h1 className="success-title">
          Order Placed Successfully!
        </h1>

        <p className="success-sub">
          Your refill request has been saved successfully.
          Our delivery team will process your order soon.
        </p>

        {/* Order Details */}
        <div className="order-details-card">

          <div className="detail-row header">
            <span>ORDER NUMBER</span>
            <span>{orderId}</span>
          </div>

          <div className="detail-row">
            <span>Water refills</span>
            <span>{quantity} gallons</span>
          </div>

          <div className="detail-row">
            <span>Total volume</span>
            <span>{totalVolume}</span>
          </div>

          <div className="detail-row">
            <span>Order type</span>
            <span>{orderType}</span>
          </div>

          {orderType === 'Delivery' && order.address && (
            <div className="detail-row">
              <span>Delivery address</span>
              <span>{order.address}</span>
            </div>
          )}

          <div className="detail-row">
            <span>Delivery schedule</span>
            <span>To be confirmed</span>
          </div>

          <div className="detail-row">
            <span>Payment method</span>
            <span>{paymentMethod}</span>
          </div>

          <div className="detail-row">
            <span>Order status</span>
            <span className="status-pill">{orderStatus}</span>
          </div>

          <div className="detail-row total">
            <span>Total to pay</span>
            <span className="total-val">
              ₱{formattedAmount}
            </span>
          </div>

          {paymentMethod === 'Cash on Delivery' && (
            <p className="payment-note">
              Please prepare ₱{formattedAmount} for your order.
              Payment will be collected by the rider upon delivery.
            </p>
          )}

        </div>

        {/* Buttons */}
        <div className="success-actions">

          <button
            className="btn-done"
            onClick={() => navigate('/home')}
          >
            Done
          </button>

          <button
            className="btn-track"
            type="button"
            onClick={() =>
              navigate('/orders', {
                state: {
                  order,
                  orderId: rawOrderId,
                },
              })
            }
          >
            Track Your Order
          </button>

          {receipt && (
            <button
              className="btn-track"
              type="button"
              onClick={() => setReceiptOpen(true)}
            >
              View Receipt
            </button>
          )}

          <button
            className="btn-another"
            type="button"
            onClick={() => navigate('/orders/new')}
          >
            Make Another Order
          </button>

        </div>
      </div>
      {receiptOpen && receipt && (
        <ReceiptView
          receipt={receipt}
          onClose={() => setReceiptOpen(false)}
        />
      )}
    </div>
  );
}
