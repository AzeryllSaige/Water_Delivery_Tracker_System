
import { Link } from 'react-router-dom'
import * as api from '../../services/api.js'
import { useEffect, useState } from 'react'
import StatusBar from '../../components/StatusBar.jsx'
import BottomNav from '../../components/BottomNav.jsx'
import Icon from '../../components/Icon.jsx'

export default function DeliveryHistory() {
  const [deliveries, setDeliveries] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let isMounted = true

    async function loadDeliveryHistory() {
      try {
        setLoading(true)
        setError('')

        const data = await api.getRiderCompletedOrders()

        if (isMounted) {
          setDeliveries(Array.isArray(data) ? data : [])
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Unable to load delivery history.')
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    loadDeliveryHistory()

    return () => {
      isMounted = false
    }
  }, [])

  // API format: "2 Gallons"
  const gallonsDelivered = deliveries.reduce((total, delivery) => {
    const match = String(delivery.items || '').match(/(\d+(?:\.\d+)?)\s*Gallons?/i)
    return total + (match ? Number(match[1]) : 0)
  }, 0)

  if (loading) {
    return (
      <div className="screen with-nav">
        <StatusBar />
        <div className="center-loading">
          <div className="spinner dark" />
        </div>
        <BottomNav />
      </div>
    )
  }

  return (
    <div className="screen with-nav">
      <StatusBar />

      <header className="history-header">
        <Link
          to="/rider/profile"
          className="history-back"
          aria-label="Back to profile"
        >
          <Icon name="chevron-left" size={20} color="#141a29" />
        </Link>
        <h1 className="profile-title">Delivery History</h1>
      </header>

      <main className="delivery-history-content">
        <section className="history-summary" aria-label="Delivery totals">
          <div>
            <span>Delivered</span>
            <strong>{gallonsDelivered} Gallons</strong>
          </div>
          <div>
            <span>Total jobs</span>
            <strong>{deliveries.length} Orders</strong>
          </div>
        </section>

        {error && (
          <div className="empty-state">
            <Icon name="alert-circle" size={40} color="#dc2626" />
            <p className="empty-text">Unable to load history</p>
            <p className="empty-sub">{error}</p>
          </div>
        )}

        {!error && deliveries.length === 0 && (
          <div className="empty-state">
            <Icon name="cart" size={48} color="#cbd5e1" />
            <p className="empty-text">No deliveries yet</p>
            <p className="empty-sub">
              Completed deliveries will appear here
            </p>
          </div>
        )}

        {!error && deliveries.length > 0 && (
          <div className="deliveries-list">
            {deliveries.map((delivery) => (
              <Link
                key={delivery.id}
                to={`/rider/job-details/${delivery.id}`}
                className="delivery-card"
              >
                <div className="delivery-header">
                  <h3 className="delivery-title">
                    #{delivery.id} · {delivery.customer}
                  </h3>
                  <span className="status-badge delivered">
                    Delivered
                  </span>
                </div>

                <p className="delivery-meta">
                  {delivery.date} · {delivery.location}
                </p>

                <p className="delivery-quantity">
                  Quantity: {delivery.items}
                </p>
              </Link>
            ))}
          </div>
        )}
      </main>

      <BottomNav />
    </div>
  )
}
