import { createContext, useContext, useMemo, useState } from 'react'

const initialCustomers = [
  {
    id: 'juan-dela-cruz',
    initials: 'JD',
    name: 'Juan Dela Cruz',
    phone: '+63 912 345 6789',
    email: 'juan@email.com',
    status: 'Active',
    listOrderCount: 2,
    lastOrder: 'Apr 24, 2025',
    totalOrders: 5,
    totalSpent: 12450,
    memberSince: 'Jan 15, 2025',
    customerType: 'Regular',
    orderHistory: [
      { number: '1005', date: 'Apr 24, 2025', itemCount: 5, status: 'Completed', amount: 12450 },
      { number: '1004', date: 'Apr 18, 2025', itemCount: 3, status: 'Completed', amount: 1950 },
      { number: '1003', date: 'Apr 10, 2025', itemCount: 4, status: 'Completed', amount: 3200 },
      { number: '1002', date: 'Apr 5, 2025', itemCount: 2, status: 'Pending', amount: 980 },
      { number: '1001', date: 'Mar 28, 2025', itemCount: 6, status: 'Cancelled', amount: 4780 },
      { number: '1000', date: 'Mar 15, 2025', itemCount: 3, status: 'Completed', amount: 2350 },
    ],
  },
  {
    id: 'maria-santos',
    initials: 'MS',
    name: 'Maria Santos',
    phone: '+63 918 765 4321',
    email: 'maria@email.com',
    status: 'Active',
    listOrderCount: 3,
    lastOrder: 'Apr 22, 2025',
    totalOrders: 3,
    totalSpent: null,
    memberSince: null,
    customerType: null,
    orderHistory: [],
  },
  {
    id: 'ana-lopez',
    initials: 'AL',
    name: 'Ana Lopez',
    phone: '+63 917 888 7766',
    email: 'ana@email.com',
    status: 'Active',
    listOrderCount: 4,
    lastOrder: 'Apr 18, 2025',
    totalOrders: 4,
    totalSpent: null,
    memberSince: null,
    customerType: null,
    orderHistory: [],
  },
  {
    id: 'sophie-garcia',
    initials: 'SG',
    name: 'Sophie Garcia',
    phone: '+63 915 899 0011',
    email: 'sophie@email.com',
    status: 'Active',
    listOrderCount: 2,
    lastOrder: 'Apr 12, 2025',
    totalOrders: 2,
    totalSpent: null,
    memberSince: null,
    customerType: null,
    orderHistory: [],
  },
]

const AdminCustomersContext = createContext(null)

export function AdminCustomersProvider({ children }) {
  const [customers] = useState(initialCustomers)
  const value = useMemo(() => ({ customers }), [customers])
  return <AdminCustomersContext.Provider value={value}>{children}</AdminCustomersContext.Provider>
}

export function useAdminCustomers() {
  const context = useContext(AdminCustomersContext)
  if (!context) throw new Error('useAdminCustomers must be used within AdminCustomersProvider.')
  return context
}

export const formatCustomerAmount = (amount) => `₱${Number(amount).toLocaleString('en-PH')}`
