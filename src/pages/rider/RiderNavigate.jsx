import { useEffect, useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import StatusBar from '../../components/StatusBar.jsx'
import Icon from '../../components/Icon.jsx'
import ArgaoRouteMap from '../../components/ArgaoRouteMap.jsx'
import * as api from '../../services/api.js'

export default function RiderNavigate() {
  const { orderId } = useParams()
  const navigate = useNavigate()
  const [order, setOrder] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [mode, setMode] = useState('preview')

  useEffect(() => {
    let current = true
    api.getRiderOrder(orderId).then((result) => {
      if (!current) return
      if (!result) throw new Error('This order could not be found.')
      setOrder(result)
    }).catch((error) => {
      if (current) setLoadError(error.message || 'Unable to load this route.')
    })
    return () => { current = false }
  }, [orderId])

  const handleMarkDelivered = () => {
    navigate(`/rider/mark-delivered/${orderId}`)
  }

  if (loadError || !order) {
    return (
      <div className="screen navigate-screen">
        <StatusBar />
        {loadError
          ? <p className="form-error" role="alert">{loadError}</p>
          : <div className="center-loading"><div className="spinner dark" /></div>}
        <Link to="/rider/orders" className="link-bold">Back to orders</Link>
      </div>
    )
  }

  return (
    <div className="screen navigate-screen">
      <StatusBar />
      <header className="navigate-header">
        <Link to="/rider/orders" className="back-btn" aria-label="Back to orders">
          <Icon name="chevron-left" size={20} color="#fff" />
        </Link>
        <div className="navigate-heading">
          <h1 className="navigate-title">Navigation</h1>
          <span>Order #{order.id}</span>
        </div>
        <div className="header-actions">
          <Link to={`/rider/message/${orderId}`} className="action-link" aria-label="Message customer">
            <Icon name="message" size={19} color="#fff" />
          </Link>
          <Link to={`/rider/call/${orderId}`} className="action-link" aria-label="Call customer">
            <Icon name="phone" size={18} color="#fff" />
          </Link>
        </div>
      </header>
      <main className="navigation-map">
        <div className="navigation-map-tools" role="group" aria-label="Map mode">
          <button
            type="button"
            className={mode === 'preview' ? 'active' : ''}
            aria-pressed={mode === 'preview'}
            onClick={() => setMode('preview')}
          >
            Map Preview
          </button>
          <button
            type="button"
            className={mode === 'navigate' ? 'active' : ''}
            aria-pressed={mode === 'navigate'}
            onClick={() => setMode('navigate')}
          >
            Navigate Route
          </button>
        </div>
        <ArgaoRouteMap
          mode={mode}
          deliveryStatus={order.statusLabel || 'Out for delivery'}
          destinationCoordinates={order.destinationCoordinates}
        />
        <section className="navigation-card" aria-label="Current delivery">
          <div className="navigation-card-top">
            <div className="navigation-location">
              <strong>{order.location || 'Argao, Cebu'}</strong>
              <span>{order.address || 'Sample delivery destination · Argao, Cebu'}</span>
            </div>
          </div>
          {order.status === 'out_for_delivery' ? (
            <button className="btn-navigate" type="button" onClick={handleMarkDelivered}>
              Mark delivered
            </button>
          ) : (
            <button
              className={`btn-navigate ${order.status}`}
              type="button"
              disabled
            >
              {order.statusLabel}
            </button>
          )}
        </section>
      </main>
    </div>
  )
}