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

const seedUsers = [
  { id: 1, name: 'Ivan Santos', email: 'ivan@example.com', password: 'Password123', role: 'customer' },
  { id: 2, name: 'Admin', email: 'admin@aquatrack.ph', password: 'Admin123', role: 'admin' },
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
