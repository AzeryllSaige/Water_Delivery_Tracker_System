import { Link } from 'react-router-dom'
import * as api from '../../services/api.js'
import { useEffect, useState } from 'react'
import StatusBar from '../../components/StatusBar.jsx'
import BottomNav from '../../components/BottomNav.jsx'
import Icon from '../../components/Icon.jsx'

export default function DeliveryHistory() {
  const [deliveries, setDeliveries] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    let current = true
    api.getRiderDeliveryHistory().then((data) => {
      if (current) setDeliveries(data)
    }).catch((error) => {
      if (current) setLoadError(error.message || 'Unable to load delivery history.')
    }).finally(() => {
      if (current) setLoading(false)
    })
    return () => { current = false }
  }, [])

  if (loading) {
    return (
      <div className="screen with-nav rider-panel-screen delivery-history-screen">
        <StatusBar />
        <div className="center-loading">
          <div className="spinner dark" />
        </div>
        <BottomNav />
      </div>
    )
  }

  if (loadError) {
    return (
      <div className="screen with-nav rider-panel-screen delivery-history-screen">
        <StatusBar />
        <p className="form-error" role="alert">{loadError}</p>
        <BottomNav />
      </div>
    )
  }

  return (
    <div className="screen with-nav rider-panel-screen delivery-history-screen">
      <StatusBar />

      {/* Header */}
      <header className="history-header">
        <Link to="/rider/profile" className="history-back" aria-label="Back to profile">
          <Icon name="chevron-left" size={20} />
        </Link>
        <h1 className="profile-title">Delivery History</h1>
      </header>

      {/* Delivery History List */}
      <main className="delivery-history-content">
        <section className="history-summary" aria-label="Delivery totals">
          <div><span>Delivered</span><strong>203 Gallons</strong></div>
          <div><span>Total jobs</span><strong>187 Orders</strong></div>
        </section>
        {deliveries.length === 0 ? (
          <div className="empty-state">
            <Icon name="cart" size={48} color="#cbd5e1" />
            <p className="empty-text">No deliveries yet</p>
            <p className="empty-sub">Completed deliveries will appear here</p>
          </div>
        ) : (
          <div className="deliveries-list">
            {deliveries.map((delivery) => (
              <Link key={delivery.id} to={`/rider/job-details/${delivery.id}`} className="delivery-card">
                <div className="delivery-header">
                  <h3 className="delivery-title">#{delivery.id} · {delivery.customer}</h3>
                  <span className="status-badge delivered">Delivered</span>
                </div>
                <p className="delivery-meta">
                  {delivery.date} · {delivery.location}
                </p>
                <p className="delivery-quantity">Quantity: {delivery.items}</p>
              </Link>
            ))}
          </div>
        )}
      </main>

      <BottomNav />
    </div>
  )
}