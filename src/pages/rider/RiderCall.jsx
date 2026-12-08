import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import StatusBar from '../../components/StatusBar.jsx'
import Icon from '../../components/Icon.jsx'
import * as api from '../../services/api.js'

/**
 * Shows the real customer for this order and a button that opens the phone's
 * dialer. (The previous version was a fake call screen with hard-coded data.)
 */
export default function RiderCall() {
  const { orderId } = useParams()
  const navigate = useNavigate()
  const [order, setOrder] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    api
      .getRiderOrderById(orderId)
      .then((data) => active && setOrder(data))
      .catch((err) => active && setError(err.message || 'Unable to load customer.'))

    return () => {
      active = false
    }
  }, [orderId])

  const phone = order?.phone || ''

  return (
    <div className="screen call-screen">
      <StatusBar />
      <main className="call-content">
        <p className="call-order-info">Order #{orderId} · Customer</p>

        <div className="call-avatar-rings">
          <div className="call-avatar-inner">
            <Icon name="phone" size={34} color="#083b55" />
          </div>
        </div>

        <h1 className="customer-name">{order?.customer || 'Customer'}</h1>
        <p className="customer-status">
          {error || phone || (order ? 'No phone number on file' : 'Loading...')}
        </p>

        {phone && (
          <a
            href={`tel:${phone}`}
            className="end-call-button"
            aria-label={`Call ${order?.customer || 'customer'}`}
            style={{ background: '#16a34a', textDecoration: 'none' }}
          >
            <Icon name="phone" size={22} color="#ffffff" />
          </a>
        )}
        {phone && <span className="end-call-label">Tap to call</span>}

        <button
          type="button"
          className="end-call-label"
          style={{ background: 'none', border: 0, marginTop: 24, cursor: 'pointer' }}
          onClick={() => navigate(`/rider/navigate/${orderId}`)}
        >
          Back to navigation
        </button>
      </main>
    </div>
  )
}
