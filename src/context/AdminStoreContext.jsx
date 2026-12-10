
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
  getPaymentSettings,
  updatePaymentSettings as updatePaymentSettingsApi,
} from '../services/api.js'

const days = [
  'Monday', 'Tuesday', 'Wednesday', 'Thursday',
  'Friday', 'Saturday', 'Sunday',
]

const initialOperatingHours = days.map((day) => ({
  day,
  isOpen: true,
  openTime: '08:00',
  closeTime: '21:00',
}))

export const paymentMethodOptions = [
  {
    id: 'cash',
    label: 'Cash',
    description: 'Cash payments. Customers can pay with cash.',
    icon: 'wallet',
  },
  {
    id: 'gcash',
    label: 'GCash',
    description: 'Accept GCash payments from your customers.',
    icon: 'credit-card',
  },
]

const initialPaymentSettings = {
  enabledMethods: { cash: true, gcash: true },
  confirmationMode: 'automatic',
  cashOnDelivery: true,
}

const getEnabledPaymentMethods = (settings) =>
  paymentMethodOptions
    .filter((method) => settings.enabledMethods[method.id])
    .map((method) => method.label)

const initialStore = {
  storeName: 'Kaya Mart',
  address: '',
  contactNumber: '',
  email: '',
  logoFilename: '',
  logoPath: '',
  paymentMethods: getEnabledPaymentMethods(initialPaymentSettings),
  businessHoursLabel: '',
  operatingHours: initialOperatingHours,
}

const read = (obj, camel, pascal) =>
  obj?.[camel] ?? obj?.[pascal]

function normalizeHours(hours) {
  if (!Array.isArray(hours) || hours.length === 0) {
    return initialOperatingHours
  }

  return days.map((day) => {
    const entry = hours.find(
      (item) =>
        String(read(item, 'day', 'Day') || '').toLowerCase() ===
        day.toLowerCase()
    )

    if (!entry) {
      return {
        day,
        isOpen: false,
        openTime: '08:00',
        closeTime: '21:00',
      }
    }

    return {
      day,
      isOpen: Boolean(read(entry, 'isOpen', 'IsOpen')),
      openTime: String(read(entry, 'openTime', 'OpenTime') || '08:00').slice(0, 5),
      closeTime: String(read(entry, 'closeTime', 'CloseTime') || '21:00').slice(0, 5),
    }
  })
}

function unwrapSettings(response) {
  return (
    response?.data ||
    response?.settings ||
    response?.storeSettings ||
    response?.StoreSettings ||
    response
  )
}

function normalizePaymentSettings(response) {
  const settings = unwrapSettings(response) || {}

  return {
    enabledMethods: {
      cash: Boolean(read(settings, 'cashEnabled', 'CashEnabled') ?? true),
      gcash: Boolean(read(settings, 'gCashEnabled', 'GCashEnabled') ?? true),
    },
    confirmationMode: 'automatic',
    cashOnDelivery: Boolean(
      read(settings, 'cashOnDeliveryEnabled', 'CashOnDeliveryEnabled') ?? true
    ),
  }
}

const AdminStoreContext = createContext(null)

export function AdminStoreProvider({ children }) {
  const [store, setStore] = useState(initialStore)
  const [paymentSettings, setPaymentSettings] = useState(initialPaymentSettings)
  const [saveFeedback, setSaveFeedback] = useState(null)

  const applyServerSettings = useCallback((response) => {
    if (!response) return

    const settings = unwrapSettings(response)
    const rawHours = read(settings, 'operatingHours', 'OperatingHours')
    const hours = normalizeHours(rawHours)
    const firstOpenDay = hours.find((entry) => entry.isOpen)

    const businessHoursLabel = firstOpenDay
      ? `${formatOperatingTime(firstOpenDay.openTime)} – ${formatOperatingTime(firstOpenDay.closeTime)}`
      : 'Closed'

    setStore((current) => ({
      ...current,
      storeName: read(settings, 'storeName', 'StoreName') ?? current.storeName,
      address: read(settings, 'address', 'Address') ?? '',
      contactNumber: read(settings, 'contactNumber', 'ContactNumber') ?? '',
      email: read(settings, 'email', 'Email') ?? '',
      logoPath: read(settings, 'logoPath', 'LogoPath') || '',
      logoFilename: (read(settings, 'logoPath', 'LogoPath') || '').split('/').pop(),
      operatingHours: hours,
      businessHoursLabel,
    }))
  }, [])

  const refreshStoreSettings = useCallback(async () => {
    const settings = await getStoreSettings()
    applyServerSettings(settings)
    return settings
  }, [applyServerSettings])

  const refreshPaymentSettings = useCallback(async () => {
    const response = await getPaymentSettings()

    if (!response) return null

    const settings = normalizePaymentSettings(response)

    setPaymentSettings(settings)

    setStore((current) => ({
      ...current,
      paymentMethods: getEnabledPaymentMethods(settings),
    }))

    return response
  }, [])

  useEffect(() => {
    refreshStoreSettings().catch((error) => {
      console.error('Could not load store settings:', error)
    })

    refreshPaymentSettings().catch((error) => {
      console.error('Could not load payment settings:', error)
    })
  }, [refreshStoreSettings, refreshPaymentSettings])

  const saveStoreLogo = useCallback(async (file) => {
    const result = await uploadStoreLogoApi(file)
    const settings = unwrapSettings(result)
    const logoPath = read(settings, 'logoPath', 'LogoPath') || ''

    setStore((current) => ({
      ...current,
      logoPath,
      logoFilename: logoPath.split('/').pop(),
    }))

    setSaveFeedback({ screen: 'store-logo', savedAt: Date.now() })
    return result
  }, [])

  const updateStoreProfile = useCallback(async (changes) => {
    const result = await updateStoreProfileApi(changes)
    const settings = unwrapSettings(result)

    setStore((current) => ({
      ...current,
      storeName: read(settings, 'storeName', 'StoreName') ?? changes.storeName,
      address: read(settings, 'address', 'Address') ?? changes.address,
      contactNumber: read(settings, 'contactNumber', 'ContactNumber') ?? changes.contactNumber,
      email: read(settings, 'email', 'Email') ?? changes.email,
    }))

    setSaveFeedback({ screen: 'store-profile', savedAt: Date.now() })
    return result
  }, [])

  const saveOperatingHours = useCallback(async (hours) => {
    const result = await updateStoreOperatingHours(hours)
    const settings = unwrapSettings(result)
    const updatedHours = normalizeHours(
      read(settings, 'operatingHours', 'OperatingHours') || hours
    )

    const firstOpenDay = updatedHours.find((entry) => entry.isOpen)

    setStore((current) => ({
      ...current,
      operatingHours: updatedHours,
      businessHoursLabel: firstOpenDay
        ? `${formatOperatingTime(firstOpenDay.openTime)} – ${formatOperatingTime(firstOpenDay.closeTime)}`
        : 'Closed',
    }))

    setSaveFeedback({ screen: 'operating-hours', savedAt: Date.now() })
    return result
  }, [])

  const savePaymentSettings = useCallback(async (settings) => {
    const result = await updatePaymentSettingsApi({
      cashEnabled: Boolean(settings.enabledMethods.cash),
      gCashEnabled: Boolean(settings.enabledMethods.gcash),
      cashOnDeliveryEnabled: Boolean(settings.cashOnDelivery),
    })

    const updatedSettings = normalizePaymentSettings(result)

    setPaymentSettings(updatedSettings)

    setStore((current) => ({
      ...current,
      paymentMethods: getEnabledPaymentMethods(updatedSettings),
    }))

    setSaveFeedback({ screen: 'payment-settings', savedAt: Date.now() })

    return result
  }, [])

  const clearSaveFeedback = useCallback(() => {
    setSaveFeedback(null)
  }, [])

  const value = useMemo(() => ({
    store,
    paymentSettings,
    saveFeedback,
    refreshStoreSettings,
    refreshPaymentSettings,
    saveStoreLogo,
    updateStoreProfile,
    saveOperatingHours,
    savePaymentSettings,
    clearSaveFeedback,
  }), [
    store,
    paymentSettings,
    saveFeedback,
    refreshStoreSettings,
    refreshPaymentSettings,
    saveStoreLogo,
    updateStoreProfile,
    saveOperatingHours,
    savePaymentSettings,
    clearSaveFeedback,
  ])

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

  const [hour, minute] = String(time).slice(0, 5).split(':').map(Number)
  const period = hour >= 12 ? 'PM' : 'AM'
  const displayHour = hour % 12 || 12

  return `${displayHour}:${String(minute).padStart(2, '0')} ${period}`
}
