import { createContext, useCallback, useContext, useMemo, useState } from 'react'

const STORAGE_KEY = 'aquatrack_admin_orders'
const allowedStatuses = ['Preparing', 'Out for Delivery', 'Delivered', 'Placed', 'Cancelled']

const deliveryInfo = (name, phone, address) => ({ name, phone, address })
const item = (name, description, amount) => ({ name, description, amount })

const sampleOrderLocations = {
  'AQR-48920': {
    previous: 'Block 12 Lot 8, Greenview Subdivision, Makati City, Metro Manila',
    current: 'Brgy. Poblacion, Argao, Cebu',
  },
  'AQR-48919': {
    previous: 'Unit 4B, Palm Residences, Makati City, Metro Manila',
    current: 'Brgy. Lamacan, Argao, Cebu',
  },
  'AQR-48918': {
    previous: '21 Sampaguita Street, Poblacion, Makati City',
    current: 'Brgy. Langtad, Argao, Cebu',
  },
  'AQR-48917': {
    previous: '18 J. P. Rizal Avenue, Makati City, Metro Manila',
    current: 'Brgy. Poblacion, Argao, Cebu',
  },
  'AQR-48916': {
    previous: '52 Acacia Lane, San Lorenzo, Makati City',
    current: 'Brgy. Lamacan, Argao, Cebu',
  },
  'AQR-48915': {
    previous: '9 Magnolia Street, Legazpi Village, Makati City',
    current: 'Brgy. Langtad, Argao, Cebu',
  },
}

const initialOrders = [
  {
    id: 'AQR-48920',
    customerName: 'Juan Dela Cruz',
    timeLabel: 'Today, 3:20 PM',
    itemCount: 2,
    distanceKm: 2.3,
    status: 'Preparing',
    totalAmount: 320,
    dateLabel: 'Apr 24, 2025 • 3:20 PM',
    rider: null,
    items: [
      item('Purified Drinking Water', '500ml • 6 pcs', 180),
      item('Mineral Water (Jug)', '5L • 1 pc', 140),
    ],
    deliveryInfo: deliveryInfo('Juan Dela Cruz', '+63 912 345 6789', 'Brgy. Poblacion, Argao, Cebu'),
  },
  {
    id: 'AQR-48919',
    customerName: 'Maria Santos',
    timeLabel: 'Today, 2:45 PM',
    itemCount: 1,
    distanceKm: 1.8,
    status: 'Out for Delivery',
    totalAmount: 560,
    dateLabel: 'Apr 24, 2025 • 2:45 PM',
    rider: 'Alex Rivera',
    items: [item('Purified Drinking Water', '500ml • 24 pcs', 560)],
    deliveryInfo: deliveryInfo('Maria Santos', '+63 917 222 3344', 'Brgy. Lamacan, Argao, Cebu'),
  },
  {
    id: 'AQR-48918',
    customerName: 'Rafael Reyes',
    timeLabel: 'Today, 2:30 PM',
    itemCount: 3,
    distanceKm: 4.2,
    status: 'Preparing',
    totalAmount: 450,
    dateLabel: 'Apr 24, 2025 • 2:30 PM',
    rider: null,
    items: [
      item('Purified Drinking Water', '500ml • 12 pcs', 240),
      item('Mineral Water (Jug)', '5L • 1 pc', 140),
      item('Spring Water', '1L • 2 pcs', 70),
    ],
    deliveryInfo: deliveryInfo('Rafael Reyes', '+63 918 555 1020', 'Brgy. Langtad, Argao, Cebu'),
  },
  {
    id: 'AQR-48917',
    customerName: 'Ana Lopez',
    timeLabel: 'Today, 1:50 PM',
    itemCount: 1,
    distanceKm: 3.5,
    status: 'Placed',
    totalAmount: 280,
    dateLabel: 'Apr 24, 2025 • 1:50 PM',
    rider: null,
    items: [item('Mineral Water (Jug)', '5L • 2 pcs', 280)],
    deliveryInfo: deliveryInfo('Ana Lopez', '+63 916 700 1200', 'Brgy. Poblacion, Argao, Cebu'),
  },
  {
    id: 'AQR-48916',
    customerName: 'Carlos Mendoza',
    timeLabel: 'Today, 1:20 PM',
    itemCount: 2,
    distanceKm: 5.1,
    status: 'Delivered',
    totalAmount: 390,
    dateLabel: 'Apr 24, 2025 • 1:20 PM',
    rider: 'Mark Villanueva',
    items: [
      item('Purified Drinking Water', '500ml • 6 pcs', 180),
      item('Mineral Water (Jug)', '5L • 1.5 pcs', 210),
    ],
    deliveryInfo: deliveryInfo('Carlos Mendoza', '+63 919 333 7711', 'Brgy. Lamacan, Argao, Cebu'),
  },
  {
    id: 'AQR-48915',
    customerName: 'Sophie Garcia',
    timeLabel: 'Today, 12:40 PM',
    itemCount: 1,
    distanceKm: 2.8,
    status: 'Cancelled',
    totalAmount: 220,
    dateLabel: 'Apr 24, 2025 • 12:40 PM',
    cancelledAt: 'Apr 24, 2025 • 3:45 PM',
    rider: null,
    items: [item('Purified Drinking Water', '500ml • 12 pcs', 220)],
    deliveryInfo: deliveryInfo('Sophie Garcia', '+63 905 441 2860', 'Brgy. Langtad, Argao, Cebu'),
  },
]

function readOrders() {
  const saved = localStorage.getItem(STORAGE_KEY)
  if (!saved) return initialOrders

  try {
    const orders = JSON.parse(saved)
    if (Array.isArray(orders) && orders.length > 0) {
      return orders.map((order) => {
        const sampleLocation = sampleOrderLocations[order.id]
        if (!sampleLocation || order.deliveryInfo?.address !== sampleLocation.previous) return order
        return {
          ...order,
          deliveryInfo: { ...order.deliveryInfo, address: sampleLocation.current },
        }
      })
    }
    throw new Error('Saved admin orders are not a non-empty list.')
  } catch (error) {
    console.error('Could not restore saved admin orders; using demo orders.', error)
    return initialOrders
  }
}

const AdminOrdersContext = createContext(null)

export function AdminOrdersProvider({ children }) {
  const [orders, setOrders] = useState(readOrders)

  const refreshOrders = useCallback(() => {
    setOrders(readOrders())
  }, [])

  const updateOrderStatus = useCallback((orderId, status) => {
    if (!allowedStatuses.includes(status)) {
      throw new Error(`Unsupported order status: ${status}`)
    }

    setOrders((currentOrders) => {
      const nextOrders = currentOrders.map((order) => (
        order.id === orderId ? { ...order, status } : order
      ))
      if (nextOrders.every((order, index) => order === currentOrders[index])) return currentOrders

      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(nextOrders))
      } catch (error) {
        console.error('Could not save the updated admin orders.', error)
      }
      return nextOrders
    })
  }, [])

  const value = useMemo(() => ({ orders, refreshOrders, updateOrderStatus }), [orders, refreshOrders, updateOrderStatus])
  return <AdminOrdersContext.Provider value={value}>{children}</AdminOrdersContext.Provider>
}

export function useAdminOrders() {
  const context = useContext(AdminOrdersContext)
  if (!context) throw new Error('useAdminOrders must be used within AdminOrdersProvider.')
  return context
}

export const formatAdminAmount = (amount) => `₱${Number(amount).toFixed(2)}`
