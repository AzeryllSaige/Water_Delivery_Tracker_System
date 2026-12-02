
/**
 * API layer.
 * Real backend authentication, registration, email verification,
 * profile management, password changing, order creation,
 * order management, payment verification, payment settings,
 * and customer notifications.
 */

const API_BASE_URL = 'http://localhost:5181/api'

const USERS_KEY = 'aquatrack_mock_users'
const TOKEN_KEY = 'aquatrack_token'
const MOCK_CODE = '123456'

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
    throw new Error(
      data?.message ||
      data?.title ||
      `Request failed (${response.status})`
    )
  }

  return data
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

  try {
    const profile = await apiRequest('/Profile/me')

    return {
      token: response.token,
      user: formatUser(profile),
    }
  } catch (error) {
    sessionStorage.removeItem(TOKEN_KEY)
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
// UPDATE RIDER PROFILE (MOCK)
// ===============================

export async function updateRiderProfile(userId, profile) {
  await delay(300)

  const users = readUsers()

  const index = users.findIndex((user) => user.id === userId)

  if (index === -1) {
    throw new Error('Rider account could not be found.')
  }

  const email = profile.email.trim()

  const duplicateEmail = users.some(
    (user, userIndex) =>
      userIndex !== index &&
      user.email.toLowerCase() === email.toLowerCase()
  )

  if (duplicateEmail) {
    throw new Error('That email address is already in use.')
  }

  const updatedUser = {
    ...users[index],
    name: profile.fullName.trim(),
    email,
    phone: profile.phone.trim(),
    licensePlate: profile.licensePlate.trim(),
    accountStatus: profile.accountStatus,
  }

  users[index] = updatedUser

  writeUsers(users)

  return publicUser(updatedUser)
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
    const error = await response.text()
    throw new Error(error || 'Failed to update profile.')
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
// CUSTOMER ORDER (MOCK)
// ===============================

export async function getCurrentOrder() {
  await delay(400)

  return {
    id: 1024,
    status: 'Processing',
    items: '2 × 10 Gallon refills',
    expected: 'Today, 3:00 PM',
    step: 2,
  }
}

// ===============================
// RIDER ACTIVE DELIVERY (MOCK)
// ===============================

export async function getRiderActiveDelivery() {
  await delay(500)

  return {
    id: 1024,
    customer: 'Ivan Lingo',
    location: 'Makati City',
    items: '2 × 10 Gal',
    time: '3:00 PM',
    status: 'out_for_delivery',
    etaMinutes: 12,
    distanceKm: 2.4,
  }
}

// ===============================
// RIDER UPCOMING ORDERS (MOCK)
// ===============================

export async function getRiderUpcomingOrders() {
  await delay(400)

  return [
    {
      id: 1026,
      customer: 'Clerick Saragena',
      location: 'BGC',
      items: '1 × 5 Gal',
      time: '4:00 PM',
      status: 'preparing',
    },
    {
      id: 1027,
      customer: 'Maria Santos',
      location: 'Quezon City',
      items: '3 × 5 Gal',
      time: '5:30 PM',
      status: 'preparing',
    },
  ]
}

// ===============================
// RIDER ACTIVE ORDERS (MOCK)
// ===============================

export async function getRiderActiveOrders() {
  await delay(400)

  return [
    {
      id: 1024,
      customer: 'Ivan Lingo',
      location: 'Makati City',
      items: '2 × 10 Gal',
      time: 'Today 3:00 PM',
      status: 'out_for_delivery',
      statusClass: 'out-for-delivery',
      statusLabel: 'Out for delivery',
    },
    {
      id: 1025,
      customer: 'Clerick Saragena',
      location: 'BGC',
      items: '1 × 5 Gal',
      time: 'Today 4:00 PM',
      status: 'preparing',
      statusClass: 'preparing',
      statusLabel: 'Preparing',
    },
    {
      id: 1019,
      customer: 'Cheacky Bedolido',
      location: 'Pasig',
      items: '3 × 10 Gal',
      date: 'Sep 6',
      status: 'delivered',
      statusClass: 'delivered',
      statusLabel: 'Delivered',
    },
  ]
}

// ===============================
// RIDER COMPLETED ORDERS (MOCK)
// ===============================

export async function getRiderCompletedOrders() {
  await delay(400)

  return [
    {
      id: 1019,
      customer: 'Cheacky Bedolido',
      location: 'Pasig',
      items: '3 × 10 Gal',
      date: 'Sep 6',
      status: 'delivered',
      statusClass: 'delivered',
      statusLabel: 'Delivered',
    },
    {
      id: 1015,
      customer: 'Ana Cruz',
      location: 'Mandaluyong',
      items: '2 × 5 Gal',
      date: 'Sep 4',
      status: 'delivered',
      statusClass: 'delivered',
      statusLabel: 'Delivered',
    },
  ]
}

// ===============================
// RIDER ALL ORDERS (MOCK)
// ===============================

export async function getRiderAllOrders() {
  await delay(400)

  return [
    {
      id: 1024,
      customer: 'Ivan Lingo',
      location: 'Makati City',
      items: '2 × 10 Gal',
      time: 'Today 3:00 PM',
      status: 'out_for_delivery',
      statusClass: 'out-for-delivery',
      statusLabel: 'Out for delivery',
    },
    {
      id: 1025,
      customer: 'John Doe',
      location: 'Taguig',
      items: '1 × 5 Gal',
      time: 'Today 2:00 PM',
      status: 'preparing',
      statusClass: 'preparing',
      statusLabel: 'Preparing',
    },
    {
      id: 1026,
      customer: 'Clerick Saragena',
      location: 'BGC',
      items: '1 × 5 Gal',
      time: 'Today 4:00 PM',
      status: 'preparing',
      statusClass: 'preparing',
      statusLabel: 'Preparing',
    },
    {
      id: 1019,
      customer: 'Cheacky Bedolido',
      location: 'Pasig',
      items: '3 × 10 Gal',
      date: 'Sep 6',
      status: 'delivered',
      statusClass: 'delivered',
      statusLabel: 'Delivered',
    },
  ]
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
