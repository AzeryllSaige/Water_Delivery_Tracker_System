
import { useEffect, useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import StatusBar from '../../components/StatusBar.jsx'
import Icon from '../../components/Icon.jsx'
import * as api from '../../services/api.js'
import DeliveryMap from '../../components/DeliveryMap.jsx'
import MapDirections from '../../components/MapDirections.jsx'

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
      <div className="screen navigate-screen rider-navigation-screen">
        <StatusBar />
        <div className="center-loading">
          <span className="spinner" />
        </div>
      </div>
    )
  }

  if (error || !order) {
    return (
      <div className="screen navigate-screen rider-navigation-screen">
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
    <div className="screen navigate-screen rider-navigation-screen">
      <StatusBar />

      <header className="navigate-header">
        <Link to="/rider/orders" className="back-btn">
          <img src={chevronLeftIcon} alt="Back" />
        </Link>

        <h1 className="navigate-title">Navigation</h1>

        <div className="header-actions">
          <a
            href={order.phone ? `sms:${order.phone}` : undefined}
            className="action-link"
            aria-label="Text customer"
            onClick={(event) => {
              if (!order.phone) event.preventDefault()
            }}
          >
            <img src={messageIcon} alt="Message" />
          </a>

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
        <div className="rider-real-map">
          <DeliveryMap
            address={order.location}
            latitude={order.latitude}
            longitude={order.longitude}
          />
          <MapDirections
            address={order.location}
            latitude={order.latitude}
            longitude={order.longitude}
          />
        </div>

        <section className="navigation-card" aria-label="Current delivery">
          <div className="navigation-card-heading">
            <div className="navigation-location">
              <span className="navigation-card-eyebrow">Delivering to</span>
              <strong>{order.customer}</strong>
            </div>
            <span className={`status-badge ${order.statusClass}`}>
              {order.statusLabel}
            </span>
          </div>

          <div className="navigation-card-details">
            <div className="navigation-detail-row">
              <span className="navigation-detail-label">Location</span>
              <span className="navigation-detail-value">{order.location}</span>
            </div>
            <div className="navigation-detail-row">
              <span className="navigation-detail-label">Order</span>
              <span className="navigation-detail-value">
                #{order.id} · {order.items}
              </span>
            </div>
            <div className="navigation-detail-row">
              <span className="navigation-detail-label">Phone</span>
              <span className="navigation-detail-value">
                {order.phone || 'Not provided'}
              </span>
            </div>
          </div>

          <div
            className={`navigation-card-actions ${
              order.status === 'out_for_delivery' ? 'multiple' : 'single'
            }`}
          >
            <button
              className="btn-navigate navigation-details-action"
              onClick={() => navigate(`/rider/job-details/${order.id}`)}
            >
              View order details
            </button>

            {order.status === 'out_for_delivery' && (
              <button
                className="btn-navigate navigation-mark-delivered-action"
                onClick={handleMarkDelivered}
              >
                Mark delivered
              </button>
            )}
          </div>
        </section>
      </main>
    </div>
  )
}
