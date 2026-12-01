import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import StatusBar from '../../components/StatusBar.jsx'
import Icon from '../../components/Icon.jsx'

export default function RiderMessage() {
  const { orderId } = useParams()
  const customerName = orderId === '1026' ? 'Clerick S.' : 'Ivan L.'
  const [messages, setMessages] = useState([])
  const [draft, setDraft] = useState('')

  const sendMessage = (event) => {
    event.preventDefault()
    const text = draft.trim()
    if (!text) return

    setMessages((current) => [...current, {
      id: Date.now(),
      type: 'rider',
      text,
      time: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
    }])
    setDraft('')
  }

  return (
    <div className="screen message-screen">
      <StatusBar />
      <header className="message-header">
        <Link to={`/rider/navigate/${orderId}`} className="message-back" aria-label="Back to navigation">
          <Icon name="chevron-left" size={20} color="#ffffff" />
        </Link>
        <div className="header-content">
          <span className="header-title">{customerName}</span>
          <span className="header-subtitle">Customer</span>
        </div>
        <Link to={`/rider/call/${orderId}`} className="message-call" aria-label="Call customer">
          <Icon name="phone" size={18} color="#ffffff" />
        </Link>
      </header>

      <div className="chat-messages">
        {messages.length === 0 ? (
          <button
            type="button"
            className="start-conversation"
            onClick={() => document.querySelector('.message-input')?.focus()}
          >
            Start conversation
          </button>
        ) : messages.map((msg) => (
          <div
            key={msg.id}
            className={`message-bubble ${msg.type === 'rider' ? 'rider-bubble' : 'customer-bubble'}`}
          >
            <span className="message-text">{msg.text}</span>
            <span className="message-time">{msg.time}</span>
          </div>
        ))}
      </div>

      <form className="message-input-area" onSubmit={sendMessage}>
        <div className="input-container">
          <input
            type="text"
            placeholder="Type a message..."
            className="message-input"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            aria-label="Type a message"
          />
          <button type="submit" className="send-btn" aria-label="Send message" disabled={!draft.trim()}>
            <Icon name="send" size={16} color="#0b7aad" />
          </button>
        </div>
      </form>
    </div>
  )
}