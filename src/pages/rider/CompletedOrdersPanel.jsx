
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

    async function loadCompletedOrders() {
      try {
        setLoading(true)
        setError('')

        const data = await api.getRiderCompletedOrders()

        if (isMounted) {
          setOrders(Array.isArray(data) ? data : [])
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Unable to load completed orders.')
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    loadCompletedOrders()

    return () => {
      isMounted = false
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
          Completed deliveries will appear here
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

            <span className="status-badge delivered">
              Delivered
            </span>
          </div>

          <p className="job-info muted">
            {order.location} · {order.items} · {order.date}
          </p>
        </Link>
      ))}
    </div>
  )
}
