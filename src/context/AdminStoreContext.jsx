
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'

import {
  getStoreSettings,
  updateStoreProfile as updateStoreProfileApi,
  updateStoreOperatingHours,
  uploadStoreLogo as uploadStoreLogoApi,
} from '../services/api.js'

const days = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
]

const initialOperatingHours = days.map((day) => ({
  day,
  isOpen: true,
  openTime: '08:00',
  closeTime: '21:00',
}))

// AVAILABLE PAYMENT METHODS
export const paymentMethodOptions = [
  {
    id: 'cash',
    label: 'Cash',
    description: 'Cash payments. Customers can pay with cash.',
    icon: '₱',
  },
  {
    id: 'gcash',
    label: 'GCash',
    description: 'Accept GCash payments from your customers.',
    icon: 'G',
  },
]

const initialPaymentSettings = {
  enabledMethods: {
    cash: true,
    gcash: true,
  },
  confirmationMode: 'automatic',
  cashOnDelivery: true,
}

const getEnabledPaymentMethods = (settings) =>
  paymentMethodOptions
    .filter((method) => settings.enabledMethods[method.id])
    .map((method) => method.label)

const initialStore = {
  storeName: 'Kaya Mart',
  address: '123 Market St., San Pedro, Laguna',
  contactNumber: '+63 912 345 6789',
  email: 'kayamart@email.com',
  logoFilename: '',
  logoPath: '',
  paymentMethods: getEnabledPaymentMethods(initialPaymentSettings),
  businessHoursLabel: '8:00 AM – 10:00 PM',
  operatingHours: initialOperatingHours,
}

const AdminStoreContext = createContext(null)

export function AdminStoreProvider({ children }) {
  const [store, setStore] = useState(initialStore)
  const [paymentSettings, setPaymentSettings] = useState(initialPaymentSettings)
  const [saveFeedback, setSaveFeedback] = useState(null)

  const applyServerSettings = useCallback((settings) => {
    if (!settings) return

    const hours =
      Array.isArray(settings.operatingHours) &&
      settings.operatingHours.length > 0
        ? settings.operatingHours
        : initialOperatingHours

    const firstOpenDay = hours.find((entry) => entry.isOpen)

    const businessHoursLabel = firstOpenDay
      ? `${formatOperatingTime(firstOpenDay.openTime)} – ${formatOperatingTime(firstOpenDay.closeTime)}`
      : 'Closed'

    setStore((current) => ({
      ...current,
      storeName: settings.storeName || current.storeName,
      address: settings.address ?? current.address,
      contactNumber: settings.contactNumber ?? current.contactNumber,
      email: settings.email ?? current.email,
      logoPath: settings.logoPath || '',
      logoFilename: settings.logoPath
        ? settings.logoPath.split('/').pop()
        : '',
      operatingHours: hours,
      businessHoursLabel,
    }))
  }, [])

  const refreshStoreSettings = useCallback(async () => {
    const settings = await getStoreSettings()
    applyServerSettings(settings)
    return settings
  }, [applyServerSettings])

  useEffect(() => {
    refreshStoreSettings().catch((error) => {
      console.error('Could not load store settings:', error)
    })
  }, [refreshStoreSettings])

  const saveStoreLogo = useCallback(async (file) => {
    const result = await uploadStoreLogoApi(file)

    setStore((current) => ({
      ...current,
      logoPath: result.logoPath || '',
      logoFilename: result.logoPath
        ? result.logoPath.split('/').pop()
        : '',
    }))

    setSaveFeedback({
      screen: 'store-logo',
      savedAt: Date.now(),
    })

    return result
  }, [])

  const updateStoreProfile = useCallback(async (changes) => {
    const result = await updateStoreProfileApi(changes)

    setStore((current) => ({
      ...current,
      storeName: result.storeName,
      address: result.address,
      contactNumber: result.contactNumber,
      email: result.email,
    }))

    setSaveFeedback({
      screen: 'store-profile',
      savedAt: Date.now(),
    })

    return result
  }, [])

  const saveOperatingHours = useCallback(async (hours) => {
    const result = await updateStoreOperatingHours(hours)
    const updatedHours = result.operatingHours || hours
    const firstOpenDay = updatedHours.find((entry) => entry.isOpen)

    const businessHoursLabel = firstOpenDay
      ? `${formatOperatingTime(firstOpenDay.openTime)} – ${formatOperatingTime(firstOpenDay.closeTime)}`
      : 'Closed'

    setStore((current) => ({
      ...current,
      operatingHours: updatedHours,
      businessHoursLabel,
    }))

    setSaveFeedback({
      screen: 'operating-hours',
      savedAt: Date.now(),
    })

    return result
  }, [])

  const savePaymentSettings = useCallback((settings) => {
    const updatedSettings = {
      enabledMethods: {
        cash: Boolean(settings.enabledMethods.cash),
        gcash: Boolean(settings.enabledMethods.gcash),
      },
      confirmationMode: settings.confirmationMode,
      cashOnDelivery: Boolean(settings.cashOnDelivery),
    }

    setPaymentSettings(updatedSettings)

    setStore((current) => ({
      ...current,
      paymentMethods: getEnabledPaymentMethods(updatedSettings),
    }))

    setSaveFeedback({
      screen: 'payment-settings',
      savedAt: Date.now(),
    })
  }, [])

  const clearSaveFeedback = useCallback(() => {
    setSaveFeedback(null)
  }, [])

  const value = useMemo(
    () => ({
      store,
      paymentSettings,
      saveFeedback,
      refreshStoreSettings,
      saveStoreLogo,
      updateStoreProfile,
      saveOperatingHours,
      savePaymentSettings,
      clearSaveFeedback,
    }),
    [
      store,
      paymentSettings,
      saveFeedback,
      refreshStoreSettings,
      saveStoreLogo,
      updateStoreProfile,
      saveOperatingHours,
      savePaymentSettings,
      clearSaveFeedback,
    ]
  )

  return (
    <AdminStoreContext.Provider value={value}>
      {children}
    </AdminStoreContext.Provider>
  )
}

export function useAdminStore() {
  const context = useContext(AdminStoreContext)

  if (!context) {
    throw new Error('useAdminStore must be used within AdminStoreProvider.')
  }

  return context
}

export function formatOperatingTime(time) {
  if (!time) return ''

  const [hour, minute] = time.split(':').map(Number)
  const period = hour >= 12 ? 'PM' : 'AM'
  const displayHour = hour % 12 || 12

  return `${displayHour}:${String(minute).padStart(2, '0')} ${period}`
}
