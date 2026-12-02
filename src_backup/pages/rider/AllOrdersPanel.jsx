import * as api from '../../services/api.js'
import { useEffect, useState } from 'react'
import Icon from '../../components/Icon.jsx'

export default function AllOrdersPanel({ onSelectOrder }) {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.getRiderAllOrders().then((data) => {
      setOrders(data)
      setLoading(false)
    })
  }, [])

  if (loading) {
    return (
      <div className="center-loading">
        <div className="spinner dark" />
      </div>
    )
  }

  if (orders.length === 0) {
    return (
      <div className="empty-state">
        <Icon name="cart" size={48} color="#cbd5e1" />
        <p className="empty-text">No orders yet</p>
        <p className="empty-sub">Your assigned orders will appear here</p>
      </div>
    )
  }

  return (
    <div className="orders-list">
      {orders.map((order) => (
        <div key={order.id} className={`job-card ${order.status}`}>
          <button type="button" onClick={() => onSelectOrder(order)} className="job-card-link">
            <div className="job-header">
              <h3 className={`job-title ${order.status === 'delivered' ? 'muted' : ''}`}>
                #{order.id} · {order.customer}
              </h3>
              <span className={`status-badge ${order.statusClass}`}>
                {order.statusLabel}
              </span>
            </div>
            <p className={`job-info ${order.status === 'delivered' ? 'muted' : ''}`}>
              {order.location} · {order.items} · {order.time || order.date}
            </p>
          </button>
          {order.status !== 'delivered' && (
            <div className="job-action">
              <button
                type="button"
                onClick={() => onSelectOrder(order)}
                className={order.status === 'out_for_delivery' ? 'btn-primary' : 'btn-outline'}
              >
                {order.status === 'out_for_delivery' ? (
                  'Open job'
                ) : (
                  'View details'
                )}
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}