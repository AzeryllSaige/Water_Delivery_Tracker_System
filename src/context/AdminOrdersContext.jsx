
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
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

const SETTINGS_EVENT = 'aquatrack-settings-changed'
const REFRESH_INTERVAL = 10000

function readSetting(key, fallback) {
  const value = localStorage.getItem(key)
  return value === null ? fallback : value === 'true'
}

// Play a short two-tone order alert
function playOrderAlert() {
  try {
    const AudioContextClass =
      window.AudioContext || window.webkitAudioContext

    if (!AudioContextClass) return

    const audio = new AudioContextClass()
    const oscillator = audio.createOscillator()
    const volume = audio.createGain()

    oscillator.type = 'sine'
    oscillator.frequency.setValueAtTime(880, audio.currentTime)
    oscillator.frequency.setValueAtTime(660, audio.currentTime + 0.25)

    volume.gain.setValueAtTime(0, audio.currentTime)
    volume.gain.linearRampToValueAtTime(0.15, audio.currentTime + 0.03)
    volume.gain.setValueAtTime(0.15, audio.currentTime + 0.18)
    volume.gain.setValueAtTime(0, audio.currentTime + 0.22)
    volume.gain.setValueAtTime(0, audio.currentTime + 0.28)
    volume.gain.linearRampToValueAtTime(0.15, audio.currentTime + 0.31)
    volume.gain.setValueAtTime(0.15, audio.currentTime + 0.43)
    volume.gain.linearRampToValueAtTime(0, audio.currentTime + 0.48)

    oscillator.connect(volume)
    volume.connect(audio.destination)

    oscillator.start()
    oscillator.stop(audio.currentTime + 0.5)

    oscillator.onended = () => {
      audio.close()
    }

    if (audio.state === 'suspended') {
      audio.resume().catch(() => {})
    }
  } catch (error) {
    console.warn('Order alert sound could not play:', error)
  }
}

// Convert backend orders into the format used by the Admin UI
function formatOrder(order) {
  const user = order.user || {}

  return {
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

    gCashReferenceNumber:
      order.gCashReferenceNumber ||
      order.GCashReferenceNumber ||
      order.gcashReferenceNumber ||
      null,

    paymentStatus:
      order.paymentStatus ||
      order.PaymentStatus ||
      'Not Required',

    latitude: order.latitude ?? order.Latitude,
    longitude: order.longitude ?? order.Longitude,
  }
}

const AdminOrdersContext = createContext(null)

export function AdminOrdersProvider({ children }) {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [autoRefresh, setAutoRefresh] = useState(() =>
    readSetting('aquatrack_admin_auto_refresh', true)
  )

  const [orderSound, setOrderSound] = useState(() =>
    readSetting('aquatrack_admin_order_sound', true)
  )

  // Remember previously loaded order IDs
  const knownOrderIds = useRef(null)

  // Prevent overlapping requests
  const requestInProgress = useRef(false)

  // ===============================
  // LISTEN FOR SETTINGS CHANGES
  // ===============================

  useEffect(() => {
    const updateSettings = () => {
      setAutoRefresh(
        readSetting('aquatrack_admin_auto_refresh', true)
      )

      setOrderSound(
        readSetting('aquatrack_admin_order_sound', true)
      )
    }

    window.addEventListener(SETTINGS_EVENT, updateSettings)
    window.addEventListener('storage', updateSettings)

    return () => {
      window.removeEventListener(SETTINGS_EVENT, updateSettings)
      window.removeEventListener('storage', updateSettings)
    }
  }, [])

  // ===============================
  // GET ALL ORDERS FROM BACKEND
  // ===============================

  const refreshOrders = useCallback(async () => {
    if (requestInProgress.current) return []

    requestInProgress.current = true

    try {
      const response = await api.getAllOrders()

      const formattedOrders = Array.isArray(response)
        ? response.map(formatOrder)
        : []

      const currentIds = new Set(
        formattedOrders.map((order) => String(order.id))
      )

      // First fetch: remember existing orders without playing sound
      if (knownOrderIds.current === null) {
        knownOrderIds.current = currentIds
      } else {
        // Check whether a genuinely new order has arrived
        const hasNewOrder = [...currentIds].some(
          (id) => !knownOrderIds.current.has(id)
        )

        if (hasNewOrder && orderSound) {
          playOrderAlert()
        }

        knownOrderIds.current = currentIds
      }

      setOrders(formattedOrders)
      setError('')

      return formattedOrders
    } catch (err) {
      console.error('Failed to load admin orders:', err)

      setError(err.message || 'Failed to load orders.')

      return []
    } finally {
      requestInProgress.current = false
      setLoading(false)
    }
  }, [orderSound])

  // ===============================
  // INITIAL ORDER LOAD
  // ===============================

  useEffect(() => {
    refreshOrders()
  }, [refreshOrders])

  // ===============================
  // AUTO-REFRESH EVERY 10 SECONDS
  // ===============================

  useEffect(() => {
    if (!autoRefresh) return

    const interval = setInterval(() => {
      refreshOrders()
    }, REFRESH_INTERVAL)

    return () => clearInterval(interval)
  }, [autoRefresh, refreshOrders])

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

  // ===============================
  // ADMIN - ASSIGN RIDER
  // ===============================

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
