
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { getChatConversations } from '../services/api.js'
import './ChatInbox.css'

export default function ChatInbox({ currentRole = 'Customer' }) {
  const { user } = useAuth()
  const [conversations, setConversations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const isRider = currentRole.toLowerCase() === 'rider'

  useEffect(() => {
    let active = true

    async function loadConversations() {
      try {
        setLoading(true)
        setError('')

        const result = await getChatConversations()

        if (active) {
          setConversations(
            [...result].sort(
              (a, b) =>
                new Date(b.latestMessageAt).getTime() -
                new Date(a.latestMessageAt).getTime()
            )
          )
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Unable to load conversations.')
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    loadConversations()

    return () => {
      active = false
    }
  }, [])

  const getChatLink = (orderId) =>
    isRider
      ? `/rider/message/${orderId}`
      : `/orders/${orderId}/chat`

  return (
    <main className="chat-inbox-page">
      <header className="chat-inbox-header">
        <div>
          <h1>Messages</h1>
          <p>Your conversations about assigned orders</p>
        </div>
        <Icon name="message-circle" size={28} />
      </header>

      {loading && (
        <div className="chat-inbox-state">
          <span className="chat-inbox-spinner" />
          <p>Loading conversations...</p>
        </div>
      )}

      {!loading && error && (
        <div className="chat-inbox-state chat-inbox-error">
          <Icon name="alert-circle" size={30} />
          <p>{error}</p>
          <button onClick={() => window.location.reload()}>
            Try again
          </button>
        </div>
      )}

      {!loading && !error && conversations.length === 0 && (
        <div className="chat-inbox-state">
          <Icon name="messages-square" size={42} />
          <h2>No messages yet</h2>
          <p>
            Conversations with your assigned
            {isRider ? ' customers' : ' riders'} will appear here
            after someone sends a message.
          </p>
        </div>
      )}

      {!loading && !error && conversations.length > 0 && (
        <section className="chat-inbox-list">
          {conversations.map((conversation) => (
            <Link
              key={conversation.orderId}
              to={getChatLink(conversation.orderId)}
              className="chat-inbox-item"
            >
              <div className="chat-inbox-avatar">
                <Icon name="user-round" size={23} />
              </div>

              <div className="chat-inbox-details">
                <div className="chat-inbox-item-top">
                  <h2>{conversation.otherUserName}</h2>
                  <time>
                    {new Date(
                      conversation.latestMessageAt
                    ).toLocaleString([], {
                      month: 'short',
                      day: 'numeric',
                      hour: 'numeric',
                      minute: '2-digit',
                    })}
                  </time>
                </div>

                <p className="chat-inbox-order">
                  Order #{conversation.orderId}
                </p>

                <p className="chat-inbox-preview">
                  {conversation.latestMessage}
                </p>
              </div>

              <Icon
                name="chevron-right"
                size={20}
                color="secondary"
              />
            </Link>
          ))}
        </section>
      )}
    </main>
  )
}
