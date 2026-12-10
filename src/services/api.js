
import {
  HubConnectionBuilder,
  LogLevel,
} from '@microsoft/signalr'
import {
  findDemoAccount,
  getDemoToken,
  getDemoUserFromToken,
  isDemoToken,
  requestDemoApi,
} from './demoApi.js'
import {
  findMockAccount,
  getMockToken,
  getMockUserFromToken,
  isMockToken,
  requestMockApi,
  saveMockProfilePicture,
} from '../mocks/mockAuthAndOrders.js'
import {
  API_BASE_URL,
  ALLOW_DEMO_MODE,
  backendFileUrl,
} from '../config.js'

const TOKEN_KEY = 'aquatrack_token'
const MOCK_MODE_ENABLED = import.meta.env.VITE_USE_MOCK === 'true'
const DEMO_AUTH_ENABLED =
  ALLOW_DEMO_MODE && import.meta.env.VITE_DEMO_AUTH !== 'false'

class ApiRequestError extends Error {
  constructor(message, status) {
    super(message)
    this.name = 'ApiRequestError'
    this.status = status
  }
}

function isBackendUnavailable(error) {
  return error instanceof TypeError || error.status >= 500
}

export function getBackendAssetUrl(path) {
  return backendFileUrl(path)
}

export const AUTH_EXPIRED_EVENT = 'aquatrack-auth-expired'

// ===============================
// API HELPER
// ===============================

async function apiRequest(endpoint, options = {}) {
  const isLoginRequest =
    endpoint === '/Auth/login' &&
    (options.method || 'GET').toUpperCase() === 'POST'

  const token = isLoginRequest ? null : sessionStorage.getItem(TOKEN_KEY)

  if (!isLoginRequest && isMockToken(token)) {
    if (!MOCK_MODE_ENABLED) {
      sessionStorage.removeItem(TOKEN_KEY)
      throw new Error('Mock authentication is disabled. Please log in again.')
    }

    const user = getMockUserFromToken(token)
    if (!user) {
      sessionStorage.removeItem(TOKEN_KEY)
      throw new Error('Mock session is invalid. Please log in again.')
    }

    return await requestMockApi(endpoint, options, user)
  }

  if (!isLoginRequest && isDemoToken(token)) {
    if (!DEMO_AUTH_ENABLED) {
      throw new Error('Demo authentication is disabled.')
    }

    const user = getDemoUserFromToken(token)

    if (!user) {
      sessionStorage.removeItem(TOKEN_KEY)
      throw new Error('Demo session is invalid. Please log in again.')
    }

    return await requestDemoApi(endpoint, options, user)
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  })

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    if (response.status === 401 && token) {
      sessionStorage.removeItem(TOKEN_KEY)
      window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT))
    }

    throw new ApiRequestError(
      data?.message ||
      data?.title ||
      `Request failed (${response.status})`,
      response.status
    )
  }

  return data
}

async function apiArrayRequest(endpoint, options = {}) {
  const data = await apiRequest(endpoint, options)

  if (!Array.isArray(data)) {
    throw new Error(`Unexpected response from ${endpoint}.`)
  }

  return data
}

// ===============================
// USER FORMAT
// ===============================

export function formatProfileAddress(profile = {}) {
  const address = String(profile.address || '').trim()
  if (address) return address

  return [
    profile.barangay,
    profile.municipality,
    profile.province,
    profile.additionalNotes,
  ]
    .map((part) => String(part || '').trim())
    .filter(Boolean)
    .join(', ')
}

export function getProfileAddressFields(profile = {}) {
  const fields = {
    barangay: String(profile.barangay || '').trim(),
    municipality: String(profile.municipality || '').trim(),
    province: String(profile.province || '').trim(),
    additionalNotes: String(profile.additionalNotes || '').trim(),
  }

  if (
    !Object.values(fields).some(Boolean) &&
    String(profile.address || '').trim()
  ) {
    fields.additionalNotes = String(profile.address).trim()
  }

  return fields
}

function formatUser(profile) {
  const profilePicture =
    profile.profilePicturePath ||
    profile.avatarUrl ||
    profile.profilePicture ||
    profile.photoUrl ||
    ''

  const normalizedId =
    profile.userId ??
    profile.id ??
    profile.customerId ??
    profile.CustomerId ??
    null

  const normalizedRole =
    String(profile.role ?? profile.accountType ?? 'customer').toLowerCase()

  return {
    id: normalizedId,
    userId: normalizedId,
    customerId: profile.customerId ?? normalizedId,
    name: profile.fullName,
    fullName: profile.fullName,
    email: profile.email,
    phoneNumber: profile.phoneNumber || '',
    address: formatProfileAddress(profile),
    barangay: profile.barangay || '',
    municipality: profile.municipality || '',
    province: profile.province || '',
    additionalNotes: profile.additionalNotes || '',
    licenseNumber: profile.licenseNumber || '',
    profilePicturePath: profile.profilePicturePath || '',
    avatarUrl: profile.avatarUrl || profilePicture,
    profilePicture,
    photoUrl: profile.photoUrl || profilePicture,
    isActive: profile.isActive ?? true,
    role: normalizedRole,
    accountType: normalizedRole,
  }
}

function formatMockUser(profile) {
  return {
    ...formatUser(profile),
    ...(profile.vehicleType ? { vehicleType: profile.vehicleType } : {}),
    ...(profile.licensePlate ? { licensePlate: profile.licensePlate } : {}),
    ...(profile.shiftStatus ? { shiftStatus: profile.shiftStatus } : {}),
  }
}

function isAdminRole(role) {
  const normalizedRole = String(role || '').trim().toLowerCase()
  return normalizedRole === 'admin' || normalizedRole === 'administrator'
}

function getTokenUser(token) {
  if (isMockToken(token)) return getMockUserFromToken(token)
  if (isDemoToken(token)) return getDemoUserFromToken(token)
  return null
}

// ===============================
// PROFILE
// ===============================

export async function getProfile() {
  const profile = await apiRequest('/Profile/me', { method: 'GET' })
  return {
    ...profile,
    address: formatProfileAddress(profile),
  }
}

export async function login(email, password) {
  if (MOCK_MODE_ENABLED && email.trim().toLowerCase().endsWith('@aquatrack.demo')) {
    const mockUser = findMockAccount(email, password)
    if (!mockUser) {
      sessionStorage.removeItem(TOKEN_KEY)
      throw new Error('Invalid email or password.')
    }

    const token = getMockToken(mockUser)
    sessionStorage.setItem(TOKEN_KEY, token)
    return {
      token,
      user: formatMockUser(mockUser),
    }
  }

  const demoUser = findDemoAccount(email, password)

  try {
    const response = await apiRequest('/Auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: email.trim(),
        password,
      }),
    })

    if (!response.token) {
      throw new Error('Login succeeded, but no token was returned.')
    }

    sessionStorage.setItem(TOKEN_KEY, response.token)

    const profile = await apiRequest('/Profile/me')

    return {
      token: response.token,
      user: formatUser(profile),
    }
  } catch (error) {
    sessionStorage.removeItem(TOKEN_KEY)

    const canUseDemoFallback =
      isBackendUnavailable(error) || error.status === 401

    if (DEMO_AUTH_ENABLED && demoUser && canUseDemoFallback) {
      const token = getDemoToken(demoUser)
      sessionStorage.setItem(TOKEN_KEY, token)

      return {
        token,
        user: formatUser(demoUser),
      }
    }

    throw error
  }
}

export async function restoreSession() {
  const token = sessionStorage.getItem(TOKEN_KEY)

  if (!token) return null

  try {
    const profile = await apiRequest('/Profile/me')
    return isMockToken(token) ? formatMockUser(profile) : formatUser(profile)
  } catch {
    sessionStorage.removeItem(TOKEN_KEY)
    return null
  }
}

export async function logout() {
  sessionStorage.removeItem(TOKEN_KEY)
}

// ===============================
// PROFILE UPDATES
// ===============================

export async function updateRiderProfile(profile) {
  const token = sessionStorage.getItem(TOKEN_KEY)

  if (!token) {
    throw new Error('You are not logged in. Please login again.')
  }

  const locationFields = getProfileAddressFields(profile)
  const response = await apiRequest('/Profile/me', {
    method: 'PUT',
    body: JSON.stringify({
      fullName: profile.fullName,
      phoneNumber: profile.phoneNumber,
      ...locationFields,
      address: formatProfileAddress({ ...locationFields, address: '' }),
      licenseNumber: profile.licenseNumber,
    }),
  })

  return isMockToken(token) ? formatMockUser(response) : formatUser(response)
}

export async function updateAdminProfile(profile) {
  const token = sessionStorage.getItem(TOKEN_KEY)

  if (!token) {
    throw new Error('You are not logged in. Please login again.')
  }

  const user = getTokenUser(token)
  if ((isMockToken(token) || isDemoToken(token)) && !user) {
    throw new Error('Your session is invalid. Please log in again.')
  }
  if (user && !isAdminRole(user.role ?? user.accountType)) {
    throw new Error('Please log in using your administrator account.')
  }

  const locationFields = getProfileAddressFields(profile)
  const response = await apiRequest('/Profile/me', {
    method: 'PUT',
    body: JSON.stringify({
      fullName: profile.fullName,
      phoneNumber: profile.phoneNumber,
      ...locationFields,
      address: formatProfileAddress({ ...locationFields, address: '' }),
    }),
  })

  return isMockToken(token) ? formatMockUser(response) : formatUser(response)
}

export async function updateProfile(email, updates) {
  const token = sessionStorage.getItem(TOKEN_KEY)

  if (!token) {
    throw new Error('You are not logged in. Please login again.')
  }

  const address = [
    updates.barangay,
    updates.municipality,
    updates.province,
    updates.additionalNotes,
  ]
    .map((part) => String(part || '').trim())
    .filter(Boolean)
    .join(', ')

  const result = await apiRequest('/Profile/me', {
    method: 'PUT',
    body: JSON.stringify({
      fullName: updates.fullName,
      phoneNumber: updates.mobileNumber,
      address,
      barangay: String(updates.barangay || '').trim(),
      municipality: String(updates.municipality || '').trim(),
      province: String(updates.province || '').trim(),
      additionalNotes: String(updates.additionalNotes || '').trim(),
    }),
  })

  return {
    updated: true,
    data: result,
  }
}

async function readProfilePictureDataUrl(file) {
  const imageUrl = URL.createObjectURL(file)

  try {
    const image = await new Promise((resolve, reject) => {
      const loadedImage = new Image()
      loadedImage.onload = () => resolve(loadedImage)
      loadedImage.onerror = () => reject(new Error('Could not read the selected profile picture.'))
      loadedImage.src = imageUrl
    })
    const maxDimension = 512
    const scale = Math.min(
      1,
      maxDimension / image.width,
      maxDimension / image.height
    )
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(image.width * scale))
    canvas.height = Math.max(1, Math.round(image.height * scale))

    const context = canvas.getContext('2d')
    if (!context) {
      throw new Error('Could not process the selected profile picture.')
    }

    context.drawImage(image, 0, 0, canvas.width, canvas.height)
    const compressedImage = await new Promise((resolve, reject) => {
      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(blob)
          } else {
            reject(new Error('Could not compress the selected profile picture.'))
          }
        },
        'image/jpeg',
        0.82
      )
    })

    return await new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          resolve(reader.result)
        } else {
          reject(new Error('Could not read the selected profile picture.'))
        }
      }
      reader.onerror = () => reject(new Error('Could not read the selected profile picture.'))
      reader.readAsDataURL(compressedImage)
    })
  } finally {
    URL.revokeObjectURL(imageUrl)
  }
}

export async function compressProfilePicture(file) {
  if (!file) {
    throw new Error('Please select a profile picture.')
  }

  return await readProfilePictureDataUrl(file)
}

export async function uploadProfilePicture(file) {
  const token = sessionStorage.getItem(TOKEN_KEY)

  if (!token) {
    throw new Error('Please log in before uploading a profile picture.')
  }

  if (!file) {
    throw new Error('Please select a profile picture.')
  }

  if (isMockToken(token)) {
    if (!MOCK_MODE_ENABLED) {
      throw new Error('Mock authentication is disabled. Please log in again.')
    }

    const user = getMockUserFromToken(token)
    if (!user) throw new Error('Mock session is invalid. Please log in again.')

    const dataUrl = await readProfilePictureDataUrl(file)
    return saveMockProfilePicture(dataUrl, user)
  }

  if (isDemoToken(token)) {
    if (!DEMO_AUTH_ENABLED) {
      throw new Error('Demo authentication is disabled. Please log in again.')
    }

    const user = getDemoUserFromToken(token)
    const role = String(user?.role ?? user?.accountType ?? '').toLowerCase()
    if (role !== 'customer' && !isAdminRole(role)) {
      throw new Error('Please log in using your administrator account.')
    }

    return {
      profilePicturePath: await readProfilePictureDataUrl(file),
    }
  }

  const formData = new FormData()
  formData.append('file', file)

  const response = await fetch(`${API_BASE_URL}/Profile/me/profile-picture`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
    },
    body: formData,
  })

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(
      data?.message ||
      data?.title ||
      `Failed to upload profile picture (${response.status}).`
    )
  }

  return data
}

export function getProfilePictureUrl(path) {
  if (path?.startsWith('data:')) return path
  return backendFileUrl(path)
}

// ===============================
// AUTHENTICATION
// ===============================

export async function sendVerificationCode({ email }) {
  if (!email?.trim()) {
    throw new Error('Please enter your email address.')
  }

  return await apiRequest('/Auth/register', {
    method: 'POST',
    body: JSON.stringify({ email: email.trim() }),
  })
}

export async function verifyRegistration({
  fullName,
  email,
  password,
  phoneNumber,
  barangay,
  municipality,
  province,
  code,
}) {
  const normalizedBarangay = String(barangay || '').trim()
  const normalizedMunicipality = String(municipality || '').trim()
  const normalizedProvince = String(province || '').trim()

  return await apiRequest('/Auth/verify-registration', {
    method: 'POST',
    body: JSON.stringify({
      fullName: fullName.trim(),
      email: email.trim(),
      password,
      phoneNumber: phoneNumber.trim(),
      barangay: normalizedBarangay,
      municipality: normalizedMunicipality,
      province: normalizedProvince,
      address: [
        normalizedBarangay,
        normalizedMunicipality,
        normalizedProvince,
      ].filter(Boolean).join(', '),
      code: code.trim(),
    }),
  })
}

export async function register({ email }) {
  return await sendVerificationCode({ email })
}

export async function forgotPassword(email) {
  return await apiRequest('/Auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email: email.trim() }),
  })
}

export async function resetPassword(email, code, newPassword) {
  return await apiRequest('/Auth/reset-password', {
    method: 'POST',
    body: JSON.stringify({
      email: email.trim(),
      code: code.trim(),
      newPassword,
    }),
  })
}

export async function updatePassword(email, currentPassword, newPassword) {
  return await apiRequest('/Auth/change-password', {
    method: 'PUT',
    body: JSON.stringify({
      currentPassword,
      newPassword,
    }),
  })
}

// ===============================
// ADMIN ACCOUNTS
// ===============================

export async function createRider({
  name,
  fullName,
  email,
  phone,
  phoneNumber,
  licenseNumber,
  password,
  confirmPassword,
}) {
  return await apiRequest('/Admin/riders', {
    method: 'POST',
    body: JSON.stringify({
      fullName: (fullName || name || '').trim(),
      email: email.trim(),
      phoneNumber: (phoneNumber || phone || '').trim(),
      licenseNumber: licenseNumber.trim(),
      password,
      confirmPassword,
    }),
  })
}

export async function createAdmin({
  name,
  fullName,
  email,
  phone,
  phoneNumber,
  password,
  confirmPassword,
}) {
  return await apiRequest('/Admin/admins', {
    method: 'POST',
    body: JSON.stringify({
      fullName: (fullName || name || '').trim(),
      email: email.trim(),
      phoneNumber: (phoneNumber || phone || '').trim(),
      password,
      confirmPassword,
    }),
  })
}

export async function getAdminRiders() {
  return await apiRequest('/Admin/riders', { method: 'GET' })
}

export async function getAdminCustomers() {
  return await apiRequest('/Admin/customers', { method: 'GET' })
}

export async function getAdminAdmins() {
  return await apiRequest('/Admin/admins', { method: 'GET' })
}

export async function getAdminRiderById(riderId) {
  return await apiRequest(`/Admin/riders/${riderId}`, { method: 'GET' })
}

export async function updateRiderStatus(riderId, isActive) {
  return await apiRequest(`/Admin/riders/${riderId}/status`, {
    method: 'PUT',
    body: JSON.stringify({ isActive }),
  })
}

export async function assignRiderToOrder(orderId, riderId) {
  return await apiRequest(`/Admin/orders/${orderId}/assign-rider`, {
    method: 'PUT',
    body: JSON.stringify({ riderId }),
  })
}

export async function getAdminCustomerOrders(customerId) {
  return await apiRequest(
    `/Admin/customers/${encodeURIComponent(customerId)}/orders`,
    { method: 'GET' }
  )
}

// ===============================
// CUSTOMER ORDERS
// ===============================

export async function createOrder(orderData) {
  return await apiRequest('/Orders', {
    method: 'POST',
    body: JSON.stringify({
      gallons: orderData.gallons,
      orderType: orderData.orderType,
      address: orderData.address || '',
      paymentMethod: orderData.paymentMethod,
      gCashReferenceNumber:
        orderData.gCashReferenceNumber ?? null,
      submittedAmount:
        orderData.submittedAmount ?? null,
      latitude: orderData.latitude ?? null,
      longitude: orderData.longitude ?? null,
    }),
  })
}

export async function submitAdditionalPayment(orderId, paymentData) {
  return await apiRequest(`/Orders/${orderId}/payments`, {
    method: 'POST',
    body: JSON.stringify({
      gCashReferenceNumber: paymentData.gCashReferenceNumber,
      submittedAmount: Number(paymentData.submittedAmount),
    }),
  })
}

export async function getMyOrders() {
  return await apiArrayRequest('/Orders/my-orders', {
    method: 'GET',
  })
}

export async function getAllOrders() {
  return await apiArrayRequest('/Orders/all', {
    method: 'GET',
  })
}

export async function getOrderById(orderId) {
  return await apiRequest(`/Orders/${orderId}`, {
    method: 'GET',
  })
}

export async function updateOrderStatus(orderId, status) {
  return await apiRequest(`/Orders/${orderId}/status`, {
    method: 'PUT',
    body: JSON.stringify({ status }),
  })
}

export async function updatePaymentStatus(
  orderId,
  paymentStatus,
  details = {}
) {
  return await apiRequest(`/Orders/${orderId}/payment-status`, {
    method: 'PUT',
    body: JSON.stringify({
      paymentStatus,
      paymentTransactionId:
        details.paymentTransactionId ?? null,
      receivedAmount:
        details.receivedAmount == null
          ? null
          : Number(details.receivedAmount),
      rejectionReason:
        details.rejectionReason ?? null,
    }),
  })
}

export async function cancelOrder(orderId) {
  return await apiRequest(`/Orders/${orderId}/cancel`, {
    method: 'PUT',
  })
}

export async function confirmPickup(orderId) {
  return await apiRequest(`/Orders/${orderId}/confirm-pickup`, {
    method: 'PUT',
  })
}

// CUSTOMER: CONFIRM DELIVERY RECEIPT
export async function confirmDelivery(orderId) {
  return await apiRequest(`/Orders/${orderId}/confirm-delivery`, {
    method: 'PUT',
  })
}

// ===============================
// CURRENT CUSTOMER ORDER
// ===============================

export async function getCurrentOrder() {
  const response = await getMyOrders()

  const orders = Array.isArray(response)
    ? response
    : response?.orders || response?.data || response?.$values || []

  const activeStatuses = new Set([
    'pending',
    'processing',
    'preparing',
    'ready for pickup',
    'accepted',
    'out for delivery',
    'delivered',
  ])

  const order = (Array.isArray(orders) ? orders : [])
    .filter((item) =>
      activeStatuses.has(
        String(item.status ?? item.Status ?? '').toLowerCase()
      )
    )
    .sort(
      (a, b) =>
        new Date(b.orderDate || b.OrderDate || 0).getTime() -
        new Date(a.orderDate || a.OrderDate || 0).getTime()
    )[0]

  if (!order) return null

  const gallons = order.gallons ?? order.Gallons ?? 0
  const orderType = order.orderType ?? order.OrderType ?? 'Delivery'

  return {
    id: order.orderId ?? order.OrderId,
    status: order.status ?? order.Status ?? 'Pending',
    orderType,
    items: `${gallons} gallon${Number(gallons) === 1 ? '' : 's'} · ${orderType}`,
    orderDate: order.orderDate ?? order.OrderDate ?? null,
  }
}

// ===============================
// RECEIPTS
// ===============================

export function mapOrderToReceipt(order) {
  const orderId =
    order.orderId ?? order.OrderId ?? order.id ?? order.Id

  const gallons = Number(
    order.gallons ?? order.Gallons ?? order.quantity ?? order.Quantity ?? 0
  )

  const totalAmount = Number(
    order.totalAmount ?? order.TotalAmount ?? order.amount ?? order.Amount ?? 0
  )

  const subtotal = Number(
    order.subtotal ?? order.Subtotal ?? gallons * 25
  )

  const deliveryFee = Number(
    order.deliveryFee ??
    order.DeliveryFee ??
    Math.max(totalAmount - subtotal, 0)
  )

  const sourceItems = order.items ?? order.Items

  const items = Array.isArray(sourceItems) && sourceItems.length
    ? sourceItems.map((item) => ({
        productName:
          item.productName ?? item.ProductName ?? 'Drinking water refill',
        quantity: Number(item.quantity ?? item.Quantity ?? gallons),
        unit: item.unit ?? item.Unit ?? 'gallon',
        unitPrice: Number(item.unitPrice ?? item.UnitPrice ?? 25),
        lineTotal: Number(
          item.lineTotal ??
          item.LineTotal ??
          Number(item.quantity ?? item.Quantity ?? gallons) *
            Number(item.unitPrice ?? item.UnitPrice ?? 25)
        ),
      }))
    : [{
        productName: 'Drinking water refill',
        quantity: gallons,
        unit: 'gallon',
        unitPrice: 25,
        lineTotal: subtotal,
      }]

  return {
    id: String(orderId ?? ''),
    receiptNumber: String(
      order.receiptNumber ??
      order.ReceiptNumber ??
      `Order #${orderId ?? ''}`
    ),
    orderDate: String(
      order.orderDate ??
      order.OrderDate ??
      order.date ??
      order.Date ??
      ''
    ),
    orderStatus: order.status ?? order.Status ?? 'Pending',
    paymentMethod: order.paymentMethod ?? order.PaymentMethod ?? 'Cash',
    items,
    subtotal,
    deliveryFee,
    totalAmount,
    paymentStatus:
      order.paymentStatus ?? order.PaymentStatus ?? 'Not Required',
  }
}

export async function getMyReceipts() {
  const orders = await getMyOrders()
  return orders.map(mapOrderToReceipt)
}

// ===============================
// CUSTOMER NOTIFICATIONS
// ===============================

export async function getNotifications() {
  return await apiArrayRequest('/Notifications', {
    method: 'GET',
  })
}

export async function markNotificationAsRead(notificationId) {
  return await apiRequest(`/Notifications/${notificationId}/read`, {
    method: 'PUT',
  })
}

// ===============================
// RIDER ORDERS
// ===============================

function formatRiderOrder(order) {
  const rawStatus = order.status || 'Pending'
  const normalizedStatus = rawStatus.toLowerCase()

  const statusMap = {
    pending: {
      status: 'pending',
      statusClass: 'pending',
      statusLabel: 'Pending',
    },
    processing: {
      status: 'preparing',
      statusClass: 'preparing',
      statusLabel: 'Preparing',
    },
    preparing: {
      status: 'preparing',
      statusClass: 'preparing',
      statusLabel: 'Preparing',
    },
    accepted: {
      status: 'accepted',
      statusClass: 'accepted',
      statusLabel: 'Accepted',
    },
    'out for delivery': {
      status: 'out_for_delivery',
      statusClass: 'out-for-delivery',
      statusLabel: 'Out for Delivery',
    },
    delivered: {
      status: 'delivered',
      statusClass: 'delivered',
      statusLabel: 'Awaiting Customer Confirmation',
    },
    completed: {
      status: 'completed',
      statusClass: 'completed',
      statusLabel: 'Completed',
    },
    cancelled: {
      status: 'cancelled',
      statusClass: 'cancelled',
      statusLabel: 'Cancelled',
    },
  }

  const status =
    statusMap[normalizedStatus] || {
      status: normalizedStatus.replaceAll(' ', '_'),
      statusClass: 'preparing',
      statusLabel: rawStatus,
    }

  const orderDate = order.orderDate ? new Date(order.orderDate) : null
  const validDate =
    orderDate && !Number.isNaN(orderDate.getTime())

  return {
    id: order.orderId,
    orderId: order.orderId,
    customer: order.customerName || 'Customer',
    customerName: order.customerName || 'Customer',
    phone: order.customerPhoneNumber || '',
    customerPhoneNumber: order.customerPhoneNumber || '',
    location: order.address || 'No delivery address',
    address: order.address || '',
    items: `${order.gallons} Gallons`,
    gallons: order.gallons,
    time: validDate
      ? orderDate.toLocaleString([], {
          dateStyle: 'medium',
          timeStyle: 'short',
        })
      : 'Date unavailable',
    date: validDate
      ? orderDate.toLocaleDateString([], {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        })
      : 'Date unavailable',
    orderDate: order.orderDate,
    paymentMethod: order.paymentMethod || '',
    paymentStatus: order.paymentStatus || 'Not Required',
    totalAmount: order.totalAmount,
    borrowedContainerCount: order.borrowedContainerCount ?? 0,
    jugStyle: order.jugStyle || '',
    waterType: order.waterType || '',
    latitude: order.latitude,
    longitude: order.longitude,
    ...status,
  }
}

export async function getRiderAllOrders() {
  const orders = await apiArrayRequest('/Orders/rider/my-orders', {
    method: 'GET',
  })

  return orders.map(formatRiderOrder)
}

export async function getRiderOrderById(orderId) {
  const order = await apiRequest(`/Orders/rider/my-orders/${orderId}`, {
    method: 'GET',
  })

  return formatRiderOrder(order)
}

// RIDER: ACCEPT ASSIGNED ORDER
export async function acceptRiderOrder(orderId) {
  return await apiRequest(`/Orders/rider/my-orders/${orderId}/accept`, {
    method: 'PUT',
  })
}

// RIDER: START DELIVERY
export async function startRiderDelivery(orderId) {
  return await apiRequest(`/Orders/rider/my-orders/${orderId}/start-delivery`, {
    method: 'PUT',
  })
}

// RIDER: GET ACTIVE ORDERS
export async function getRiderActiveOrders() {
  const orders = await getRiderAllOrders()

  return orders.filter(
    (order) =>
      order.status !== 'completed' &&
      order.status !== 'cancelled'
  )
}

// RIDER: GET COMPLETED ORDERS
export async function getRiderCompletedOrders() {
  const orders = await getRiderAllOrders()

  return orders.filter((order) => order.status === 'completed')
}

// RIDER: GET CURRENT ACTIVE DELIVERY
export async function getRiderActiveDelivery() {
  const orders = await getRiderAllOrders()

  return orders.find(
    (order) => order.status === 'out_for_delivery'
  ) || null
}

// RIDER: GET UPCOMING ORDERS
export async function getRiderUpcomingOrders() {
  const orders = await getRiderAllOrders()

  return orders.filter(
    (order) =>
      order.status === 'pending' ||
      order.status === 'preparing' ||
      order.status === 'accepted'
  )
}

// RIDER: MARK ORDER AS DELIVERED
export async function markRiderOrderDelivered(orderId) {
  return await apiRequest(`/Orders/rider/my-orders/${orderId}/deliver`, {
    method: 'PUT',
  })
}

// ===============================
// PAYMENT SETTINGS
// ===============================


export async function getPaymentSettings() {
  if (isMockToken(sessionStorage.getItem(TOKEN_KEY))) {
    if (!MOCK_MODE_ENABLED) {
      throw new Error('Mock authentication is disabled. Please log in again.')
    }

    return await apiRequest('/PaymentSettings', { method: 'GET' })
  }

  if (isDemoToken(sessionStorage.getItem(TOKEN_KEY))) {
    return null
  }

  try {
    const response = await fetch(`${API_BASE_URL}/PaymentSettings`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
    })

    const data = await response.json().catch(() => null)

    if (response.status === 404) return null

    if (!response.ok) {
      throw new Error(
        data?.message ||
        data?.title ||
        `Failed to load payment settings (${response.status}).`
      )
    }

    return data
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(
        'Cannot connect to the backend. Please make sure the API is running.'
      )
    }

    throw error
  }
}

export async function updatePaymentSettings({
  gCashAccountName,
  gCashMobileNumber,
  qrCode,
  cashEnabled,
  gCashEnabled,
  cashOnDeliveryEnabled,
}) {
  const token = sessionStorage.getItem(TOKEN_KEY)

  if (!token) {
    throw new Error('You are not logged in. Please login again.')
  }

  if (isDemoToken(token)) {
    throw new Error('Payment settings cannot be changed in demo mode.')
  }

  if (
    gCashAccountName !== undefined &&
    !gCashAccountName?.trim()
  ) {
    throw new Error('GCash account name is required.')
  }

  if (
    gCashMobileNumber !== undefined &&
    !gCashMobileNumber?.trim()
  ) {
    throw new Error('GCash mobile number is required.')
  }

  if (isMockToken(token)) {
    if (!MOCK_MODE_ENABLED) {
      throw new Error('Mock authentication is disabled. Please log in again.')
    }

    let qrCodePath

    if (qrCode) {
      qrCodePath = await new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(reader.result)
        reader.onerror = () =>
          reject(new Error('Could not read the selected GCash QR code.'))
        reader.readAsDataURL(qrCode)
      })
    }

    return await apiRequest('/PaymentSettings', {
      method: 'PUT',
      body: JSON.stringify({
        ...(gCashAccountName !== undefined
          ? { gCashAccountName: gCashAccountName.trim() }
          : {}),
        ...(gCashMobileNumber !== undefined
          ? { gCashMobileNumber: gCashMobileNumber.trim() }
          : {}),
        ...(qrCodePath ? { qrCodePath } : {}),
        ...(cashEnabled !== undefined ? { cashEnabled } : {}),
        ...(gCashEnabled !== undefined ? { gCashEnabled } : {}),
        ...(cashOnDeliveryEnabled !== undefined
          ? { cashOnDeliveryEnabled }
          : {}),
      }),
    })
  }

  const formData = new FormData()

  if (gCashAccountName !== undefined) {
    formData.append('GCashAccountName', gCashAccountName.trim())
  }

  if (gCashMobileNumber !== undefined) {
    formData.append('GCashMobileNumber', gCashMobileNumber.trim())
  }

  if (qrCode) {
    formData.append('QrCode', qrCode)
  }

  if (cashEnabled !== undefined) {
    formData.append('CashEnabled', String(cashEnabled))
  }

  if (gCashEnabled !== undefined) {
    formData.append('GCashEnabled', String(gCashEnabled))
  }

  if (cashOnDeliveryEnabled !== undefined) {
    formData.append('CashOnDeliveryEnabled', String(cashOnDeliveryEnabled))
  }

  try {
    const response = await fetch(`${API_BASE_URL}/PaymentSettings`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
      body: formData,
    })

    const data = await response.json().catch(() => null)

    if (!response.ok) {
      throw new Error(
        data?.message ||
        data?.title ||
        `Failed to save payment settings (${response.status}).`
      )
    }

    return data
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(
        'Cannot connect to the backend. Please make sure the API is running.'
      )
    }

    throw error
  }
}


// ===============================
// ADMIN SECURITY SETTINGS
// ===============================

export async function getSecuritySettings() {
  return await apiRequest('/AdminSecurity/settings', {
    method: 'GET',
  })
}

export async function updateSecuritySettings({
  maxFailedLoginAttempts,
  lockoutDurationMinutes,
}) {
  return await apiRequest('/AdminSecurity/settings', {
    method: 'PUT',
    body: JSON.stringify({
      maxFailedLoginAttempts,
      lockoutDurationMinutes,
    }),
  })
}

// ===============================
// ADMIN ACTIVITY LOGS
// ===============================

export async function getAdminActivityLogs(limit = 100) {
  return await apiRequest(`/AdminActivityLogs?limit=${limit}`, {
    method: 'GET',
  })
}

// ===============================
// ADMIN LOGIN HISTORY
// ===============================

export async function getAdminLoginHistory(limit = 100) {
  return await apiRequest(`/AdminLoginHistory?limit=${limit}`, {
    method: 'GET',
  })
}

// ===============================
// ADMIN ACTIVE SESSIONS
// ===============================

export async function getAdminActiveSessions() {
  return await apiRequest('/AdminActiveSessions', {
    method: 'GET',
  })
}

export async function revokeAdminActiveSession(sessionId) {
  return await apiRequest(
    `/AdminActiveSessions/${encodeURIComponent(sessionId)}`,
    { method: 'DELETE' }
  )
}

export async function revokeOtherAdminActiveSessions() {
  return await apiRequest('/AdminActiveSessions/others', {
    method: 'DELETE',
  })
}

// ===============================
// STORE SETTINGS
// ===============================

export async function getStoreSettings() {
  try {
    return await apiRequest('/StoreSettings', {
      method: 'GET',
    })
  } catch (error) {
    if (DEMO_AUTH_ENABLED && isBackendUnavailable(error)) {
      return {
        storeName: 'Kaya Mart',
        address: '',
        contactNumber: '',
        email: '',
        operatingHours: [],
        logoPath: '',
        updatedAt: null,
      }
    }

    throw error
  }
}

export async function updateStoreProfile(settings) {
  return await apiRequest('/StoreSettings/profile', {
    method: 'PUT',
    body: JSON.stringify({
      storeName: settings.storeName,
      address: settings.address,
      contactNumber: settings.contactNumber,
      email: settings.email,
    }),
  })
}

export async function updateStoreOperatingHours(operatingHours) {
  return await apiRequest('/StoreSettings/operating-hours', {
    method: 'PUT',
    body: JSON.stringify({ operatingHours }),
  })
}

export async function uploadStoreLogo(file) {
  const token = sessionStorage.getItem(TOKEN_KEY)

  if (!token || isDemoToken(token) || (isMockToken(token) && !MOCK_MODE_ENABLED)) {
    throw new Error('Please log in using your administrator account.')
  }

  if (!file) {
    throw new Error('Please select a store logo.')
  }

  if (isMockToken(token)) {
    const logoPath = await new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result)
      reader.onerror = () => reject(new Error('Could not read the selected store logo.'))
      reader.readAsDataURL(file)
    })
    return await apiRequest('/StoreSettings/logo', {
      method: 'PUT',
      body: JSON.stringify({ logoPath }),
    })
  }

  const formData = new FormData()
  formData.append('file', file)

  const response = await fetch(`${API_BASE_URL}/StoreSettings/logo`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
    },
    body: formData,
  })

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(
      data?.message ||
      data?.title ||
      `Failed to upload store logo (${response.status}).`
    )
  }

  return data
}

export function getStoreLogoUrl(path) {
  if (path?.startsWith('data:')) return path
  return backendFileUrl(path)
}

// ===============================
// CUSTOMER FEEDBACK
// ===============================

export async function submitFeedback(feedbackData) {
  return await apiRequest('/Feedback', {
    method: 'POST',
    body: JSON.stringify({
      category: feedbackData.category,
      message: feedbackData.message,
    }),
  })
}

// ===============================
// ADMIN FEEDBACK
// ===============================

export async function getAdminFeedback() {
  return await apiArrayRequest('/Feedback', {
    method: 'GET',
  })
}

export async function updateFeedbackStatus(feedbackId, status) {
  return await apiRequest(`/Feedback/${feedbackId}/status`, {
    method: 'PUT',
    body: JSON.stringify({ status }),
  })
}

// ===============================
// CUSTOMER - RIDER CHAT
// ===============================

export async function getChatMessages(orderId) {
  if (!orderId) {
    throw new Error('Order ID is required.')
  }

  return await apiArrayRequest(
    `/Chat/orders/${encodeURIComponent(orderId)}/messages`,
    { method: 'GET' }
  )
}

export async function createOrderChatConnection(orderId, onMessage) {
  if (!orderId) {
    throw new Error('Order ID is required.')
  }

  const token = sessionStorage.getItem(TOKEN_KEY)

  if (!token) {
    throw new Error('Please log in to access chat.')
  }

  if (isMockToken(token) || isDemoToken(token)) {
    throw new Error('Order chat requires a real backend account.')
  }

  const hubUrl = `${API_BASE_URL.replace(/\/api\/?$/, '')}/hubs/chat`

  const connection = new HubConnectionBuilder()
    .withUrl(hubUrl, {
      accessTokenFactory: () => {
        const currentToken = sessionStorage.getItem(TOKEN_KEY)

        if (!currentToken) {
          throw new Error('Your login session has expired.')
        }

        return currentToken
      },
    })
    .withAutomaticReconnect()
    .configureLogging(LogLevel.Warning)
    .build()

  connection.on('ReceiveMessage', (message) => {
    if (typeof onMessage === 'function') {
      onMessage(message)
    }
  })

  connection.onreconnected(async () => {
    await connection.invoke('JoinOrder', Number(orderId))
  })

  await connection.start()

  try {
    await connection.invoke('JoinOrder', Number(orderId))
  } catch (error) {
    await connection.stop()
    throw error
  }

  return connection
}

export async function sendOrderChatMessage(connection, orderId, message) {
  if (!connection) {
    throw new Error('Chat connection is not available.')
  }

  if (!message?.trim()) {
    throw new Error('Please enter a message.')
  }

  if (message.trim().length > 2000) {
    throw new Error('Message cannot exceed 2000 characters.')
  }

  await connection.invoke(
    'SendMessage',
    Number(orderId),
    message.trim()
  )
}

export async function getChatConversations() {
  return await apiArrayRequest('/Chat/conversations', {
    method: 'GET',
  })
}


// ===============================
// RIDER LIVE GPS TRACKING
// ===============================

export async function updateRiderLocation(orderId, location) {
  if (!orderId) {
    throw new Error('Order ID is required for GPS tracking.')
  }

  return await apiRequest(
    `/rider-tracking/orders/${encodeURIComponent(orderId)}/location`,
    {
      method: 'POST',
      body: JSON.stringify({
        latitude: location.latitude,
        longitude: location.longitude,
        accuracy: location.accuracy ?? null,
        heading: location.heading ?? null,
        speed: location.speed ?? null,
      }),
    }
  )
}

export async function getRiderLocation(orderId) {
  if (!orderId) {
    throw new Error('Order ID is required to get the rider location.')
  }

  return await apiRequest(
    `/rider-tracking/orders/${encodeURIComponent(orderId)}/location`,
    { method: 'GET' }
  )
}

export async function createRiderTrackingConnection(orderId, onLocation) {
  if (!orderId) {
    throw new Error('Order ID is required for live tracking.')
  }

  const token = sessionStorage.getItem(TOKEN_KEY)

  if (!token) {
    throw new Error('Please log in to access live tracking.')
  }

  if (isMockToken(token) || isDemoToken(token)) {
    throw new Error('Live GPS tracking requires a real backend account.')
  }

  const hubUrl =
    `${API_BASE_URL.replace(/\/api\/?$/, '')}/hubs/rider-tracking`

  const connection = new HubConnectionBuilder()
    .withUrl(hubUrl, {
      accessTokenFactory: () => {
        const currentToken = sessionStorage.getItem(TOKEN_KEY)

        if (!currentToken) {
          throw new Error('Your login session has expired.')
        }

        return currentToken
      },
    })
    .withAutomaticReconnect()
    .configureLogging(LogLevel.Warning)
    .build()

  connection.on('ReceiveRiderLocation', (location) => {
    if (typeof onLocation === 'function') {
      onLocation(location)
    }
  })

  connection.onreconnected(async () => {
    await connection.invoke('JoinOrder', Number(orderId))
  })

  await connection.start()

  try {
    await connection.invoke('JoinOrder', Number(orderId))
  } catch (error) {
    await connection.stop()
    throw error
  }

  return connection
}
