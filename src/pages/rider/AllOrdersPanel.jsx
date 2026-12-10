
import * as api from '../../services/api.js'
import { useEffect, useState } from 'react'
import Icon from '../../components/Icon.jsx'

export default function AllOrdersPanel({ onSelectOrder }) {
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

        const data = await api.getRiderAllOrders()

        if (isMounted) {
          setOrders(Array.isArray(data) ? data : [])
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Unable to load your orders.')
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
        <p className="empty-text">No orders yet</p>
        <p className="empty-sub">
          Your assigned orders will appear here.
        </p>
      </div>
    )
  }

  return (
    <div className="orders-list">
      {orders.map((order) => {
        const isDelivered = order.status === 'delivered'
        const isCompleted = order.status === 'completed'
        const isCancelled = order.status === 'cancelled'

        return (
          <div
            key={order.id}
            className={`job-card ${order.status}`}
          >
            <button
              type="button"
              onClick={() => onSelectOrder(order)}
              className="job-card-link"
            >
              <div className="job-header">
                <h3
                  className={`job-title ${
                    isDelivered || isCompleted || isCancelled
                      ? 'muted'
                      : ''
                  }`}
                >
                  #{order.id} · {order.customer}
                </h3>

                <span className={`status-badge ${order.statusClass || ''}`}>
                  {order.statusLabel || order.status}
                </span>
              </div>

              <p
                className={`job-info ${
                  isDelivered || isCompleted || isCancelled
                    ? 'muted'
                    : ''
                }`}
              >
                {order.location} · {order.items} · {order.time || order.date}
              </p>
            </button>

            {isDelivered && (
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
                  The customer still needs to confirm receipt.
                </p>
              </div>
            )}

            {isCompleted && (
              <p
                style={{
                  marginTop: '8px',
                  color: '#059669',
                  fontSize: '12px',
                  fontWeight: 600,
                }}
              >
                <Icon name="check-circle" size={13} inline />
                {' '}Customer confirmed receipt
              </p>
            )}

            {!isCancelled && (
              <div className="job-action">
                <button
                  type="button"
                  onClick={() => onSelectOrder(order)}
                  className={
                    order.status === 'out_for_delivery'
                      ? 'btn-primary'
                      : 'btn-outline'
                  }
                >
                  {order.status === 'out_for_delivery'
                    ? 'Open job'
                    : 'View details'}
                </button>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
