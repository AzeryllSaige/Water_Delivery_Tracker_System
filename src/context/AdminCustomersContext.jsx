
import {
  createContext,
  useContext,
  useMemo,
  useState,
  useEffect,
  useCallback,
  useRef,
} from 'react'

import { getAdminCustomers } from '../services/api.js'
import { useAuth } from './AuthContext.jsx'

const AdminCustomersContext = createContext(null)

const REFRESH_INTERVAL = 1000

export function AdminCustomersProvider({ children }) {
  const { user, loading: authLoading } = useAuth()
  const [customers, setCustomers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const requestInProgress = useRef(false)
  const refreshQueued = useRef(false)

  const fetchCustomers = useCallback(async (showLoading = true) => {
    if (requestInProgress.current) {
      refreshQueued.current = true
      return
    }

    requestInProgress.current = true

    try {
      if (showLoading) {
        setLoading(true)
      }

      setError('')

      const response = await getAdminCustomers()

      const customerList = Array.isArray(response)
        ? response
        : response?.customers || response?.data || []

      const formattedCustomers = customerList.map((customer) => {
        const name =
          customer.fullName ||
          customer.name ||
          'Unknown Customer'

        const createdAt = customer.createdAt
          ? new Date(customer.createdAt)
          : null

        const validDate =
          createdAt && !Number.isNaN(createdAt.getTime())

        return {
          id: customer.userId ?? customer.id,
          initials: name
            .split(' ')
            .filter(Boolean)
            .map((part) => part[0])
            .join('')
            .slice(0, 2)
            .toUpperCase(),

          name,
          phone: customer.phoneNumber || customer.phone || 'No phone number',
          email: customer.email || '',
          status: customer.isActive === false ? 'Inactive' : 'Active',

          listOrderCount: customer.totalOrders ?? 0,
          lastOrder: customer.lastOrder
            ? new Date(customer.lastOrder).toLocaleDateString('en-PH')
            : 'No orders yet',

          totalOrders: customer.totalOrders ?? 0,
          totalSpent: customer.totalSpent ?? 0,
          memberSince: validDate
            ? createdAt.toLocaleDateString('en-PH')
            : 'Unknown',

          customerType: 'Customer',
          orderHistory: customer.orderHistory || [],
        }
      })

      setCustomers(formattedCustomers)
    } catch (err) {
      console.error('Failed to load admin customers:', err)
      setError(err.message || 'Failed to load customers.')
    } finally {
      requestInProgress.current = false
      setLoading(false)

      if (refreshQueued.current) {
        refreshQueued.current = false
        fetchCustomers(false)
      }
    }
  }, [])

  // Initial customer load
  useEffect(() => {
    if (authLoading) return
    if (user?.role !== 'admin') {
      setCustomers([])
      setError('')
      setLoading(false)
      return
    }

    fetchCustomers()
  }, [authLoading, user?.role, fetchCustomers])

  // Automatically refresh customers every 1 second
  useEffect(() => {
    if (authLoading || user?.role !== 'admin') return

    const interval = setInterval(() => {
      fetchCustomers(false)
    }, REFRESH_INTERVAL)

    return () => clearInterval(interval)
  }, [authLoading, user?.role, fetchCustomers])

  const value = useMemo(
    () => ({
      customers,
      loading,
      error,
      refreshCustomers: fetchCustomers,
    }),
    [customers, loading, error, fetchCustomers]
  )

  return (
    <AdminCustomersContext.Provider value={value}>
      {children}
    </AdminCustomersContext.Provider>
  )
}

export function useAdminCustomers() {
  const context = useContext(AdminCustomersContext)

  if (!context) {
    throw new Error(
      'useAdminCustomers must be used within AdminCustomersProvider.'
    )
  }

  return context
}

export const formatCustomerAmount = (amount) =>
  `₱${Number(amount || 0).toLocaleString('en-PH')}`
