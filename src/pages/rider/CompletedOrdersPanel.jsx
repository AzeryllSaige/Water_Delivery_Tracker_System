
import { Link } from 'react-router-dom'
import * as api from '../../services/api.js'
import { useEffect, useState } from 'react'
import Icon from '../../components/Icon.jsx'

export default function CompletedOrdersPanel() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let isMounted = true
    let isFirstLoad = true

    async function loadCompletedOrders() {
      try {
        if (isFirstLoad && isMounted) {
          setLoading(true)
        }

        setError('')

        const data = await api.getRiderCompletedOrders()

        if (isMounted) {
          const completedOrders = Array.isArray(data) ? data : []

          setOrders(
            completedOrders.filter(
              (order) => order.status === 'completed'
            )
          )
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Unable to load completed orders.')
        }
      } finally {
        if (isMounted) {
          setLoading(false)
          isFirstLoad = false
        }
      }
    }

    loadCompletedOrders()

    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') {
        loadCompletedOrders()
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
        <p className="empty-text">Unable to load completed orders</p>
        <p className="empty-sub">{error}</p>
      </div>
    )
  }

  if (orders.length === 0) {
    return (
      <div className="empty-state">
        <Icon name="check" size={48} color="#cbd5e1" />
        <p className="empty-text">No completed orders</p>
        <p className="empty-sub">
          Customer-confirmed deliveries will appear here.
        </p>
      </div>
    )
  }

  return (
    <div className="orders-list">
      {orders.map((order) => (
        <Link
          key={order.id}
          to={`/rider/job-details/${order.id}`}
          className="job-card completed"
        >
          <div className="job-header">
            <h3 className="job-title muted">
              #{order.id} · {order.customer}
            </h3>

            <span className="status-badge completed">
              Completed
            </span>
          </div>

          <p className="job-info muted">
            {order.location} · {order.items} · {order.date}
          </p>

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
        </Link>
      ))}
    </div>
  )
}
