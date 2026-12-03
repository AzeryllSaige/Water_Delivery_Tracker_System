
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'

import * as api from '../services/api.js'

const allowedStatuses = [
  'Preparing',
  'Ready for Pickup',
  'Out for Delivery',
  'Delivered',
]

const allowedPaymentStatuses = [
  'Verified',
  'Rejected',
]

// Convert backend orders into the format used by the Admin UI
function formatOrder(order) {
  const user = order.user || {}

  const formattedOrder = {
    id: order.orderId ?? order.OrderId,
    customerId: order.userId ?? order.UserId,
    customerName: user.fullName || user.FullName || 'Customer',
    customerEmail: user.email || user.Email || '',
    customerPhone: user.phoneNumber || user.PhoneNumber || '',

    timeLabel: (order.orderDate || order.OrderDate)
      ? new Date(order.orderDate || order.OrderDate).toLocaleString()
      : 'Unknown date',

    itemCount: order.gallons ?? order.Gallons ?? 0,
    gallons: order.gallons ?? order.Gallons ?? 0,
    distanceKm: null,

    status: order.status || order.Status || 'Pending',
    totalAmount: Number(order.totalAmount ?? order.TotalAmount ?? 0),

    deliveryInfo: {
      name: user.fullName || user.FullName || 'Customer',
      phone: user.phoneNumber || user.PhoneNumber || '',
      address:
        order.address ||
        order.Address ||
        user.address ||
        user.Address ||
        '',
    },

    orderType: order.orderType || order.OrderType || '',
    riderId: order.riderId ?? order.RiderId ?? null,
    paymentMethod: order.paymentMethod || order.PaymentMethod || '',

    // GCash payment reference number
    gCashReferenceNumber:
      order.gCashReferenceNumber ||
      order.GCashReferenceNumber ||
      order.gcashReferenceNumber ||
      null,

    // GCash payment verification status
    paymentStatus:
      order.paymentStatus ||
      order.PaymentStatus ||
      'Not Required',

    latitude: order.latitude ?? order.Latitude,
    longitude: order.longitude ?? order.Longitude,
  }

  console.log(
    'RAW BACKEND ORDER:',
    JSON.stringify(order, null, 2)
  )

  console.log(
    'FORMATTED ADMIN ORDER:',
    JSON.stringify(formattedOrder, null, 2)
  )

  return formattedOrder
}

const AdminOrdersContext = createContext(null)

export function AdminOrdersProvider({ children }) {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // ===============================
  // GET ALL ORDERS FROM BACKEND
  // ===============================

  const refreshOrders = useCallback(async () => {
    try {
      setError('')

      const response = await api.getAllOrders()

      const formattedOrders = Array.isArray(response)
        ? response.map(formatOrder)
        : []

      setOrders(formattedOrders)

      return formattedOrders
    } catch (err) {
      console.error('Failed to load admin orders:', err)

      setError(err.message || 'Failed to load orders.')

      return []
    } finally {
      setLoading(false)
    }
  }, [])

  // Load orders when Admin context starts
  useEffect(() => {
    refreshOrders()
  }, [refreshOrders])

  // ===============================
  // AUTOMATIC ORDER REFRESH
  // Refresh every 10 seconds
  // ===============================

  useEffect(() => {
    const interval = setInterval(() => {
      refreshOrders()
    }, 10000)

    return () => {
      clearInterval(interval)
    }
  }, [refreshOrders])

  // ===============================
  // ADMIN - UPDATE ORDER STATUS
  // ===============================

  const updateOrderStatus = useCallback(
    async (orderId, status) => {
      if (!allowedStatuses.includes(status)) {
        throw new Error(`Unsupported order status: ${status}`)
      }

      try {
        setError('')

        await api.updateOrderStatus(orderId, status)

        await refreshOrders()

        return true
      } catch (err) {
        console.error('Failed to update order status:', err)

        setError(err.message || 'Failed to update order status.')

        throw err
      }
    },
    [refreshOrders]
  )

  // ===============================
  // ADMIN - VERIFY OR REJECT GCASH
  // ===============================

  const updatePaymentStatus = useCallback(
    async (orderId, paymentStatus) => {
      if (!allowedPaymentStatuses.includes(paymentStatus)) {
        throw new Error(
          `Unsupported payment status: ${paymentStatus}`
        )
      }

      try {
        setError('')

        if (typeof api.updatePaymentStatus !== 'function') {
          throw new Error(
            'updatePaymentStatus API function is missing from services/api.js.'
          )
        }

        await api.updatePaymentStatus(orderId, paymentStatus)

        await refreshOrders()

        return true
      } catch (err) {
        console.error('Failed to update payment status:', err)

        setError(err.message || 'Failed to update payment status.')

        throw err
      }
    },
    [refreshOrders]
  )

  const assignRider = useCallback(
  async (orderId, riderId) => {
    try {
      setError('')

      await api.assignRiderToOrder(orderId, riderId)
      await refreshOrders()

      return true
    } catch (err) {
      console.error('Failed to assign rider:', err)
      setError(err.message || 'Failed to assign rider.')
      throw err
    }
  },
  [refreshOrders]
)

  // ===============================
  // CONTEXT VALUE
  // ===============================

  const value = useMemo(
  () => ({
    orders,
    loading,
    error,
    refreshOrders,
    updateOrderStatus,
    updatePaymentStatus,
    assignRider,
  }),
  [
    orders,
    loading,
    error,
    refreshOrders,
    updateOrderStatus,
    updatePaymentStatus,
    assignRider,
  ]
)

  return (
    <AdminOrdersContext.Provider value={value}>
      {children}
    </AdminOrdersContext.Provider>
  )
}

// ===============================
// CUSTOM HOOK
// ===============================

export function useAdminOrders() {
  const context = useContext(AdminOrdersContext)

  if (!context) {
    throw new Error(
      'useAdminOrders must be used within AdminOrdersProvider.'
    )
  }

  return context
}

// ===============================
// FORMAT ADMIN AMOUNT
// ===============================

export const formatAdminAmount = (amount) =>
  `₱${Number(amount || 0).toFixed(2)}`
