import { useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import AdminOrderStatusBadge from '../components/AdminOrderStatusBadge.jsx'
import { formatAdminAmount, useAdminOrders } from '../context/AdminOrdersContext.jsx'

const statusOptions = [
  { status: 'Preparing', description: 'Order is being prepared by the restaurant.', icon: 'clock' },
  { status: 'Out for Delivery', description: 'Rider is on the way to deliver the order.', icon: 'bike' },
  { status: 'Delivered', description: 'Order has been successfully delivered.', icon: 'check' },
]

function OrderTimeline({ status, dateLabel }) {
  const receivedDate = dateLabel.replace(', 2025', '')
  const steps = status === 'Cancelled'
    ? [
      { title: 'Order Received', description: receivedDate, state: 'done' },
      { title: 'Preparing', description: 'Apr 24 • 3:30 PM', state: 'done' },
      { title: 'Cancelled', description: 'Final step • Apr 24, 3:45 PM', state: 'cancelled' },
      { title: 'Delivered', description: 'Not applicable', state: 'not-applicable' },
    ]
    : [
      { title: 'Order Received', description: receivedDate, state: 'done' },
      {
        title: 'Preparing',
        description: status === 'Preparing' ? 'Current Step' : ['Out for Delivery', 'Delivered'].includes(status) ? 'Current Step' : 'Pending',
        state: status === 'Preparing' ? 'current' : ['Out for Delivery', 'Delivered'].includes(status) ? 'done' : 'pending',
      },
      {
        title: 'Out for Delivery',
        description: status === 'Out for Delivery' || status === 'Delivered' ? 'On the way' : 'Pending',
        state: status === 'Out for Delivery' ? 'current' : status === 'Delivered' ? 'done' : 'pending',
      },
      {
        title: 'Delivered',
        description: status === 'Delivered' ? 'Received' : 'Pending',
        state: status === 'Delivered' ? 'done' : 'pending',
      },
    ]

  return (
    <section className="admin-detail-card admin-progress-card">
      <h2>Order Progress</h2>
      <div className="admin-timeline">
        {steps.map((step, index) => {
          const isDone = step.state === 'done'
          return (
            <div className={`admin-timeline-row ${step.state}`} key={step.title}>
              <div className="admin-timeline-track">
                <span className="admin-timeline-node">
                  {isDone ? <Icon name="check" size={12} color="#FFFFFF" strokeWidth={3} /> : step.state === 'current' ? <span /> : step.state === 'cancelled' ? <span className="admin-cancelled-x">×</span> : null}
                </span>
                {index < steps.length - 1 && <span className={`admin-timeline-line${isDone ? ' done' : ''}`} />}
              </div>
              <div className="admin-timeline-copy">
                <strong>{step.title}</strong>
                <span>{step.description}</span>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}

function UpdateStatusSheet({ order, onClose, onUpdate }) {
  const currentStatus = statusOptions.some((option) => option.status === order.status) ? order.status : 'Preparing'
  const [selectedStatus, setSelectedStatus] = useState(currentStatus)

  return (
    <div className="admin-status-overlay" onClick={onClose}>
      <section
        className="admin-status-sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-status-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="admin-sheet-handle" />
        <header className="admin-sheet-header">
          <span className="admin-sheet-icon"><Icon name="truck" size={19} color="#0B6E99" /></span>
          <div>
            <h2 id="admin-status-title">Update Order Status</h2>
            <p>Change the status of #{order.id} and keep your customer informed.</p>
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
            >
              <span className="admin-status-option-icon"><Icon name={option.icon} size={16} /></span>
              <span className="admin-status-option-copy">
                <strong>{option.status}</strong>
                <span>{option.description}</span>
              </span>
              <span className={`admin-radio${selectedStatus === option.status ? ' checked' : ''}`} />
            </button>
          ))}
        </div>
        <button className="admin-update-submit" onClick={() => onUpdate(selectedStatus)}>Update Status</button>
      </section>
    </div>
  )
}

export default function AdminOrderDetails() {
  const navigate = useNavigate()
  const location = useLocation()
  const { orderId } = useParams()
  const { orders, updateOrderStatus } = useAdminOrders()
  const returnTo = location.state?.returnTo || '/admin/orders'
  const order = orders.find((entry) => entry.id === orderId)
  const [isStatusSheetOpen, setStatusSheetOpen] = useState(false)

  if (!order) {
    return (
      <div className="screen with-nav admin-screen">
        <div className="admin-missing-order">
          <h1>Order not found</h1>
          <button className="admin-outline-btn" onClick={() => navigate(returnTo)}>Back to Orders</button>
        </div>
      </div>
    )
  }

  const handleUpdateStatus = (status) => {
    updateOrderStatus(order.id, status)
    setStatusSheetOpen(false)
  }
  const isFinalized = order.status === 'Delivered' || order.status === 'Cancelled'
  const detailStatusLabel = order.status === 'Out for Delivery' ? 'Out for delivery' : order.status

  return (
    <div className="screen with-nav admin-screen admin-detail-screen">
      <header className="admin-detail-header">
        <button className="admin-back-btn" onClick={() => navigate(returnTo)} aria-label="Back to orders">
          <Icon name="arrow-left" size={19} color="#0B6E99" />
        </button>
        <div className="admin-detail-title">
          <h1>Order Details</h1>
          <p>Order #{order.id}</p>
        </div>
        <AdminOrderStatusBadge status={detailStatusLabel} />
      </header>

      {order.status === 'Cancelled' && (
        <section className="admin-cancelled-alert" role="status">
          <span className="admin-cancelled-alert-icon">×</span>
          <div>
            <strong>This order has been cancelled</strong>
            <p>Cancelled on {order.cancelledAt || 'Apr 24, 2025 • 3:45 PM'}. Your customer has been notified of the update.</p>
          </div>
        </section>
      )}

      <section className="admin-detail-card admin-meta-card">
        <div className="admin-meta-top">
          <span><Icon name="calendar" size={14} /> {order.dateLabel}</span>
          <strong>{formatAdminAmount(order.totalAmount)} <small>Total</small></strong>
        </div>
        <div className="admin-meta-bottom">
          <div><span>DISTANCE</span><strong><Icon name="map-pin" size={12} /> {order.distanceKm.toFixed(1)} km away</strong></div>
          <div><span>RIDER ASSIGNED</span><strong><Icon name="user" size={12} /> {order.rider || 'Not Assigned'}</strong></div>
        </div>
      </section>

      <section className="admin-detail-card admin-items-card">
        <div className="admin-detail-card-heading">
          <h2>Order Items</h2>
          <div className="admin-items-heading-right">
            <span>{order.itemCount} {order.itemCount === 1 ? 'Item' : 'Items'}</span>
            <span className="admin-items-edit">Edit</span>
          </div>
        </div>
        <div className="admin-items-list">
          {order.items.map((entry, index) => (
            <div className="admin-item-row" key={`${entry.name}-${index}`}>
              <span className="admin-item-icon"><Icon name="droplet" size={17} color="#0B6E99" /></span>
              <span className="admin-item-copy">
                <strong>{entry.name}</strong>
                <span>{entry.description}</span>
              </span>
              <strong className="admin-item-price">{formatAdminAmount(entry.amount)}</strong>
              <Icon name="chevron-right" size={13} color="#94A3B8" />
            </div>
          ))}
        </div>
      </section>

      <section className="admin-detail-card admin-delivery-card">
        <h2>Delivery Information</h2>
        <div className="admin-delivery-row"><Icon name="user" size={15} /><strong>{order.deliveryInfo.name}</strong></div>
        <div className="admin-delivery-row"><Icon name="phone" size={15} /><span>{order.deliveryInfo.phone}</span></div>
        <div className="admin-delivery-row address"><Icon name="map-pin" size={15} /><span>{order.deliveryInfo.address}</span></div>
      </section>

      <OrderTimeline status={order.status} dateLabel={order.dateLabel} />

      <button
        className="admin-outline-btn admin-open-status"
        onClick={() => isFinalized ? navigate(returnTo) : setStatusSheetOpen(true)}
      >
        {isFinalized ? 'Back' : 'Update Status'}
      </button>

      {isStatusSheetOpen && (
        <UpdateStatusSheet
          order={order}
          onClose={() => setStatusSheetOpen(false)}
          onUpdate={handleUpdateStatus}
        />
      )}
    </div>
  )
}
