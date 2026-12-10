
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
import { useAuth } from './AuthContext.jsx'

const allowedStatuses = [
  'Preparing',
  'Ready for Pickup',
  'Out for Delivery',
  'Delivered',
  'Picked Up',
  'Cancelled',
]

const allowedPaymentStatuses = ['Verified', 'Rejected']

const SETTINGS_EVENT = 'aquatrack-settings-changed'
const REFRESH_INTERVAL = 5000

function readSetting(key, fallback) {
  const value = localStorage.getItem(key)
  return value === null ? fallback : value === 'true'
}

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

    oscillator.onended = () => audio.close()

    if (audio.state === 'suspended') {
      audio.resume().catch(() => {})
    }
  } catch (error) {
    console.warn('Order alert sound could not play:', error)
  }
}

function formatPaymentTransaction(transaction) {
  return {
    id:
      transaction.paymentTransactionId ??
      transaction.PaymentTransactionId ??
      transaction.id ??
      transaction.Id,

    orderId: transaction.orderId ?? transaction.OrderId,

    referenceNumber:
      transaction.gCashReferenceNumber ||
      transaction.GCashReferenceNumber ||
      '',

    submittedAmount: Number(
      transaction.submittedAmount ??
      transaction.SubmittedAmount ??
      0
    ),

    receivedAmount:
      transaction.receivedAmount == null &&
      transaction.ReceivedAmount == null
        ? null
        : Number(
            transaction.receivedAmount ??
            transaction.ReceivedAmount
          ),

    status:
      transaction.paymentStatus ||
      transaction.PaymentStatus ||
      'Pending',

    submittedAt:
      transaction.submittedAt ||
      transaction.SubmittedAt ||
      null,

    verifiedAt:
      transaction.verifiedAt ||
      transaction.VerifiedAt ||
      null,

    rejectionReason:
      transaction.rejectionReason ||
      transaction.RejectionReason ||
      '',
  }
}

function formatOrder(order) {
  const user = order.user || order.User || {}

  const rawTransactions =
    order.paymentTransactions ||
    order.PaymentTransactions ||
    []

  const paymentTransactions = Array.isArray(rawTransactions)
    ? rawTransactions.map(formatPaymentTransaction)
    : []

  const totalAmount = Number(
    order.totalAmount ?? order.TotalAmount ?? 0
  )

  const verifiedAmount = paymentTransactions.reduce(
    (total, transaction) => {
      if (transaction.status !== 'Verified') return total

      return total + Number(
        transaction.receivedAmount ??
        transaction.submittedAmount ??
        0
      )
    },
    0
  )

  return {
    id: order.orderId ?? order.OrderId,
    customerId: order.userId ?? order.UserId,
    customerName:
      user.fullName || user.FullName || 'Customer',
    customerEmail:
      user.email || user.Email || '',
    customerPhone:
      user.phoneNumber || user.PhoneNumber || '',

    timeLabel: (order.orderDate || order.OrderDate)
      ? new Date(
          order.orderDate || order.OrderDate
        ).toLocaleString()
      : 'Unknown date',

    itemCount: order.gallons ?? order.Gallons ?? 0,
    gallons: order.gallons ?? order.Gallons ?? 0,
    distanceKm: null,

    status: order.status || order.Status || 'Pending',
    totalAmount,

    verifiedAmount,
    outstandingBalance: Math.max(
      0,
      totalAmount - verifiedAmount
    ),

    paymentTransactions,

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
    paymentMethod:
      order.paymentMethod || order.PaymentMethod || '',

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
  const { user, loading: authLoading } = useAuth()
  const isAdmin = user?.role === 'admin'

  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [autoRefresh, setAutoRefresh] = useState(() =>
    readSetting('aquatrack_admin_auto_refresh', true)
  )

  const [orderSound, setOrderSound] = useState(() =>
    readSetting('aquatrack_admin_order_sound', true)
  )

  const knownOrderIds = useRef(null)
  const requestInProgress = useRef(false)
  const refreshQueued = useRef(false)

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

  const refreshOrders = useCallback(async () => {
    if (!isAdmin) return []

    if (requestInProgress.current) {
      refreshQueued.current = true
      return []
    }

    requestInProgress.current = true

    try {
      const response = await api.getAllOrders()

      const formattedOrders = Array.isArray(response)
        ? response.map(formatOrder)
        : []

      const currentIds = new Set(
        formattedOrders.map((order) => String(order.id))
      )

      if (knownOrderIds.current === null) {
        knownOrderIds.current = currentIds
      } else {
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

      if (refreshQueued.current) {
        refreshQueued.current = false
        refreshOrders()
      }
    }
  }, [orderSound, isAdmin])

  useEffect(() => {
    if (authLoading) return

    if (!isAdmin) {
      setOrders([])
      setError('')
      knownOrderIds.current = null
      setLoading(false)
      return
    }

    if (knownOrderIds.current === null) {
      setLoading(true)
    }

    refreshOrders()
  }, [authLoading, isAdmin, refreshOrders])

  useEffect(() => {
    if (authLoading || !isAdmin || !autoRefresh) return

    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') {
        refreshOrders()
      }
    }, REFRESH_INTERVAL)

    return () => clearInterval(interval)
  }, [authLoading, isAdmin, autoRefresh, refreshOrders])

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

  const updatePaymentStatus = useCallback(
    async (orderId, paymentStatus, details = {}) => {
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

        await api.updatePaymentStatus(
          orderId,
          paymentStatus,
          {
            paymentTransactionId:
              details.paymentTransactionId ?? null,

            receivedAmount:
              details.receivedAmount == null
                ? null
                : Number(details.receivedAmount),

            rejectionReason:
              details.rejectionReason ?? null,
          }
        )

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

export function useAdminOrders() {
  const context = useContext(AdminOrdersContext)

  if (!context) {
    throw new Error(
      'useAdminOrders must be used within AdminOrdersProvider.'
    )
  }

  return context
}

export const formatAdminAmount = (amount) =>
  `₱${Number(amount || 0).toFixed(2)}`
