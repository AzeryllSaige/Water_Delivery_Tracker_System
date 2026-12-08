
/**
 * API layer.
 * Real backend authentication, registration, email verification,
 * profile management, password changing, order creation,
 * order management, payment verification, payment settings,
 * and customer notifications.
 */

import { API_BASE_URL, ALLOW_DEMO_MODE, backendFileUrl } from '../config.js'

const USERS_KEY = 'aquatrack_mock_users'
const TOKEN_KEY = 'aquatrack_token'
const MOCK_CODE = '123456'
const MOCK_TOKEN_PREFIX = 'aquatrack-mock-token'

export const AUTH_EXPIRED_EVENT = 'aquatrack-auth-expired'

const delay = (ms = 600) => new Promise((r) => setTimeout(r, ms))

// ===============================
// API HELPER
// ===============================

async function apiRequest(endpoint, options = {}) {
  const token = sessionStorage.getItem(TOKEN_KEY)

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
    // The token expired or was revoked: clear it and tell AuthContext so the
    // user is sent back to the login page instead of seeing broken screens.
    if (response.status === 401 && token) {
      sessionStorage.removeItem(TOKEN_KEY)
      window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT))
    }

    throw new Error(
      data?.message ||
      data?.title ||
      `Request failed (${response.status})`
    )
  }

  return data
}

// Read an error message from a failed response. The backend answers with JSON
// like {"message": "..."}; showing the raw text would put braces on screen.
async function readErrorMessage(response, fallback) {
  const text = await response.text().catch(() => '')

  try {
    const data = JSON.parse(text)
    return data?.message || data?.title || fallback
  } catch {
    return text || fallback
  }
}

// ===============================
// USER FORMAT
// ===============================


function formatUser(profile) {
  return { 
    id: profile.userId,
    name: profile.fullName,
    fullName: profile.fullName,
    email: profile.email,
    phoneNumber: profile.phoneNumber || '',
    address: profile.address || '',
    licenseNumber: profile.licenseNumber || '',
    profilePicturePath: profile.profilePicturePath || '',
    isActive: profile.isActive ?? true,
    role: profile.role?.toLowerCase(),
  }
}


// ===============================
// GET PROFILE - REAL BACKEND
// ===============================

export async function getProfile() {
  const token = sessionStorage.getItem(TOKEN_KEY)

  if (!token) {
    throw new Error('You are not logged in.')
  }

  const response = await fetch(`${API_BASE_URL}/Profile/me`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
      Authorization: `Bearer ${token}`,
    },
  })

  if (!response.ok) {
    throw new Error('Failed to load profile.')
  }

  return await response.json()
}

// ===============================
// LOGIN - REAL BACKEND
// ===============================

export async function login(email, password) {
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

    const backendUnavailable =
      error instanceof TypeError ||
      /failed to fetch|networkerror|load failed/i.test(error.message || '')

    // Demo accounts only work in development (`npm run dev`), never in a build.
    if (backendUnavailable && ALLOW_DEMO_MODE) {
      const mockUser = readUsers().find(
        (user) =>
          user.email.toLowerCase() === email.trim().toLowerCase() &&
          user.password === password
      )

      if (mockUser) {
        const token = `${MOCK_TOKEN_PREFIX}:${mockUser.id}`
        sessionStorage.setItem(TOKEN_KEY, token)

        return {
          token,
          user: {
            id: mockUser.id,
            name: mockUser.name,
            fullName: mockUser.name,
            email: mockUser.email,
            phoneNumber: mockUser.phoneNumber || '',
            address: mockUser.address || '',
            licenseNumber: mockUser.licenseNumber || '',
            isActive: true,
            role: mockUser.role,
          },
        }
      }
    }

    throw error
  }
}

// ===============================
// RESTORE SESSION - REAL BACKEND
// ===============================

export async function restoreSession() {
  const token = sessionStorage.getItem(TOKEN_KEY)

  if (!token) {
    return null
  }

  if (token.startsWith(MOCK_TOKEN_PREFIX)) {
    if (!ALLOW_DEMO_MODE) {
      sessionStorage.removeItem(TOKEN_KEY)
      return null
    }

    const mockUserId = token.slice(`${MOCK_TOKEN_PREFIX}:`.length)
    const mockUser = readUsers().find((user) => String(user.id) === String(mockUserId))

    if (!mockUser) {
      sessionStorage.removeItem(TOKEN_KEY)
      return null
    }

    return {
      id: mockUser.id,
      name: mockUser.name,
      fullName: mockUser.name,
      email: mockUser.email,
      phoneNumber: mockUser.phoneNumber || '',
      address: mockUser.address || '',
      licenseNumber: mockUser.licenseNumber || '',
      isActive: true,
      role: mockUser.role,
    }
  }

  try {
    const profile = await apiRequest('/Profile/me')
    return formatUser(profile)
  } catch (error) {
    sessionStorage.removeItem(TOKEN_KEY)
    return null
  }
}

// ===============================
// LOGOUT
// ===============================

export async function logout() {
  sessionStorage.removeItem(TOKEN_KEY)
}

// ===============================
// MOCK DATA (TEMPORARY)
// ===============================

const seedUsers = [
  {
    id: 1,
    name: 'Ivan Santos',
    email: 'ivan@example.com',
    password: 'Password123',
    role: 'customer',
  },
  {
    id: 2,
    name: 'Mccoy Rider',
    email: 'mccoy@example.com',
    password: 'Password123',
    role: 'rider',
    phoneNumber: '09123456789',
    licenseNumber: 'N02-12-345678',
    address: '',
  },
  {
    id: 3,
    name: 'Admin',
    email: 'admin@aquatrack.ph',
    password: 'Admin123',
    role: 'admin',
  },
]

function readUsers() {
  try {
    const raw = localStorage.getItem(USERS_KEY)

    if (raw) {
      const users = JSON.parse(raw)

      const seededEmails = new Set(
        seedUsers.map((user) => user.email.toLowerCase())
      )

      const seededAccounts = seedUsers.map(
        (seed) =>
          users.find(
            (user) =>
              user.email.toLowerCase() === seed.email.toLowerCase()
          ) || seed
      )

      const additionalUsers = users.filter(
        (user) => !seededEmails.has(user.email.toLowerCase())
      )

      const mergedUsers = [...seededAccounts, ...additionalUsers]

      if (mergedUsers.length !== users.length) {
        writeUsers(mergedUsers)
      }

      return mergedUsers
    }
  } catch (error) {
    console.error('Could not restore saved demo accounts.', error)
  }

  localStorage.setItem(USERS_KEY, JSON.stringify(seedUsers))
  return seedUsers
}

const writeUsers = (users) =>
  localStorage.setItem(USERS_KEY, JSON.stringify(users))

const publicUser = ({ password, ...rest }) => rest

export const MOCK_VERIFICATION_CODE = MOCK_CODE


// ===============================
// UPDATE RIDER PROFILE - REAL BACKEND
// ===============================

export async function updateRiderProfile(userId, profile) {
  const token = sessionStorage.getItem(TOKEN_KEY)

  if (!token) {
    throw new Error('You are not logged in. Please login again.')
  }

  if (token.startsWith(MOCK_TOKEN_PREFIX) && ALLOW_DEMO_MODE) {
    await delay(300)

    const users = readUsers()
    const index = users.findIndex((user) => String(user.id) === String(userId))

    if (index === -1) {
      throw new Error('Unable to find the rider account.')
    }

    users[index] = {
      ...users[index],
      name: profile.fullName,
      phoneNumber: profile.phoneNumber,
      address: profile.address || '',
      licenseNumber: profile.licenseNumber,
    }

    writeUsers(users)

    const updatedUser = users[index]
    return {
      id: updatedUser.id,
      name: updatedUser.name,
      fullName: updatedUser.name,
      email: updatedUser.email,
      phoneNumber: updatedUser.phoneNumber || '',
      address: updatedUser.address || '',
      licenseNumber: updatedUser.licenseNumber || '',
      isActive: true,
      role: updatedUser.role,
    }
  }

  const response = await fetch(`${API_BASE_URL}/Profile/me`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      fullName: profile.fullName,
      phoneNumber: profile.phoneNumber,
      address: profile.address || '',
      licenseNumber: profile.licenseNumber,
    }),
  })

  if (!response.ok) {
    throw new Error(
      await readErrorMessage(response, 'Failed to update Rider profile.')
    )
  }

  const updatedProfile = await response.json()

  return formatUser(updatedProfile)
}

// ===============================
// ADMIN - RIDER ACCOUNTS
// REAL BACKEND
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


// CREATE ADMIN ACCOUNT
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


// GET ALL RIDER ACCOUNTS
export async function getAdminRiders() {
  return await apiRequest('/Admin/riders', {
    method: 'GET',
  })
}
// ===============================
// ASSIGN RIDER TO DELIVERY ORDER
// ===============================

export async function assignRiderToOrder(orderId, riderId) {
  return await apiRequest(`/Admin/orders/${orderId}/assign-rider`, {
    method: 'PUT',
    body: JSON.stringify({ riderId }),
  })
}


// GET ALL CUSTOMER ACCOUNTS
export async function getAdminCustomers() {
  return await apiRequest('/Admin/customers', {
    method: 'GET',
  })
}

// GET ALL ADMIN ACCOUNTS
export async function getAdminAdmins() {
  return await apiRequest('/Admin/admins', {
    method: 'GET',
  })
}


// GET ONE RIDER ACCOUNT
export async function getAdminRiderById(riderId) {
  return await apiRequest(`/Admin/riders/${riderId}`, {
    method: 'GET',
  })
}

// UPDATE RIDER ACCOUNT STATUS
export async function updateRiderStatus(riderId, isActive) {
  return await apiRequest(`/Admin/riders/${riderId}/status`, {
    method: 'PUT',
    body: JSON.stringify({
      isActive,
    }),
  })
}

// ===============================
// SEND VERIFICATION CODE - REAL BACKEND
// EMAIL ONLY
// ===============================

export async function sendVerificationCode({ email }) {
  if (!email?.trim()) {
    throw new Error('Please enter your email address.')
  }

  return await apiRequest('/Auth/register', {
    method: 'POST',
    body: JSON.stringify({
      email: email.trim(),
    }),
  })
}

// ===============================
// VERIFY REGISTRATION - REAL BACKEND
// CREATE ACCOUNT AFTER OTP VERIFICATION
// ===============================

export async function verifyRegistration({
  fullName,
  email,
  password,
  phoneNumber,
  address,
  code,
}) {
  return await apiRequest('/Auth/verify-registration', {
    method: 'POST',
    body: JSON.stringify({
      fullName: fullName.trim(),
      email: email.trim(),
      password,
      phoneNumber: phoneNumber.trim(),
      address: address.trim(),
      code: code.trim(),
    }),
  })
}

// ===============================
// REGISTER - SEND EMAIL VERIFICATION CODE
// REAL BACKEND
// ===============================

export async function register({ email }) {
  return await sendVerificationCode({ email })
}

// ===============================
// FORGOT PASSWORD - REAL BACKEND
// ===============================

export async function forgotPassword(email) {
  return await apiRequest('/Auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify({
      email: email.trim(),
    }),
  })
}

// ===============================
// RESET PASSWORD - REAL BACKEND
// ===============================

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

// ===============================
// UPDATE PASSWORD - REAL BACKEND
// ===============================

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
// UPDATE CUSTOMER PROFILE - REAL BACKEND
// ===============================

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
    .filter(Boolean)
    .join(', ')

  const response = await fetch(`${API_BASE_URL}/Profile/me`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      fullName: updates.fullName,
      phoneNumber: updates.mobileNumber,
      address: address,
    }),
  })

  if (!response.ok) {
    throw new Error(
      await readErrorMessage(response, 'Failed to update profile.')
    )
  }

  return {
    updated: true,
    data: await response.json(),
  }
}

// ===============================
// CUSTOMER ORDER - CREATE ORDER
// REAL BACKEND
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
      latitude: orderData.latitude ?? null,
      longitude: orderData.longitude ?? null,
    }),
  })
}

// ===============================
// CUSTOMER ORDERS - ORDER HISTORY
// REAL BACKEND
// ===============================

export async function getMyOrders() {
  return await apiRequest('/Orders/my-orders', {
    method: 'GET',
  })
}

// ===============================
// ADMIN ORDERS - GET ALL ORDERS
// REAL BACKEND
// ===============================

export async function getAllOrders() {
  return await apiRequest('/Orders/all', {
    method: 'GET',
  })
}

// ===============================
// ADMIN ORDERS - UPDATE ORDER STATUS
// REAL BACKEND
// ===============================

export async function updateOrderStatus(orderId, status) {
  return await apiRequest(`/Orders/${orderId}/status`, {
    method: 'PUT',
    body: JSON.stringify({
      status,
    }),
  })
}

// ===============================
// ADMIN ORDERS - VERIFY GCASH PAYMENT
// REAL BACKEND
// ===============================

export async function updatePaymentStatus(orderId, paymentStatus) {
  return await apiRequest(`/Orders/${orderId}/payment-status`, {
    method: 'PUT',
    body: JSON.stringify({
      paymentStatus,
    }),
  })
}

// ===============================
// CUSTOMER ORDERS - ORDER DETAILS
// ===============================

export async function getOrderById(orderId) {
  return await apiRequest(`/Orders/${orderId}`, {
    method: 'GET',
  })
}

// ===============================
// CUSTOMER ORDERS - CANCEL ORDER
// ===============================

export async function cancelOrder(orderId) {
  return await apiRequest(`/Orders/${orderId}/cancel`, {
    method: 'PUT',
  })
}

// ===============================
// CUSTOMER NOTIFICATIONS
// REAL BACKEND
// ===============================

export async function getNotifications() {
  return await apiRequest('/Notifications', {
    method: 'GET',
  })
}

export async function markNotificationAsRead(notificationId) {
  return await apiRequest(`/Notifications/${notificationId}/read`, {
    method: 'PUT',
  })
}

// ===============================
// CONFIRM CUSTOMER PICKUP
// ===============================

export async function confirmPickup(orderId) {
  return apiRequest(`/Orders/${orderId}/confirm-pickup`, {
    method: 'PUT',
  })
}

// ===============================
// VERIFY RESET CODE (MOCK)
// ===============================

export async function verifyResetCode(email, code) {
  await delay()

  const exists = readUsers().some(
    (u) => u.email.toLowerCase() === email.trim().toLowerCase()
  )

  if (!exists || code !== MOCK_CODE) {
    throw new Error('The verification code is incorrect or expired.')
  }

  return { verified: true }
}

// ===============================
// CUSTOMER - CURRENT (LATEST ACTIVE) ORDER
// REAL BACKEND
// ===============================

const FINISHED_ORDER_STATUSES = ['delivered', 'picked up', 'cancelled']

// Returns the customer's newest order that is still in progress, or null.
export async function getCurrentOrder() {
  const response = await getMyOrders()

  const list = Array.isArray(response)
    ? response
    : response?.orders || response?.data || response?.$values || []

  const active = (Array.isArray(list) ? list : [])
    .filter(
      (order) =>
        !FINISHED_ORDER_STATUSES.includes(
          String(order.status || '').toLowerCase()
        )
    )
    .sort(
      (a, b) =>
        new Date(b.orderDate || 0).getTime() -
        new Date(a.orderDate || 0).getTime()
    )

  return active[0] || null
}

// ===============================
// RIDER ORDERS - REAL BACKEND
// ===============================

// Convert backend order status into the format used by Rider pages.
function formatRiderOrder(order) {
  const rawStatus = order.status || 'Pending'

  const statusMap = {
    pending: {
      status: 'pending',
      statusClass: 'pending',
      statusLabel: 'Pending',
    },
    preparing: {
      status: 'preparing',
      statusClass: 'preparing',
      statusLabel: 'Preparing',
    },
    'out for delivery': {
      status: 'out_for_delivery',
      statusClass: 'out-for-delivery',
      statusLabel: 'Out for delivery',
    },
    delivered: {
      status: 'delivered',
      statusClass: 'delivered',
      statusLabel: 'Delivered',
    },
  }

  const status =
    statusMap[rawStatus.toLowerCase()] || {
      status: rawStatus.toLowerCase().replaceAll(' ', '_'),
      statusClass: 'preparing',
      statusLabel: rawStatus,
    }

  const orderDate = order.orderDate ? new Date(order.orderDate) : null

  const validDate =
    orderDate && !Number.isNaN(orderDate.getTime())

  return {
    id: order.orderId,
    customer: order.customerName || 'Customer',
    phone: order.customerPhoneNumber || '',
    location: order.address || 'No delivery address',
    items: `${order.gallons} Gallons`,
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
    paymentMethod: order.paymentMethod || '',
    totalAmount: order.totalAmount,
    latitude: order.latitude,
    longitude: order.longitude,
    ...status,
  }
}

// GET all orders assigned to the logged-in Rider.
export async function getRiderAllOrders() {
  const orders = await apiRequest('/Orders/rider/my-orders', {
    method: 'GET',
  })

  return (Array.isArray(orders) ? orders : []).map(formatRiderOrder)
}

// GET one assigned order.
export async function getRiderOrderById(orderId) {
  const order = await apiRequest(`/Orders/rider/my-orders/${orderId}`, {
    method: 'GET',
  })

  return formatRiderOrder(order)
}

// GET active orders (not yet delivered).
export async function getRiderActiveOrders() {
  const orders = await getRiderAllOrders()

  return orders.filter((order) => order.status !== 'delivered')
}

// GET completed orders.
export async function getRiderCompletedOrders() {
  const orders = await getRiderAllOrders()

  return orders.filter((order) => order.status === 'delivered')
}

// GET the current delivery for the dashboard.
export async function getRiderActiveDelivery() {
  const orders = await getRiderAllOrders()

  return (
    orders.find((order) => order.status === 'out_for_delivery') || null
  )
}

// GET the next order waiting to be prepared or dispatched.
export async function getRiderUpcomingOrders() {
  const orders = await getRiderAllOrders()

  return orders.filter(
    (order) =>
      order.status === 'pending' ||
      order.status === 'preparing'
  )
}

// MARK an assigned order as delivered.
export async function markRiderOrderDelivered(orderId) {
  return await apiRequest(`/Orders/rider/my-orders/${orderId}/deliver`, {
    method: 'PUT',
  })
}

// ===============================
// PAYMENT SETTINGS - GET
// REAL BACKEND
// ===============================

export async function getPaymentSettings() {
  try {
    const response = await fetch(`${API_BASE_URL}/PaymentSettings`, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
    })

    const data = await response.json().catch(() => null)

    if (response.status === 404) {
      return null
    }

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

// ===============================
// PAYMENT SETTINGS - UPDATE
// ADMIN ONLY
// REAL BACKEND
// ===============================

export async function updatePaymentSettings({
  gCashAccountName,
  gCashMobileNumber,
  qrCode,
}) {
  const token = sessionStorage.getItem(TOKEN_KEY)

  if (!token) {
    throw new Error('You are not logged in. Please login again.')
  }

  if (!gCashAccountName?.trim()) {
    throw new Error('GCash account name is required.')
  }

  if (!gCashMobileNumber?.trim()) {
    throw new Error('GCash mobile number is required.')
  }

  const formData = new FormData()

  formData.append('GCashAccountName', gCashAccountName.trim())
  formData.append('GCashMobileNumber', gCashMobileNumber.trim())

  if (qrCode) {
    formData.append('QrCode', qrCode)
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
// REAL BACKEND
// ===============================

// GET current failed-login protection settings
export async function getSecuritySettings() {
  return await apiRequest('/AdminSecurity/settings', {
    method: 'GET',
  })
}

// UPDATE failed-login protection settings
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
// REAL BACKEND
// ===============================

// GET RECENT ADMIN ACTIVITIES
export async function getAdminActivityLogs(limit = 100) {
  return await apiRequest(`/AdminActivityLogs?limit=${limit}`, {
    method: 'GET',
  })
}



// ===============================
// ADMIN LOGIN HISTORY
// REAL BACKEND
// ===============================

export async function getAdminLoginHistory(limit = 100) {
  return await apiRequest(`/AdminLoginHistory?limit=${limit}`, {
    method: 'GET',
  })
}


// ===============================
// ADMIN ACTIVE SESSIONS
// REAL BACKEND
// ===============================

// GET ACTIVE SESSIONS
export async function getAdminActiveSessions() {
  return await apiRequest('/AdminActiveSessions', {
    method: 'GET',
  })
}

// TERMINATE ONE SESSION
export async function revokeAdminActiveSession(sessionId) {
  return await apiRequest(
    `/AdminActiveSessions/${encodeURIComponent(sessionId)}`,
    {
      method: 'DELETE',
    }
  )
}

// TERMINATE ALL OTHER SESSIONS
export async function revokeOtherAdminActiveSessions() {
  return await apiRequest('/AdminActiveSessions/others', {
    method: 'DELETE',
  })
}


// GET ORDERS FOR A SPECIFIC CUSTOMER
export async function getAdminCustomerOrders(customerId) {
  return await apiRequest(
    `/Admin/customers/${encodeURIComponent(customerId)}/orders`,
    {
      method: 'GET',
    }
  )
}


// ===============================
// PROFILE PICTURE UPLOAD
// REAL BACKEND
// ===============================

export async function uploadProfilePicture(file) {
  const token = sessionStorage.getItem(TOKEN_KEY)

  if (!token || token.startsWith(MOCK_TOKEN_PREFIX)) {
    throw new Error('Please log in using your real administrator account.')
  }

  if (!file) {
    throw new Error('Please select a profile picture.')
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

// Convert the backend image path into a browser-accessible URL.
export function getProfilePictureUrl(path) {
  return backendFileUrl(path)
}

// ===============================
// STORE SETTINGS - GET
// PUBLIC BACKEND
// ===============================

export async function getStoreSettings() {
  return await apiRequest('/StoreSettings', {
    method: 'GET',
  })
}

// ===============================
// STORE PROFILE - UPDATE
// ADMIN ONLY
// ===============================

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

// ===============================
// OPERATING HOURS - UPDATE
// ADMIN ONLY
// ===============================

export async function updateStoreOperatingHours(operatingHours) {
  return await apiRequest('/StoreSettings/operating-hours', {
    method: 'PUT',
    body: JSON.stringify({ operatingHours }),
  })
}

// ===============================
// STORE LOGO - UPLOAD
// ADMIN ONLY
// ===============================

export async function uploadStoreLogo(file) {
  const token = sessionStorage.getItem(TOKEN_KEY)

  if (!token || token.startsWith(MOCK_TOKEN_PREFIX)) {
    throw new Error('Please log in using your real administrator account.')
  }

  if (!file) {
    throw new Error('Please select a store logo.')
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

// ===============================
// STORE LOGO - IMAGE URL
// ===============================

export function getStoreLogoUrl(path) {
  return backendFileUrl(path)
}
