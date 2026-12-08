import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import StatusBar from '../../components/StatusBar.jsx'
import Icon from '../../components/Icon.jsx'
import * as api from '../../services/api.js'

const QUICK_MESSAGES = [
  "Hi, I'm on my way with your water delivery.",
  "I've arrived at your location.",
  "I can't find your address. Can you guide me?",
]

/**
 * Opens the phone's SMS app addressed to the real customer.
 * (The previous version was a local-only chat that never sent anything.)
 */
export default function RiderMessage() {
  const { orderId } = useParams()
  const [order, setOrder] = useState(null)
  const [draft, setDraft] = useState('')

  useEffect(() => {
    let active = true

    api
      .getRiderOrderById(orderId)
      .then((data) => active && setOrder(data))
      .catch(() => active && setOrder(null))

    return () => {
      active = false
    }
  }, [orderId])

  const phone = order?.phone || ''
  const smsHref = phone
    ? `sms:${phone}?body=${encodeURIComponent(draft)}`
    : undefined

  return (
    <div className="screen message-screen">
      <StatusBar />
      <header className="message-header">
        <Link to={`/rider/navigate/${orderId}`} className="message-back" aria-label="Back to navigation">
          <Icon name="chevron-left" size={20} color="#ffffff" />
        </Link>
        <div className="header-content">
          <span className="header-title">{order?.customer || 'Customer'}</span>
          <span className="header-subtitle">{phone || 'No phone number on file'}</span>
        </div>
        <Link to={`/rider/call/${orderId}`} className="message-call" aria-label="Call customer">
          <Icon name="phone" size={18} color="#ffffff" />
        </Link>
      </header>

      <div className="chat-messages">
        <p style={{ padding: '0 16px', color: '#64748b', fontSize: 14 }}>
          Pick a quick message or type your own, then tap send to open your SMS app.
        </p>

        {QUICK_MESSAGES.map((text) => (
          <button
            key={text}
            type="button"
            className="start-conversation"
            onClick={() => setDraft(text)}
          >
            {text}
          </button>
        ))}
      </div>

      <div className="message-input-area">
        <div className="input-container">
          <input
            type="text"
            placeholder="Type a message..."
            className="message-input"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            aria-label="Type a message"
          />
          <a
            href={smsHref}
            className="send-btn"
            aria-label="Send via SMS"
            aria-disabled={!phone || !draft.trim()}
            onClick={(event) => {
              if (!phone || !draft.trim()) event.preventDefault()
            }}
          >
            <Icon name="send" size={16} color="#0b7aad" />
          </a>
        </div>
      </div>
    </div>
  )
}
