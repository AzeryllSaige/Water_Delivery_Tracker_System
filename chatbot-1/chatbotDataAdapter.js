import * as api from '../src/services/api.js'

const ACTIVE_STATUSES = new Set([
  'pending',
  'processing',
  'preparing',
  'ready for pickup',
  'out for delivery',
])

function normalizeArray(value) {
  if (Array.isArray(value)) return value
  if (Array.isArray(value?.orders)) return value.orders
  if (Array.isArray(value?.data)) return value.data
  if (Array.isArray(value?.$values)) return value.$values
  return []
}

function getOrderOwnerId(order) {
  return order.userId ?? order.UserId ?? order.customerId ?? order.CustomerId
}

function getOrderId(order) {
  return order.orderId ?? order.OrderId ?? order.id ?? order.Id
}

function getOrderStatus(order) {
  return String(order.status ?? order.Status ?? 'Pending')
}

export function assertCustomerChatContext(user) {
  const identity = getChatCustomerIdentity(user)
  if (!identity.allowed) {
    return {
      allowed: false,
      reason: identity.reason,
    }
  }
  return { allowed: true, reason: '' }
}

export function getChatCustomerIdentity(user) {
  const id =
    user?.id ??
    user?.userId ??
    user?.UserId ??
    user?.customerId ??
    user?.CustomerId ??
    null
  const rawRole =
    user?.role ??
    user?.accountType ??
    user?.AccountType ??
    user?.accountRole ??
    user?.AccountRole ??
    ''
  const role = String(rawRole).trim().toLowerCase()

  if (!id) {
    return {
      allowed: false,
      reason: 'Sign in as a customer to access personal order and receipt information.',
      id: null,
      role,
    }
  }

  if (role && role !== 'customer') {
    return {
      allowed: false,
      reason: 'The chatbot is available only for customer accounts.',
      id: String(id),
      role,
    }
  }

  return {
    allowed: true,
    reason: '',
    id: String(id),
    role: 'customer',
  }
}

export async function buildCustomerChatContext(user) {
  const access = assertCustomerChatContext(user)
  if (!access.allowed) return { allowed: false, reason: access.reason }
  const identity = getChatCustomerIdentity(user)

  try {
    const [profile, rawOrders] = await Promise.all([
      api.getProfile(),
      api.getMyOrders(),
    ])
    const activeUserId = identity.id
    const orders = normalizeArray(rawOrders).filter((order) => {
      const ownerId = getOrderOwnerId(order)
      return ownerId == null || String(ownerId) === activeUserId
    })

    const activeOrder = orders
      .filter((order) =>
        ACTIVE_STATUSES.has(getOrderStatus(order).toLowerCase().trim())
      )
      .sort((a, b) =>
        new Date(b.orderDate ?? b.OrderDate ?? 0).getTime() -
        new Date(a.orderDate ?? a.OrderDate ?? 0).getTime()
      )[0]

    const receipts = [...orders]
      .sort((a, b) =>
        new Date(
          b.orderDate ?? b.OrderDate ?? b.date ?? b.Date ?? 0
        ).getTime() -
        new Date(
          a.orderDate ?? a.OrderDate ?? a.date ?? a.Date ?? 0
        ).getTime()
      )
      .map(api.mapOrderToReceipt)
    const safeProfile = {
      id: identity.id,
      name: profile?.fullName ?? profile?.name ?? user.name ?? user.fullName ?? '',
      role: 'customer',
    }

    return {
      allowed: true,
      profile: safeProfile,
      activeOrder: activeOrder
        ? {
            id: getOrderId(activeOrder),
            status: getOrderStatus(activeOrder),
            gallons: Number(
              activeOrder.gallons ?? activeOrder.Gallons ?? 0
            ),
            orderType:
              activeOrder.orderType ??
              activeOrder.OrderType ??
              'Delivery',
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
      receipts: receipts.map((receipt) => ({
        id: receipt.id,
        receiptNumber: receipt.receiptNumber,
        orderDate: receipt.orderDate,
        orderStatus: receipt.orderStatus,
        paymentMethod: receipt.paymentMethod,
        paymentStatus: receipt.paymentStatus,
        totalAmount: receipt.totalAmount,
      })),
      orderCount: orders.length,
    }
  } catch (error) {
    return {
      allowed: true,
      profile: {
        id: identity.id,
        name: user.name ?? user.fullName ?? '',
        role: 'customer',
      },
      activeOrder: null,
      receipts: [],
      orderCount: 0,
      contextError: error.message || 'Personal order data is temporarily unavailable.',
    }
  }
}
