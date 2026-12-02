
/**
 * AquaTrack API Layer
 *
 * MOCK VERSION
 * This file currently uses localStorage and sessionStorage.
 * It is NOT connected to the ASP.NET Core backend.
 *
 * All frontend screens should communicate through this file.
 */

const delay = (ms = 600) => new Promise((resolve) => setTimeout(resolve, ms))

const USERS_KEY = 'aquatrack_mock_users'
const TOKEN_KEY = 'aquatrack_token'
const MOCK_CODE = '123456'

// --------------------------------------------------
// MOCK USERS
// --------------------------------------------------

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

// --------------------------------------------------
// LOCAL STORAGE HELPERS
// --------------------------------------------------

function readUsers() {
  try {
    const raw = localStorage.getItem(USERS_KEY)

    if (raw) {
      const savedUsers = JSON.parse(raw)

      if (Array.isArray(savedUsers)) {
        const seededEmails = new Set(
          seedUsers.map((user) => user.email.toLowerCase())
        )

        const seededAccounts = seedUsers.map((seed) => {
          const existingUser = savedUsers.find(
            (user) =>
              user.email?.toLowerCase() === seed.email.toLowerCase()
          )

          return existingUser || seed
        })

        const additionalUsers = savedUsers.filter(
          (user) => !seededEmails.has(user.email?.toLowerCase())
        )

        const mergedUsers = [...seededAccounts, ...additionalUsers]

        writeUsers(mergedUsers)

        return mergedUsers
      }
    }
  } catch (error) {
    console.error('Could not restore saved demo accounts.', error)
  }

  writeUsers(seedUsers)

  return seedUsers
}

const writeUsers = (users) => {
  localStorage.setItem(USERS_KEY, JSON.stringify(users))
}

const publicUser = ({ password, ...rest }) => rest

export const MOCK_VERIFICATION_CODE = MOCK_CODE

// --------------------------------------------------
// AUTHENTICATION
// --------------------------------------------------

export async function login(email, password) {
  await delay()

  const user = readUsers().find(
    (u) => u.email.toLowerCase() === email.trim().toLowerCase()
  )

  if (!user || user.password !== password) {
    throw new Error('Email or password is incorrect.')
  }

  const token = `mock-token-${user.id}`

  sessionStorage.setItem(TOKEN_KEY, token)

  return {
    token,
    user: publicUser(user),
  }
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

// --------------------------------------------------
// RIDER PROFILE
// --------------------------------------------------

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

// --------------------------------------------------
// EMAIL VERIFICATION
// --------------------------------------------------

export async function sendVerificationCode(email) {
  await delay(500)

  console.info(`[mock] verification code for ${email}: ${MOCK_CODE}`)

  return {
    sent: true,
  }
}

// --------------------------------------------------
// REGISTRATION
// --------------------------------------------------

export async function register({ name, email, password, code }) {
  await delay()

  if (code !== MOCK_CODE) {
    throw new Error('The verification code is incorrect or expired.')
  }

  const users = readUsers()

  if (
    users.some(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase()
    )
  ) {
    throw new Error('This email can’t be used. Try logging in instead.')
  }

  const user = {
    id: Date.now(),
    name: name.trim(),
    email: email.trim(),
    password,
    role: 'customer',
  }

  writeUsers([...users, user])

  return publicUser(user)
}

// --------------------------------------------------
// PASSWORD RESET
// --------------------------------------------------

export async function resetPassword(email, code, newPassword) {
  await delay()

  const users = readUsers()

  const index = users.findIndex(
    (u) => u.email.toLowerCase() === email.trim().toLowerCase()
  )

  if (index === -1 || code !== MOCK_CODE) {
    throw new Error('The verification code is incorrect or expired.')
  }

  users[index] = {
    ...users[index],
    password: newPassword,
  }

  writeUsers(users)

  return {
    reset: true,
  }
}

// --------------------------------------------------
// CHANGE PASSWORD
// --------------------------------------------------

export async function updatePassword(email, currentPassword, newPassword) {
  await delay()

  const users = readUsers()

  const index = users.findIndex(
    (u) => u.email.toLowerCase() === email.trim().toLowerCase()
  )

  if (index === -1) {
    throw new Error('Account not found.')
  }

  if (users[index].password !== currentPassword) {
    throw new Error('Your current password is incorrect.')
  }

  users[index] = {
    ...users[index],
    password: newPassword,
  }

  writeUsers(users)

  return {
    updated: true,
  }
}

// --------------------------------------------------
// UPDATE PROFILE
// --------------------------------------------------

export async function updateProfile(email, updates) {
  await delay(400)

  const users = readUsers()

  const index = users.findIndex(
    (u) => u.email.toLowerCase() === email.trim().toLowerCase()
  )

  if (index === -1) {
    return {
      updated: false,
    }
  }

  users[index] = {
    ...users[index],
    ...updates,
  }

  writeUsers(users)

  return {
    updated: true,
  }
}

// --------------------------------------------------
// VERIFY PASSWORD RESET CODE
// --------------------------------------------------

export async function verifyResetCode(email, code) {
  await delay()

  const exists = readUsers().some(
    (u) => u.email.toLowerCase() === email.trim().toLowerCase()
  )

  if (!exists || code !== MOCK_CODE) {
    throw new Error('The verification code is incorrect or expired.')
  }

  return {
    verified: true,
  }
}

// --------------------------------------------------
// CUSTOMER ORDERS
// --------------------------------------------------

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

// --------------------------------------------------
// RIDER ACTIVE DELIVERY
// --------------------------------------------------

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

// --------------------------------------------------
// RIDER UPCOMING ORDERS
// --------------------------------------------------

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

// --------------------------------------------------
// RIDER ACTIVE ORDERS
// --------------------------------------------------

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
      customer: 'Cheaky Bedolido',
      location: 'Pasig',
      items: '3 × 10 Gal',
      date: 'Sep 6',
      status: 'delivered',
      statusClass: 'delivered',
      statusLabel: 'Delivered',
    },
  ]
}

// --------------------------------------------------
// RIDER COMPLETED ORDERS
// --------------------------------------------------

export async function getRiderCompletedOrders() {
  await delay(400)

  return [
    {
      id: 1019,
      customer: 'Cheaky Bedolido',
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

// --------------------------------------------------
// RIDER ALL ORDERS
// --------------------------------------------------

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
      customer: 'Cheaky Bedolido',
      location: 'Pasig',
      items: '3 × 10 Gal',
      date: 'Sep 6',
      status: 'delivered',
      statusClass: 'delivered',
      statusLabel: 'Delivered',
    },
  ]
}
