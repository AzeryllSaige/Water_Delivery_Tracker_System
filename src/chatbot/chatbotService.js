import {
  buildCustomerChatContext,
  getChatCustomerIdentity,
} from '../../chatbot-1/chatbotDataAdapter.js'
import { handleChatbotMessage } from '../../chatbot-1/chatbotHandlers.js'
import {
  getDemoUserFromToken,
  isDemoToken,
} from '../services/demoApi.js'
import * as api from '../services/api.js'

function safeLocalContext(context) {
  if (!context?.allowed) return null
  return {
    profile: context.profile,
    activeOrder: context.activeOrder,
    receiptCount: context.receipts?.length || 0,
    latestReceipt: context.receipts?.[0] || null,
  }
}

export async function sendChatMessage(
  message,
  { language = 'English', history = [], user = null } = {}
) {
  let activeUser = user
  let identity = null
  let usingDemoCustomer = false
  const token = sessionStorage.getItem('aquatrack_token')

  if (isDemoToken(token)) {
    const demoUser = getDemoUserFromToken(token)
    const demoRole = String(demoUser?.role || '').toLowerCase()
    if (demoUser && demoRole === 'customer') {
      activeUser = demoUser
      usingDemoCustomer = true
      identity = {
        allowed: true,
        reason: '',
        id: String(demoUser.userId ?? demoUser.id ?? demoUser.customerId),
        role: 'customer',
      }
    }
  }

  if (!identity) {
    identity = getChatCustomerIdentity(activeUser)
  }

  // Demo login can briefly populate AuthContext before formatUser() has run,
  // or can leave a stale context object without id/role. Rebind to the active
  // demo token only for customer account 1; rider/admin tokens stay blocked.
  if (!identity.allowed) {
    const token = sessionStorage.getItem('aquatrack_token')
    if (isDemoToken(token)) {
      const demoUser = getDemoUserFromToken(token)
      const demoIdentity = getChatCustomerIdentity(demoUser)
      if (demoIdentity.allowed) {
        activeUser = demoUser
        identity = demoIdentity
      }
    }
  }
  if (!identity.allowed) {
    await new Promise((resolve) => window.setTimeout(resolve, 300))
    return {
      text: identity.reason
        ? (
            language === 'Filipino'
              ? 'Mag-sign in muna bilang customer upang tingnan ang iyong sariling order at resibo.'
              : language === 'Cebuano'
                ? 'Mag-sign in una isip customer aron makita ang imong kaugalingon nga order ug resibo.'
                : identity.reason
          )
        : 'An active customer session is required to access personal orders and receipts.',
      source: 'local',
    }
  }

  const normalizedUser = {
    ...activeUser,
    id: identity.id,
    role: 'customer',
  }
  let context

  if (usingDemoCustomer) {
    try {
      const [profile, rawOrders] = await Promise.all([
        api.getProfile(),
        api.getMyOrders(),
      ])
      const ownerId = String(identity.id)
      const orders = (Array.isArray(rawOrders) ? rawOrders : [])
        .filter((order) => {
          const orderOwnerId =
            order.userId ?? order.UserId ?? order.customerId ?? order.CustomerId
          return orderOwnerId == null || String(orderOwnerId) === ownerId
        })
      const activeStatuses = new Set([
        'pending',
        'processing',
        'preparing',
        'ready for pickup',
        'out for delivery',
      ])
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

      context = {
        allowed: true,
        profile: {
          id: identity.id,
          name:
            profile?.fullName ||
            activeUser.fullName ||
            activeUser.name ||
            'Customer',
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
    } catch (error) {
      context = {
        allowed: true,
        profile: {
          id: identity.id,
          name: activeUser.fullName || activeUser.name || 'Customer',
          role: 'customer',
        },
        activeOrder: null,
        latestReceipt: null,
        receipts: [],
        orderCount: 0,
        contextError: error.message,
      }
    }
  } else {
    context = await buildCustomerChatContext(normalizedUser)
    if (!context.allowed) {
      return {
        text: context.reason,
        source: 'local',
      }
    }
  }

  if (usingDemoCustomer) {
    await new Promise((resolve) => window.setTimeout(resolve, 550))
    return {
      text: handleChatbotMessage(
        message,
        language,
        safeLocalContext(context)
      ),
      source: 'local',
    }
  }

  const endpoint = import.meta.env.VITE_CHATBOT_API_URL

  if (!endpoint) {
    await new Promise((resolve) => window.setTimeout(resolve, 550))
    return {
      text: handleChatbotMessage(
        message,
        language,
        safeLocalContext(context)
      ),
      source: 'local',
    }
  }

  try {
    const token = sessionStorage.getItem('aquatrack_token')
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({
        message,
        language,
        currentUserId: identity.id,
        context: safeLocalContext(context),
      }),
    })

    if (!response.ok) {
      throw new Error(`Chat service returned ${response.status}`)
    }

    const data = await response.json()
    return {
      text: data.reply || data.message || data.response ||
        handleChatbotMessage(
          message,
          language,
          safeLocalContext(context)
        ),
      source: 'api',
    }
  } catch (error) {
    console.error('Chatbot request failed; using user-scoped local fallback:', error)
    return {
      text: handleChatbotMessage(
        message,
        language,
        safeLocalContext(context)
      ),
      source: 'local-fallback',
    }
  }
}
