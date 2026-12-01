import * as api from '../../services/api.js'
import { useEffect, useState } from 'react'
import Icon from '../../components/Icon.jsx'

export default function ActiveOrdersPanel({ onSelectOrder }) {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    let current = true
    api.getRiderActiveOrders().then((data) => {
      if (current) setOrders(data)
    }).catch((error) => {
      if (current) setLoadError(error.message || 'Unable to load active orders.')
    }).finally(() => {
      if (current) setLoading(false)
    })
    return () => { current = false }
  }, [])

  if (loading) {
    return (
      <div className="center-loading">
        <div className="spinner dark" />
      </div>
    )
  }

  if (loadError) return <p className="form-error" role="alert">{loadError}</p>

  if (orders.length === 0) {
    return (
      <div className="empty-state">
        <Icon name="cart" size={48} color="#cbd5e1" />
        <p className="empty-text">No active orders</p>
        <p className="empty-sub">You're all caught up!</p>
      </div>
    )
  }

  return (
    <div className="orders-list">
      {orders.map((order) => (
        <div key={order.id} className="job-card">
          <button type="button" onClick={() => onSelectOrder(order)} className="job-card-link">
            <div className="job-header">
              <h3 className="job-title">#{order.id} · {order.customer}</h3>
              <span className={`status-badge ${order.statusClass}`}>
                {order.statusLabel}
              </span>
            </div>
            <p className="job-info">
              {order.location} · {order.items} · {order.time || order.date}
            </p>
          </button>
          {order.status !== 'delivered' && (
            <div className="job-action">
              {order.status === 'out_for_delivery' ? (
                <button type="button" onClick={() => onSelectOrder(order)} className="btn-primary open-job-btn">
                  Open job
                </button>
              ) : (
                <button type="button" onClick={() => onSelectOrder(order)} className="btn-outline">
                  View details
                </button>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}