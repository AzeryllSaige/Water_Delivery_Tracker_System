
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import * as api from '../services/api.js'
import './OrderChat.css'

function getValue(object, ...keys) {
  for (const key of keys) {
    if (object?.[key] !== undefined && object?.[key] !== null) {
      return object[key]
    }
  }

  return undefined
}

function formatTime(value) {
  if (!value) return ''

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return ''

  return date.toLocaleTimeString('en-PH', {
    hour: 'numeric',
    minute: '2-digit',
  })
}

function normalizeMessages(messages) {
  const list = Array.isArray(messages)
    ? messages
    : Array.isArray(messages?.data)
      ? messages.data
      : []

  return list
}

export default function OrderChat({ currentRole = 'Customer' }) {
  const { orderId } = useParams()

  const [messages, setMessages] = useState([])
  const [draft, setDraft] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [connectionState, setConnectionState] = useState('connecting')
  const [error, setError] = useState('')

  const connectionRef = useRef(null)
  const bottomRef = useRef(null)

  const isCustomer = currentRole.toLowerCase() === 'customer'
  const otherPerson = isCustomer ? 'Rider' : 'Customer'
  const backPath = isCustomer ? '/messages' : '/rider/messages'

  const addMessage = useCallback((message) => {
    if (!message) return

    setMessages((previous) => {
      const messageId = getValue(
        message,
        'chatMessageId',
        'ChatMessageId'
      )

      if (
        messageId &&
        previous.some((item) =>
          String(getValue(item, 'chatMessageId', 'ChatMessageId')) ===
          String(messageId)
        )
      ) {
        return previous
      }

      return [...previous, message].sort((a, b) => {
        const first = new Date(
          getValue(a, 'sentAt', 'SentAt') || 0
        ).getTime()

        const second = new Date(
          getValue(b, 'sentAt', 'SentAt') || 0
        ).getTime()

        return first - second
      })
    })
  }, [])

  useEffect(() => {
    let active = true
    let connection = null

    async function initializeChat() {
      try {
        setLoading(true)
        setError('')
        setConnectionState('connecting')

        connection = await api.createOrderChatConnection(
          orderId,
          (message) => {
            if (active) addMessage(message)
          }
        )

        if (!active) {
          await connection.stop()
          return
        }

        connectionRef.current = connection
        setConnectionState('connected')

        const history = await api.getChatMessages(orderId)

        if (active) {
          normalizeMessages(history).forEach(addMessage)
        }
      } catch (err) {
        if (active) {
          setError(
            err.message || 'Unable to connect to this conversation.'
          )
          setConnectionState('disconnected')
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    initializeChat()

    return () => {
      active = false
      connectionRef.current = null

      if (connection) {
        connection.stop().catch(() => {})
      }
    }
  }, [orderId, addMessage])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'end',
    })
  }, [messages])

  async function handleSend(event) {
    event.preventDefault()

    const message = draft.trim()

    if (!message || sending || !connectionRef.current) return

    try {
      setSending(true)
      setError('')

      await api.sendOrderChatMessage(
        connectionRef.current,
        orderId,
        message
      )

      setDraft('')
    } catch (err) {
      setError(err.message || 'Unable to send your message.')
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="screen order-chat-page">
      <header className="order-chat-header">
        <Link
          to={backPath}
          className="order-chat-back"
          aria-label="Back to messages"
        >
          <Icon name="arrow-left" />
        </Link>

        <div className="order-chat-avatar" aria-hidden="true">
          <Icon name="user" size={22} />
        </div>

        <div className="order-chat-header-info">
          <strong>{otherPerson}</strong>
          <span>Order #{orderId}</span>
        </div>

        <div
          className={`order-chat-connection ${
            connectionState === 'connected'
              ? 'online'
              : connectionState === 'connecting'
                ? 'connecting'
                : 'offline'
          }`}
          title={connectionState}
          aria-live="polite"
        >
          <span />
          {connectionState === 'connected'
            ? 'Connected'
            : connectionState === 'connecting'
              ? 'Connecting'
              : 'Offline'}
        </div>
      </header>

      <main className="order-chat-content">
        <div className="order-chat-notice">
          <Icon name="shield-check" size={17} />
          <span>
            This conversation is private to the customer and assigned rider
            for this order.
          </span>
        </div>

        {loading && (
          <div className="order-chat-state">
            <span className="order-chat-spinner" />
            <p>Loading conversation...</p>
          </div>
        )}

        {!loading && messages.length === 0 && !error && (
          <div className="order-chat-empty">
            <div className="order-chat-empty-icon">
              <Icon name="message" size={28} />
            </div>
            <strong>Start a conversation</strong>
            <p>
              Send a message to the {otherPerson.toLowerCase()} about this
              order.
            </p>
          </div>
        )}

        {!loading && messages.length > 0 && (
          <div className="order-chat-messages" role="log" aria-live="polite">
            {messages.map((message, index) => {
              const senderRole = String(
                getValue(message, 'senderRole', 'SenderRole') || ''
              ).toLowerCase()

              const ownMessage = senderRole === currentRole.toLowerCase()

              const messageId = getValue(
                message,
                'chatMessageId',
                'ChatMessageId'
              )

              const sentAt = getValue(message, 'sentAt', 'SentAt')

              return (
                <div
                  key={messageId ?? `${sentAt}-${index}`}
                  className={`order-chat-message-row ${
                    ownMessage ? 'own' : 'other'
                  }`}
                >
                  <div className="order-chat-bubble">
                    {!ownMessage && (
                      <span className="order-chat-sender">
                        {getValue(message, 'senderName', 'SenderName') ||
                          otherPerson}
                      </span>
                    )}

                    <p>
                      {getValue(message, 'message', 'Message')}
                    </p>

                    <time>{formatTime(sentAt)}</time>
                  </div>
                </div>
              )
            })}

            <div ref={bottomRef} />
          </div>
        )}

        {error && (
          <div className="order-chat-error" role="alert">
            <Icon name="info" />
            <span>{error}</span>
          </div>
        )}
      </main>

      <form className="order-chat-composer" onSubmit={handleSend}>
        <input
          type="text"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Type a message..."
          maxLength={2000}
          aria-label="Type a message"
          disabled={loading || connectionState !== 'connected' || sending}
        />

        <button
          type="submit"
          disabled={
            !draft.trim() ||
            loading ||
            connectionState !== 'connected' ||
            sending
          }
          aria-label="Send message"
        >
          {sending ? (
            <span className="order-chat-send-spinner" />
          ) : (
            <Icon name="send" />
          )}
        </button>
      </form>
    </div>
  )
}
