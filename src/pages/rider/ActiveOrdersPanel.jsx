
import * as api from '../../services/api.js'
import { useEffect, useState } from 'react'
import Icon from '../../components/Icon.jsx'

export default function ActiveOrdersPanel({ onSelectOrder }) {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let isMounted = true
    let isFirstLoad = true

    async function loadOrders() {
      try {
        if (isFirstLoad && isMounted) {
          setLoading(true)
        }

        setError('')

        const data = await api.getRiderActiveOrders()

        if (isMounted) {
          setOrders(Array.isArray(data) ? data : [])
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Unable to load active orders.')
        }
      } finally {
        if (isMounted) {
          setLoading(false)
          isFirstLoad = false
        }
      }
    }

    loadOrders()

    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') {
        loadOrders()
      }
    }, 10000)

    return () => {
      isMounted = false
      clearInterval(interval)
    }
  }, [])

  if (loading) {
    return (
      <div className="center-loading">
        <div className="spinner dark" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="empty-state">
        <Icon name="alert-circle" size={40} color="#dc2626" />
        <p className="empty-text">Unable to load orders</p>
        <p className="empty-sub">{error}</p>
      </div>
    )
  }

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
          <button
            type="button"
            onClick={() => onSelectOrder(order)}
            className="job-card-link"
          >
            <div className="job-header">
              <h3 className="job-title">
                #{order.id} · {order.customer}
              </h3>

              <span className={`status-badge ${order.statusClass || ''}`}>
                {order.statusLabel || order.status}
              </span>
            </div>

            <p className="job-info">
              {order.location} · {order.items} · {order.time || order.date}
            </p>
          </button>

          {order.status === 'delivered' && (
            <div
              style={{
                padding: '10px 12px',
                marginTop: '8px',
                borderRadius: '8px',
                background: '#eff6ff',
                color: '#1d4ed8',
                fontSize: '12px',
              }}
            >
              <strong>Awaiting Customer Confirmation</strong>
              <p style={{ margin: '4px 0 0' }}>
                The customer must confirm receipt before this order
                moves to Completed.
              </p>
            </div>
          )}

          <div className="job-action">
            {order.status === 'out_for_delivery' ? (
              <button
                type="button"
                onClick={() => onSelectOrder(order)}
                className="btn-primary open-job-btn"
              >
                Open job
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onSelectOrder(order)}
                className="btn-outline"
              >
                View details
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
