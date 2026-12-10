import { useEffect, useRef, useState } from 'react'
import Icon from '../components/Icon.jsx'
import { useI18n } from '../i18n.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import {
  getChatbotCopy,
  getChatbotQuickReplies,
  getRiderChatbotCopy,
  getRiderChatbotQuickReplies,
  getRiderChatbotReply,
} from './chatbotResponses.js'
import { sendChatMessage } from './chatbotService.js'
import { handleChatbotMessage } from '../../chatbot-1/chatbotHandlers.js'
import {
  getDemoUserFromToken,
  isDemoToken,
} from '../services/demoApi.js'
import * as api from '../services/api.js'

function makeMessage(role, text) {
  return {
    id: `${role}-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    role,
    text,
    timestamp: new Date(),
  }
}

export default function ChatWidget() {
  const { language } = useI18n()
  const { user, loading: authLoading } = useAuth()
  const isRider = user?.role === 'rider'
  const copy = isRider
    ? getRiderChatbotCopy(language)
    : getChatbotCopy(language)
  const quickReplies = isRider
    ? getRiderChatbotQuickReplies(language)
    : getChatbotQuickReplies(language)
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState('')
  const [typing, setTyping] = useState(false)
  const [messages, setMessages] = useState(() => [
    makeMessage(
      'assistant',
      isRider
        ? getRiderChatbotCopy(language).greeting
        : getChatbotCopy(language).greeting
    ),
  ])
  const threadRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    if (threadRef.current) {
      threadRef.current.scrollTop = threadRef.current.scrollHeight
    }
  }, [messages, typing])

  useEffect(() => {
    if (open) {
      window.setTimeout(() => inputRef.current?.focus(), 80)
    }
  }, [open])

  useEffect(() => {
    setMessages((current) => {
      if (
        current.length !== 1 ||
        current[0]?.role !== 'assistant'
      ) {
        return current
      }
      return [makeMessage('assistant', copy.greeting)]
    })
  }, [language, isRider])

  const submitMessage = async (rawMessage) => {
    const text = String(rawMessage || draft).trim()
    if (!text || typing || authLoading) return

    setMessages((current) => [...current, makeMessage('user', text)])
    setDraft('')
    setTyping(true)

    try {
      if (isRider) {
        await new Promise((resolve) => window.setTimeout(resolve, 450))
        setMessages((current) => [
          ...current,
          makeMessage('assistant', getRiderChatbotReply(text, language)),
        ])
        return
      }

      const token = sessionStorage.getItem('aquatrack_token')
      if (isDemoToken(token)) {
        const demoUser = getDemoUserFromToken(token)
        const demoRole = String(demoUser?.role || '').toLowerCase()
        if (demoUser && demoRole === 'customer') {
          const [profile, rawOrders] = await Promise.all([
            api.getProfile(),
            api.getMyOrders(),
          ])
          const ownerId = String(demoUser.userId)
          const activeStatuses = new Set([
            'pending',
            'processing',
            'preparing',
            'ready for pickup',
            'out for delivery',
          ])
          const orders = (Array.isArray(rawOrders) ? rawOrders : [])
            .filter((order) => {
              const orderOwnerId =
                order.userId ?? order.UserId ?? order.customerId ?? order.CustomerId
              return orderOwnerId == null || String(orderOwnerId) === ownerId
            })
          const activeOrder = orders
            .filter((order) =>
              activeStatuses.has(
                String(order.status ?? order.Status ?? 'Pending').toLowerCase().trim()
              )
            )
            .sort((a, b) =>
              new Date(b.orderDate ?? b.OrderDate ?? 0).getTime() -
              new Date(a.orderDate ?? a.OrderDate ?? 0).getTime()
            )[0]
          const receipts = orders
            .slice()
            .sort((a, b) =>
              new Date(
                b.orderDate ?? b.OrderDate ?? b.date ?? b.Date ?? 0
              ).getTime() -
              new Date(
                a.orderDate ?? a.OrderDate ?? a.date ?? a.Date ?? 0
              ).getTime()
            )
            .map(api.mapOrderToReceipt)
          const context = {
            allowed: true,
            profile: {
              id: ownerId,
              name: profile?.fullName || demoUser.fullName || 'Customer',
              role: 'customer',
            },
            activeOrder: activeOrder
              ? {
                  id: activeOrder.orderId ?? activeOrder.OrderId ?? activeOrder.id,
                  status: activeOrder.status ?? activeOrder.Status ?? 'Pending',
                  gallons: Number(activeOrder.gallons ?? activeOrder.Gallons ?? 0),
                  orderType:
                    activeOrder.orderType ?? activeOrder.OrderType ?? 'Delivery',
                  estimatedTime: Number(
                    activeOrder.estimatedTime ??
                    activeOrder.EstimatedTime ??
                    activeOrder.estimatedMinutes ??
                    activeOrder.EstimatedMinutes ??
                    0
                  ),
                  paymentMethod:
                    activeOrder.paymentMethod ??
                    activeOrder.PaymentMethod ??
                    'Not specified',
                  paymentStatus:
                    activeOrder.paymentStatus ??
                    activeOrder.PaymentStatus ??
                    'Not required',
                }
              : null,
            latestReceipt: receipts[0] || null,
            receipts,
            orderCount: orders.length,
          }
          await new Promise((resolve) => window.setTimeout(resolve, 550))
          setMessages((current) => [
            ...current,
            makeMessage(
              'assistant',
              handleChatbotMessage(text, language, context)
            ),
          ])
          setTyping(false)
          return
        }
      }

      const result = await sendChatMessage(text, {
        language,
        history: messages,
        user,
      })
      setMessages((current) => [
        ...current,
        makeMessage('assistant', result.text || copy.fallback),
      ])
    } catch (error) {
      console.error('Chatbot request failed:', error)
      setMessages((current) => [
        ...current,
        makeMessage('assistant', copy.fallback),
      ])
    } finally {
      setTyping(false)
    }
  }

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      submitMessage()
    }
  }

  const formatTime = (date) =>
    new Intl.DateTimeFormat(
      language === 'Filipino'
        ? 'fil-PH'
        : language === 'Cebuano'
          ? 'ceb-PH'
          : 'en-PH',
      { hour: 'numeric', minute: '2-digit' }
    ).format(date)

  return (
    <div className={`aquatrack-chatbot${isRider ? ' rider-chatbot' : ''}`} aria-live="polite">
      {open && (
        <section
          className="aquatrack-chat-panel"
          role="dialog"
          aria-label={copy.title}
          aria-modal="false"
        >
          <header className="aquatrack-chat-header">
            <div className="aquatrack-chat-brand">
              <span className="aquatrack-chat-avatar">
                <Icon name="droplet" size={18} color="#ffffff" />
              </span>
              <span>
                <strong>{copy.title}</strong>
                <small>{copy.subtitle}</small>
              </span>
            </div>
            <button
              type="button"
              className="aquatrack-chat-close"
              aria-label={copy.close}
              onClick={() => setOpen(false)}
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          </header>

          <div className="aquatrack-chat-thread" ref={threadRef}>
            {messages.map((message) => (
              <div
                className={`aquatrack-chat-message ${message.role}`}
                key={message.id}
              >
                {message.role === 'assistant' && (
                  <span className="aquatrack-chat-mini-avatar">
                    <Icon name="droplet" size={12} color="#ffffff" />
                  </span>
                )}
                <div>
                  <p>{message.text}</p>
                  <time dateTime={message.timestamp.toISOString()}>
                    {formatTime(message.timestamp)}
                  </time>
                </div>
              </div>
            ))}

            {typing && (
              <div className="aquatrack-chat-message assistant">
                <span className="aquatrack-chat-mini-avatar">
                  <Icon name="droplet" size={12} color="#ffffff" />
                </span>
                <div className="aquatrack-chat-typing" aria-label={copy.typing}>
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            )}
          </div>

          {messages.length === 1 && (
            <div className="aquatrack-chat-quick-replies" aria-label="Quick replies">
              {quickReplies.map((reply) => (
                <button
                  type="button"
                  key={reply}
                  onClick={() => submitMessage(reply)}
                >
                  {reply}
                </button>
              ))}
            </div>
          )}

          <div className="aquatrack-chat-input-row">
            <textarea
              ref={inputRef}
              value={draft}
              rows={1}
              placeholder={copy.placeholder}
              aria-label={copy.placeholder}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={handleKeyDown}
            />
            <button
              type="button"
              className="aquatrack-chat-send"
              aria-label={copy.send}
              disabled={!draft.trim() || typing || authLoading}
              onClick={() => submitMessage()}
            >
              <Icon name="send" size={17} color="#ffffff" />
            </button>
          </div>
        </section>
      )}

      <button
        type="button"
        className={`aquatrack-chat-trigger${open ? ' open' : ''}`}
        aria-label={open ? copy.close : copy.open}
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
      >
        {open ? (
          <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        ) : (
          <Icon name="message" size={23} color="#ffffff" />
        )}
      </button>
    </div>
  )
}
