
import { useEffect, useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import StatusBar from '../../components/StatusBar.jsx'
import Icon from '../../components/Icon.jsx'
import * as api from '../../services/api.js'

import mapPreview from '../../assets/rider-map/map-preview.png'
import riderPin from '../../assets/rider-map/rider-pin.svg'
import destinationPin from '../../assets/rider-map/destination-pin.svg'
import routeSegment1 from '../../assets/rider-map/route-segment1.svg'
import routeSegment2 from '../../assets/rider-map/route-segment2.svg'
import routeSegment3 from '../../assets/rider-map/route-segment3.svg'
import routeGlow1 from '../../assets/rider-map/route-glow1.svg'
import routeGlow2 from '../../assets/rider-map/route-glow2.svg'
import routeGlow3 from '../../assets/rider-map/route-glow3.svg'
import chevronLeftIcon from '../../assets/rider-map/chevron-left.svg'
import messageIcon from '../../assets/rider-map/message-square.svg'
import phoneIcon from '../../assets/rider-map/phone.svg'

export default function RiderNavigate() {
  const { orderId } = useParams()
  const navigate = useNavigate()

  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let isMounted = true

    const loadOrder = async () => {
      try {
        setLoading(true)
        setError('')

        const data = await api.getRiderOrderById(orderId)

        if (isMounted) {
          setOrder(data)
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Unable to load delivery information.')
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    loadOrder()

    return () => {
      isMounted = false
    }
  }, [orderId])

  const handleMarkDelivered = () => {
    navigate(`/rider/mark-delivered/${orderId}`)
  }

  if (loading) {
    return (
      <div className="screen navigate-screen">
        <StatusBar />
        <div className="center-loading">
          <span className="spinner" />
        </div>
      </div>
    )
  }

  if (error || !order) {
    return (
      <div className="screen navigate-screen">
        <StatusBar />

        <header className="navigate-header">
          <Link to="/rider/orders" className="back-btn">
            <img src={chevronLeftIcon} alt="Back" />
          </Link>
          <h1 className="navigate-title">Navigation</h1>
        </header>

        <div className="empty-state">
          <Icon name="alert-circle" size={42} color="#ef4444" />
          <p className="empty-text">
            {error || 'Order not found.'}
          </p>
          <Link to="/rider/orders" className="btn-back-to-orders">
            Back to Orders
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="screen navigate-screen">
      <StatusBar />

      <header className="navigate-header">
        <Link to="/rider/orders" className="back-btn">
          <img src={chevronLeftIcon} alt="Back" />
        </Link>

        <h1 className="navigate-title">Navigation</h1>

        <div className="header-actions">
          <Link to={`/rider/message/${orderId}`} className="action-link">
            <img src={messageIcon} alt="Message" />
          </Link>

          <a
            href={order.phone ? `tel:${order.phone}` : undefined}
            className="action-link"
            aria-label="Call customer"
            onClick={(event) => {
              if (!order.phone) event.preventDefault()
            }}
          >
            <img src={phoneIcon} alt="Call" />
          </a>
        </div>
      </header>

      <main className="navigation-map">
        <img
          src={mapPreview}
          alt="Illustrative route map"
          className="route-map-image"
        />

        <div className="navigation-route" aria-hidden="true">
          <img className="route-glow navigate-glow-1" src={routeGlow1} alt="" />
          <img className="route-glow navigate-glow-2" src={routeGlow2} alt="" />
          <img className="route-glow navigate-glow-3" src={routeGlow3} alt="" />

          <img className="route-line-segment navigate-segment-1" src={routeSegment1} alt="" />
          <img className="route-line-segment navigate-segment-2" src={routeSegment2} alt="" />
          <img className="route-line-segment navigate-segment-3" src={routeSegment3} alt="" />
        </div>

        <img className="map-rider-pin" src={riderPin} alt="Rider location marker" />
        <img className="map-destination-pin" src={destinationPin} alt="Delivery destination marker" />

        <section className="navigation-card" aria-label="Current delivery">
          <div className="navigation-card-top">
            <div className="navigation-location">
              <strong>{order.customer}</strong>
              <span>{order.location}</span>
              <small>{order.items} · Order #{order.id}</small>
              <small>{order.phone || 'No customer phone number'}</small>
            </div>
          </div>

          <div className="navigation-order-status">
            Status: {order.statusLabel}
          </div>

          <button
            className="btn-navigate"
            onClick={() => navigate(`/rider/job-details/${order.id}`)}
          >
            View order details
          </button>

          {order.status === 'out_for_delivery' && (
            <button
              className="btn-navigate"
              onClick={handleMarkDelivered}
            >
              Mark delivered
            </button>
          )}
        </section>
      </main>
    </div>
  )
}
