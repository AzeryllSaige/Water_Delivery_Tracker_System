/**
 * API layer.
 * Every screen talks to the backend ONLY through this file.
 *
 * Right now it uses a MOCK (browser localStorage) so the UI works without a server.
 * When the Express + MySQL backend is ready, replace each function body with a fetch()
 * call to `${import.meta.env.VITE_API_URL}/...` and keep the same return shapes.
 */

const delay = (ms = 600) => new Promise((r) => setTimeout(r, ms))

const USERS_KEY = 'aquatrack_mock_users'
const TOKEN_KEY = 'aquatrack_token'
const MOCK_CODE = '123456' // the "email" verification code in mock mode
const RIDER_ORDER_STATUS_KEY = 'aquatrack_rider_order_statuses'

const seedUsers = [
  { id: 1, name: 'Ivan Santos', email: 'ivan@example.com', password: 'Password123', role: 'customer' },
  { id: 2, name: 'Mccoy Artes', email: 'mccoy@example.com', password: 'Password123', role: 'rider', phone: '+63 912 345 6789', licensePlate: 'RDR-0017', accountStatus: 'active' },
  { id: 3, name: 'Admin', email: 'admin@aquatrack.ph', password: 'Admin123', role: 'admin' },
]

function readUsers() {
  try {
    const raw = localStorage.getItem(USERS_KEY)
    if (raw) {
      const users = JSON.parse(raw)
      const seededEmails = new Set(seedUsers.map((user) => user.email.toLowerCase()))
      const seededAccounts = seedUsers.map((seed) => users.find((user) => user.email.toLowerCase() === seed.email.toLowerCase()) || seed)
      const additionalUsers = users.filter((user) => !seededEmails.has(user.email.toLowerCase()))
      const mergedUsers = [...seededAccounts, ...additionalUsers]
      if (mergedUsers.length !== users.length) writeUsers(mergedUsers)
      return mergedUsers
    }
  } catch (error) {
    console.error('Could not restore saved demo accounts.', error)
  }
  localStorage.setItem(USERS_KEY, JSON.stringify(seedUsers))
  return seedUsers
}
const writeUsers = (users) => localStorage.setItem(USERS_KEY, JSON.stringify(users))
const publicUser = ({ password, ...rest }) => rest

export const MOCK_VERIFICATION_CODE = MOCK_CODE

export async function login(email, password) {
  await delay()
  const user = readUsers().find((u) => u.email.toLowerCase() === email.trim().toLowerCase())
  if (!user || user.password !== password) {
    // generic message on purpose: do not reveal which part was wrong
    throw new Error('Email or password is incorrect.')
  }
  const token = `mock-token-${user.id}`
  sessionStorage.setItem(TOKEN_KEY, token)
  return { token, user: publicUser(user) }
}

export async function restoreSession() {
  const token = sessionStorage.getItem(TOKEN_KEY)
  if (!token) return null
  const id = Number(token.split('-').pop())
  const user = readUsers().find((u) => u.id === id)
  return user ? publicUser(user) : null
}

export async function logout() {
  sessionStorage.removeItem(TOKEN_KEY)
}

export async function updateRiderProfile(userId, profile) {
  await delay(300)
  const users = readUsers()
  const index = users.findIndex((user) => user.id === userId)
  if (index === -1) throw new Error('Rider account could not be found.')

  const email = profile.email.trim()
  const duplicateEmail = users.some((user, userIndex) =>
    userIndex !== index && user.email.toLowerCase() === email.toLowerCase()
  )
  if (duplicateEmail) throw new Error('That email address is already in use.')

  const updatedUser = {
    ...users[index],
    name: profile.fullName.trim(),
    email,
    phone: profile.phone.trim(),
    licensePlate: profile.licensePlate.trim(),
    accountStatus: profile.accountStatus,
    photo: profile.photo || users[index].photo || '',
  }
  users[index] = updatedUser
  writeUsers(users)
  return publicUser(updatedUser)
}
export async function sendVerificationCode(email) {
  await delay(500)
  console.info(`[mock] verification code for ${email}: ${MOCK_CODE}`)
  return { sent: true }
}

export async function register({ name, email, password, code }) {
  await delay()
  if (code !== MOCK_CODE) throw new Error('The verification code is incorrect or expired.')
  const users = readUsers()
  if (users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase())) {
    throw new Error('This email can’t be used. Try logging in instead.')
  }
  const user = { id: Date.now(), name: name.trim(), email: email.trim(), password, role: 'customer' }
  writeUsers([...users, user])
  return publicUser(user)
}

export async function resetPassword(email, code, newPassword) {
  await delay()
  const users = readUsers()
  const index = users.findIndex((u) => u.email.toLowerCase() === email.trim().toLowerCase())
  if (index === -1 || code !== MOCK_CODE) {
    throw new Error('The verification code is incorrect or expired.')
  }
  users[index] = { ...users[index], password: newPassword }
  writeUsers(users)
  return { reset: true }
}

export async function updatePassword(email, currentPassword, newPassword) {
  await delay()
  const users = readUsers()
  const idx = users.findIndex((u) => u.email.toLowerCase() === email.trim().toLowerCase())
  if (idx === -1) throw new Error('Account not found.')
  if (users[idx].password !== currentPassword) throw new Error('Your current password is incorrect.')
  writeUsers(users.map((u, i) => (i === idx ? { ...u, password: newPassword } : u)))
  return { updated: true }
}

export async function updateProfile(email, updates) {
  await delay(400)
  const users = readUsers()
  const idx = users.findIndex((u) => u.email.toLowerCase() === email.trim().toLowerCase())
  if (idx === -1) return { updated: false }
  writeUsers(users.map((u, i) => (i === idx ? { ...u, ...updates } : u)))
  return { updated: true }
}

export async function verifyResetCode(email, code) {
  await delay()
  const exists = readUsers().some((u) => u.email.toLowerCase() === email.trim().toLowerCase())
  if (!exists || code !== MOCK_CODE) throw new Error('The verification code is incorrect or expired.')
  return { verified: true }
}

export async function getCurrentOrder() {
  await delay(400)
  return {
    id: 1024,
    status: 'Processing',
    items: '2 × 10 Gallon refills',
    expected: 'Today, 3:00 PM',
    step: 2, // 1 Received, 2 Preparing, 3 Delivery
  }
}

const riderCurrentOrders = [
  {
    id: 1024,
    customer: 'Ivan Lingo',
    phone: '+63 917 123 4567',
    address: 'Brgy. Poblacion, Argao, Cebu',
    location: 'Brgy. Poblacion, Argao, Cebu',
    destinationCoordinates: [9.8802091, 123.605901],
    items: '2 × 10 Gal',
    time: 'Today 3:00 PM',
    status: 'out_for_delivery',
    statusClass: 'out-for-delivery',
    statusLabel: 'Out for delivery',
    etaMinutes: 12,
    distanceKm: 2.4,
    notes: 'Leave at reception if no answer',
  },
  {
    id: 1025,
    customer: 'Ana Reyes',
    phone: '+63 917 234 5678',
    address: 'Brgy. Lamacan, Argao, Cebu',
    location: 'Brgy. Lamacan, Argao, Cebu',
    destinationCoordinates: [9.8784487, 123.5950192],
    items: '2 × 5 Gal',
    time: 'Today 3:30 PM',
    status: 'pending',
    statusClass: 'pending',
    statusLabel: 'Pending',
    etaMinutes: 10,
    distanceKm: 2,
    notes: 'Please call on arrival',
  },
  {
    id: 1026,
    customer: 'Clerick Saragena',
    phone: '+63 917 345 6789',
    address: 'Brgy. Langtad, Argao, Cebu',
    location: 'Brgy. Langtad, Argao, Cebu',
    destinationCoordinates: [9.890637, 123.6065765],
    items: '1 × 5 Gal',
    time: 'Today 4:00 PM',
    status: 'preparing',
    statusClass: 'preparing',
    statusLabel: 'Preparing',
    etaMinutes: 10,
    distanceKm: 2,
    notes: 'Deliver to the front desk',
  },
]

const riderCompletedOrderSeeds = [
  { id: 1019, customer: 'Cheaky Bedolido', location: 'Brgy. Poblacion, Argao, Cebu', items: '3 × 10 Gal', date: 'Today 2:30 PM' },
  { id: 1021, customer: 'Maria Santos', location: 'Brgy. Lamacan, Argao, Cebu', items: '1 × 5 Gal', date: 'Today 1:15 PM' },
  { id: 1023, customer: 'Juan Dela Cruz', location: 'Brgy. Langtad, Argao, Cebu', items: '2 × 10 Gal', date: 'Today 11:00 AM' },
].map((order) => ({
  ...order,
  status: 'delivered',
  statusClass: 'delivered',
  statusLabel: 'Delivered',
}))

const riderHistorySeeds = [
  { id: 1019, customer: 'Cheaky Bedolido', location: 'Brgy. Poblacion, Argao, Cebu', items: '3 × 10 Gal', date: 'Sep 13 (Today)' },
  { id: 1015, customer: 'Marco Villa', location: 'Brgy. Lamacan, Argao, Cebu', items: '2 × 5 Gal', date: 'Sep 12' },
  { id: 1014, customer: 'Lisa Gomez', location: 'Brgy. Langtad, Argao, Cebu', items: '1 × 10 Gal', date: 'Sep 12' },
  { id: 1010, customer: 'Pedro Ramos', location: 'Brgy. Poblacion, Argao, Cebu', items: '4 × 10 Gal', date: 'Sep 11' },
  { id: 1008, customer: 'Sofia Cruz', location: 'Brgy. Poblacion, Argao, Cebu', items: '2 × 5 Gal', date: 'Sep 10' },
].map((order) => ({
  ...order,
  status: 'delivered',
  statusClass: 'delivered',
  statusLabel: 'Delivered',
}))

function readRiderOrderOverrides() {
  const raw = localStorage.getItem(RIDER_ORDER_STATUS_KEY)
  return raw ? JSON.parse(raw) : {}
}

function getRiderCurrentOrders() {
  const overrides = readRiderOrderOverrides()
  return riderCurrentOrders.map((order) => {
    const status = overrides[order.id]?.status || order.status
    return {
      ...order,
      status,
      statusClass: status === 'delivered' ? 'delivered' : status === 'preparing' ? 'preparing' : status === 'pending' ? 'pending' : 'out-for-delivery',
      statusLabel: status === 'delivered' ? 'Delivered' : status === 'preparing' ? 'Preparing' : status === 'pending' ? 'Pending' : 'Out for delivery',
      completedAt: overrides[order.id]?.completedAt,
      date: overrides[order.id]?.completedAt ? 'Today' : undefined,
    }
  })
}

function getRiderOrders() {
  return [...getRiderCurrentOrders(), ...riderCompletedOrderSeeds, ...riderHistorySeeds]
}

export async function getRiderActiveDelivery() {
  await delay(500)
  const activeOrders = getRiderCurrentOrders()
    .filter((order) => order.status === 'out_for_delivery' || order.status === 'preparing')
  return activeOrders.find((order) => order.status === 'out_for_delivery') || activeOrders[0] || null
}

export async function getRiderUpcomingOrders() {
  await delay(400)
  const currentOrders = getRiderCurrentOrders()
  const nextOrder = currentOrders.find((order) => order.status === 'out_for_delivery')
    || currentOrders.find((order) => order.status === 'preparing')
  return currentOrders.filter((order) => order.status === 'preparing' && order.id !== nextOrder?.id)
}

export async function getRiderAssignedOrderCount() {
  await delay(250)
  return getRiderCurrentOrders().filter((order) => order.status !== 'delivered').length
}

export async function getRiderActiveOrders() {
  await delay(400)
  return getRiderCurrentOrders().filter((order) => order.status === 'out_for_delivery' || order.status === 'preparing')
}

export async function getRiderCompletedOrders() {
  await delay(400)
  return [
    ...getRiderCurrentOrders().filter((order) => order.status === 'delivered'),
    ...riderCompletedOrderSeeds,
  ]
}

export async function getRiderDeliveryHistory() {
  await delay(400)
  return [
    ...getRiderCurrentOrders().filter((order) => order.status === 'delivered'),
    ...riderHistorySeeds,
  ]
}

export async function getRiderAllOrders() {
  await delay(400)
  const allOrders = getRiderOrders()
  return [1024, 1026, 1019, 1025]
    .map((id) => allOrders.find((order) => order.id === id))
    .filter(Boolean)
}

export async function getRiderOrder(orderId) {
  await delay(250)
  return getRiderOrders().find((order) => String(order.id) === String(orderId)) || null
}

export async function markRiderOrderDelivered(orderId) {
  await delay(300)
  const order = getRiderCurrentOrders().find((item) => String(item.id) === String(orderId))
  if (!order) throw new Error('This delivery could not be found.')

  const overrides = readRiderOrderOverrides()
  const completedAt = overrides[order.id]?.completedAt || new Date().toISOString()
  localStorage.setItem(RIDER_ORDER_STATUS_KEY, JSON.stringify({
    ...overrides,
    [order.id]: { status: 'delivered', completedAt },
  }))
  return {
    ...order,
    status: 'delivered',
    statusClass: 'delivered',
    statusLabel: 'Delivered',
    completedAt,
    date: 'Today',
  }
}
