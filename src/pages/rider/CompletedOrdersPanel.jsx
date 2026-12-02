import { Link } from 'react-router-dom'
import * as api from '../../services/api.js'
import { useEffect, useState } from 'react'
import Icon from '../../components/Icon.jsx'

export default function CompletedOrdersPanel() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    let current = true
    api.getRiderCompletedOrders().then((data) => {
      if (current) setOrders(data)
    }).catch((error) => {
      if (current) setLoadError(error.message || 'Unable to load completed orders.')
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
        <Icon name="check" size={48} color="#cbd5e1" />
        <p className="empty-text">No completed orders</p>
        <p className="empty-sub">Completed deliveries will appear here</p>
      </div>
    )
  }

  return (
    <div className="orders-list">
      {orders.map((order) => (
        <Link key={order.id} to={`/rider/job-details/${order.id}`} className="job-card completed">
          <div className="job-header">
            <h3 className="job-title muted">#{order.id} · {order.customer}</h3>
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