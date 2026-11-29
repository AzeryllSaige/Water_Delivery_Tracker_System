import { createContext, useCallback, useContext, useMemo, useState } from 'react'

const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

const initialOperatingHours = days.map((day) => ({
  day,
  isOpen: true,
  openTime: '08:00',
  closeTime: '21:00',
}))

export const paymentMethodOptions = [
  { id: 'cash', label: 'Cash', description: 'Cash payments. Customers can pay with cash.', icon: '₱' },
  { id: 'gcash', label: 'GCash', description: 'Accept GCash payments from your customers.', icon: 'G' },
  { id: 'creditDebitCard', label: 'Credit / Debit Card', description: 'Accept Visa and Mastercard payments.', icon: 'wallet' },
  { id: 'bankTransfer', label: 'Bank Transfer', description: 'Accept bank transfers from your customers.', icon: 'wallet' },
  { id: 'maya', label: 'Maya', description: 'Accept Maya payments from your customers.', icon: 'M' },
  { id: 'paypal', label: 'PayPal', description: 'Accept PayPal payments from your customers.', icon: 'P' },
]

const initialPaymentSettings = {
  enabledMethods: {
    cash: true,
    gcash: true,
    creditDebitCard: true,
    bankTransfer: false,
    maya: false,
    paypal: false,
  },
  confirmationMode: 'automatic',
  cashOnDelivery: true,
}

const getEnabledPaymentMethods = (settings) => paymentMethodOptions
  .filter((method) => settings.enabledMethods[method.id])
  .map((method) => method.label)

const initialStore = {
  storeName: 'Kaya Mart',
  address: '123 Market St., San Pedro, Laguna',
  contactNumber: '+63 912 345 6789',
  email: 'kayamart@email.com',
  logoFilename: 'kaya_mart_logo.png',
  paymentMethods: getEnabledPaymentMethods(initialPaymentSettings),
  businessHoursLabel: '8:00 AM – 10:00 PM',
  operatingHours: initialOperatingHours,
}

const AdminStoreContext = createContext(null)

export function AdminStoreProvider({ children }) {
  const [store, setStore] = useState(initialStore)
  const [paymentSettings, setPaymentSettings] = useState(initialPaymentSettings)
  const [saveFeedback, setSaveFeedback] = useState(null)

  const updateStoreProfile = useCallback((changes) => {
    setStore((currentStore) => ({ ...currentStore, ...changes }))
  }, [])

  const saveOperatingHours = useCallback((hours) => {
    const updatedHours = hours.map((entry) => ({ ...entry }))
    const firstOpenDay = updatedHours.find((entry) => entry.isOpen)
    const businessHoursLabel = firstOpenDay
      ? `${formatOperatingTime(firstOpenDay.openTime)} – ${formatOperatingTime(firstOpenDay.closeTime)}`
      : 'Closed'

    setStore((currentStore) => ({
      ...currentStore,
      operatingHours: updatedHours,
      businessHoursLabel,
    }))
    setSaveFeedback({ screen: 'operating-hours', savedAt: Date.now() })
  }, [])

  const savePaymentSettings = useCallback((settings) => {
    const updatedSettings = {
      enabledMethods: { ...settings.enabledMethods },
      confirmationMode: settings.confirmationMode,
      cashOnDelivery: Boolean(settings.cashOnDelivery),
    }

    setPaymentSettings(updatedSettings)
    setStore((currentStore) => ({
      ...currentStore,
      paymentMethods: getEnabledPaymentMethods(updatedSettings),
    }))
    setSaveFeedback({ screen: 'payment-settings', savedAt: Date.now() })
  }, [])

  const clearSaveFeedback = useCallback(() => setSaveFeedback(null), [])

  const value = useMemo(() => ({
    store,
    paymentSettings,
    saveFeedback,
    updateStoreProfile,
    saveOperatingHours,
    savePaymentSettings,
    clearSaveFeedback,
  }), [
    store,
    paymentSettings,
    saveFeedback,
    updateStoreProfile,
    saveOperatingHours,
    savePaymentSettings,
    clearSaveFeedback,
  ])

  return <AdminStoreContext.Provider value={value}>{children}</AdminStoreContext.Provider>
}

export function useAdminStore() {
  const context = useContext(AdminStoreContext)
  if (!context) throw new Error('useAdminStore must be used within AdminStoreProvider.')
  return context
}

export function formatOperatingTime(time) {
  const [hour, minute] = time.split(':').map(Number)
  const period = hour >= 12 ? 'PM' : 'AM'
  const displayHour = hour % 12 || 12
  return `${displayHour}:${String(minute).padStart(2, '0')} ${period}`
}
