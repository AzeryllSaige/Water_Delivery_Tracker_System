
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import { getChatConversations } from '../services/api.js'
import { isUnreadConversation } from '../utils/chat.js'
import './ChatInbox.css'

export default function ChatInbox({ currentRole = 'Customer' }) {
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
        <div className="chat-inbox-heading">
          <Link
            to={isRider ? '/rider' : '/home'}
            className="chat-inbox-back"
            aria-label={
              isRider ? 'Back to rider dashboard' : 'Back to home'
            }
          >
            <Icon name="arrow-left" size={20} />
          </Link>
          <div className="chat-inbox-header-copy">
            <h1>Messages</h1>
            <p>Your conversations about assigned orders</p>
          </div>
        </div>
        <span className="chat-inbox-header-icon" aria-hidden="true">
          <Icon name="message" size={26} />
        </span>
      </header>

      {loading && (
        <div className="chat-inbox-state">
          <span className="chat-inbox-spinner" />
          <p>Loading conversations...</p>
        </div>
      )}

      {!loading && error && (
        <div className="chat-inbox-state chat-inbox-error">
          <Icon name="info" size={30} />
          <p>{error}</p>
          <button onClick={() => window.location.reload()}>
            Try again
          </button>
        </div>
      )}

      {!loading && !error && conversations.length === 0 && (
        <div className="chat-inbox-state">
          <Icon name="message" size={42} />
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
          {conversations.map((conversation) => {
            const unread = isUnreadConversation(conversation)

            return (
              <Link
                key={conversation.orderId}
                to={getChatLink(conversation.orderId)}
                className={`chat-inbox-item${unread ? ' unread' : ''}`}
              >
                <div className="chat-inbox-avatar">
                  <Icon name="user" size={23} />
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

                <span className="chat-inbox-item-end">
                  {unread && (
                    <span
                      className="chat-inbox-unread-dot"
                      aria-label="Unread message"
                      title="Unread message"
                    />
                  )}
                  <Icon
                    name="chevron-right"
                    size={20}
                    color="#7b929e"
                  />
                </span>
              </Link>
            )
          })}
        </section>
      )}
    </main>
  )
}
