import {
  INITIAL_MOCK_NOTIFICATIONS,
  INITIAL_MOCK_ORDERS,
  INITIAL_MOCK_PAYMENT_SETTINGS,
  INITIAL_MOCK_SECURITY_SETTINGS,
  INITIAL_MOCK_STORE_SETTINGS,
  MOCK_ACCOUNTS,
} from './mockData.js'

const MOCK_TOKEN_PREFIX = 'aquatrack-mock-token:'
const MOCK_STATE_KEY = 'aquatrack_mock_state_v1'

const clone = (value) => JSON.parse(JSON.stringify(value))

export function isMockToken(token) {
  return Boolean(token?.startsWith(MOCK_TOKEN_PREFIX))
}

export function findMockAccount(email, password) {
  const account = MOCK_ACCOUNTS.find(
    ({ user, password: expectedPassword }) =>
      user.email.toLowerCase() === email.trim().toLowerCase() &&
      expectedPassword === password
  )

  return account ? clone(account.user) : null
}

export function getMockToken(user) {
  return `${MOCK_TOKEN_PREFIX}${user.userId}`
}

export function getMockUserFromToken(token) {
  if (!isMockToken(token)) return null

  const userId = Number(token.slice(MOCK_TOKEN_PREFIX.length))
  const account = MOCK_ACCOUNTS.find(({ user }) => user.userId === userId)
  return account ? clone(account.user) : null
}

function createInitialState() {
  return {
    orders: clone(INITIAL_MOCK_ORDERS),
    notifications: clone(INITIAL_MOCK_NOTIFICATIONS),
    profiles: Object.fromEntries(
      MOCK_ACCOUNTS.map(({ user }) => [user.userId, clone(user)])
    ),
    storeSettings: clone(INITIAL_MOCK_STORE_SETTINGS),
    securitySettings: clone(INITIAL_MOCK_SECURITY_SETTINGS),
    paymentSettings: clone(INITIAL_MOCK_PAYMENT_SETTINGS),
  }
}

function readState() {
  const saved = sessionStorage.getItem(MOCK_STATE_KEY)
  if (!saved) {
    const state = createInitialState()
    sessionStorage.setItem(MOCK_STATE_KEY, JSON.stringify(state))
    return state
  }

  const state = JSON.parse(saved)
  if (
    !state ||
    !Array.isArray(state.orders) ||
    !Array.isArray(state.notifications) ||
    !state.profiles ||
    typeof state.profiles !== 'object'
  ) {
    throw new Error('Saved mock data is in an invalid format. Clear this tab session and try again.')
  }

  return state
}

function writeState(state) {
  sessionStorage.setItem(MOCK_STATE_KEY, JSON.stringify(state))
}

function requireRole(user, role) {
  if (user.role.toLowerCase() !== role.toLowerCase()) {
    throw new Error(`This mock endpoint requires the ${role} role.`)
  }
}

function findOrder(state, orderId) {
  const order = state.orders.find((item) => item.orderId === Number(orderId))
  if (!order) throw new Error('Order not found.')
  return order
}

function findAccount(userId, role) {
  return MOCK_ACCOUNTS.find(
    ({ user }) =>
      user.userId === Number(userId) &&
      (!role || user.role === role)
  )?.user
}

function addNotification(state, userId, orderId, title, message, type = 'Order') {
  state.notifications.unshift({
    notificationId: Date.now(),
    userId,
    orderId,
    title,
    message,
    type,
    isRead: false,
    createdAt: new Date().toISOString(),
  })
}

function updateOrder(state, order) {
  state.orders = state.orders.map((item) =>
    item.orderId === order.orderId ? order : item
  )
}

function riderOrder(order) {
  const customer = findAccount(order.userId, 'customer')
  return {
    orderId: order.orderId,
    gallons: order.gallons,
    orderType: order.orderType,
    address: order.address,
    latitude: order.latitude,
    longitude: order.longitude,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    totalAmount: order.totalAmount,
    borrowedContainerCount: order.borrowedContainerCount,
    jugStyle: order.jugStyle,
    waterType: order.waterType,
    status: order.status,
    orderDate: order.orderDate,
    customerName: customer?.fullName || order.customerName || 'Customer',
    customerPhoneNumber: customer?.phoneNumber || order.customerPhoneNumber || '',
  }
}

function parseBody(options) {
  return options.body ? JSON.parse(options.body) : {}
}

function getCustomerOrderSummary(order) {
  const rider = findAccount(order.riderId, 'rider')
  return {
    number: order.orderId,
    orderId: order.orderId,
    date: order.orderDate,
    orderDate: order.orderDate,
    gallons: order.gallons,
    itemCount: order.gallons,
    orderType: order.orderType,
    address: order.address,
    latitude: order.latitude,
    longitude: order.longitude,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    gcashReferenceNumber: order.gCashReferenceNumber,
    status: order.status,
    amount: order.totalAmount,
    totalAmount: order.totalAmount,
    riderId: order.riderId,
    riderName: rider?.fullName || null,
    riderPhone: rider?.phoneNumber || null,
  }
}

export async function requestMockApi(endpoint, options, user) {
  const [path, query = ''] = endpoint.split('?')
  const method = (options.method || 'GET').toUpperCase()
  const body = parseBody(options)
  const state = readState()

  if (path === '/Profile/me' && method === 'GET') {
    return clone(state.profiles[user.userId] || user)
  }

  if (path === '/Profile/me' && method === 'PUT') {
    const updatedUser = {
      ...user,
      ...(state.profiles[user.userId] || {}),
      ...body,
      userId: user.userId,
      role: user.role,
    }
    state.profiles[user.userId] = updatedUser
    writeState(state)
    return { message: 'Profile updated successfully!', ...clone(updatedUser) }
  }

  if (path === '/Orders' && method === 'POST') {
    const gallons = Number(body.gallons)
    if (!Number.isInteger(gallons) || gallons < 2 || gallons > 100) {
      throw new Error('Order must be between 2 and 100 gallons.')
    }
    if (!['Pickup', 'Delivery'].includes(body.orderType)) {
      throw new Error('Order type must be Pickup or Delivery.')
    }
    if (body.orderType === 'Delivery' && !body.address?.trim()) {
      throw new Error('Delivery address is required.')
    }
    if (
      body.orderType === 'Delivery' &&
      (body.latitude == null || body.longitude == null)
    ) {
      throw new Error('Delivery location is required.')
    }
    if (!['Cash', 'GCash'].includes(body.paymentMethod)) {
      throw new Error('Payment method must be Cash or GCash.')
    }
    if (
      body.paymentMethod === 'GCash' &&
      !/^\d{13}$/.test(body.gCashReferenceNumber || '')
    ) {
      throw new Error('GCash reference number must contain exactly 13 digits.')
    }

    const orderId = Math.max(9000, ...state.orders.map((order) => order.orderId)) + 1
    const subtotal = gallons * 25
    const order = {
      orderId,
      userId: user.userId,
      riderId: null,
      gallons,
      orderType: body.orderType,
      address: body.orderType === 'Delivery' ? body.address.trim() : '',
      latitude: body.orderType === 'Delivery' ? body.latitude : null,
      longitude: body.orderType === 'Delivery' ? body.longitude : null,
      paymentMethod: body.paymentMethod,
      paymentStatus: body.paymentMethod === 'GCash' ? 'Pending' : 'Not Required',
      gCashReferenceNumber: body.gCashReferenceNumber || null,
      totalAmount: subtotal + (body.orderType === 'Delivery' ? 30 : 0),
      subtotal,
      deliveryFee: body.orderType === 'Delivery' ? 30 : 0,
      status: 'Pending',
      orderDate: new Date().toISOString(),
      borrowedContainerCount: 0,
      returnedContainerCount: 0,
      items: [{
        productName: '5-gallon purified water jug',
        quantity: gallons,
        unit: '5-gallon jug',
        unitPrice: 25,
        lineTotal: subtotal,
      }],
      paymentTransactions: [],
    }
    state.orders.unshift(order)
    writeState(state)
    return { message: 'Order created successfully!', order: clone(order) }
  }

  if (path === '/Orders/my-orders' && method === 'GET') {
    return clone(state.orders.filter((order) => order.userId === user.userId))
  }

  if (path === '/Orders/all' && method === 'GET') {
    requireRole(user, 'admin')
    return state.orders.map((order) => ({
      ...clone(order),
      user: clone(findAccount(order.userId, 'customer') || null),
    }))
  }

  if (path === '/Orders/rider/my-orders' && method === 'GET') {
    requireRole(user, 'rider')
    return state.orders
      .filter((order) =>
        order.riderId === user.userId &&
        order.orderType === 'Delivery' &&
        order.status !== 'Cancelled'
      )
      .map(riderOrder)
  }

  const riderOrderMatch = path.match(/^\/Orders\/rider\/my-orders\/(\d+)$/)
  if (riderOrderMatch && method === 'GET') {
    requireRole(user, 'rider')
    const order = findOrder(state, riderOrderMatch[1])
    if (order.riderId !== user.userId) throw new Error('Assigned order not found.')
    return riderOrder(order)
  }

  const deliverMatch = path.match(/^\/Orders\/rider\/my-orders\/(\d+)\/deliver$/)
  if (deliverMatch && method === 'PUT') {
    requireRole(user, 'rider')
    const order = findOrder(state, deliverMatch[1])
    if (order.riderId !== user.userId || order.status !== 'Out for Delivery') {
      throw new Error('Only your orders out for delivery can be delivered.')
    }
    order.status = 'Delivered'
    order.deliveredAt = new Date().toISOString()
    updateOrder(state, order)
    addNotification(
      state,
      order.userId,
      order.orderId,
      'Order Delivered',
      `Your Order #${order.orderId} has been delivered successfully.`
    )
    writeState(state)
    return {
      message: 'Order marked as delivered successfully!',
      order: riderOrder(order),
    }
  }

  const customerOrderMatch = path.match(/^\/Admin\/customers\/(\d+)\/orders$/)
  if (customerOrderMatch && method === 'GET') {
    requireRole(user, 'admin')
    return state.orders
      .filter((order) => order.userId === Number(customerOrderMatch[1]))
      .map(getCustomerOrderSummary)
  }

  const adminEntityMatch = path.match(/^\/Admin\/(customers|riders)\/(\d+)$/)
  if (adminEntityMatch && method === 'GET') {
    requireRole(user, 'admin')
    const role = adminEntityMatch[1] === 'customers' ? 'customer' : 'rider'
    const account = findAccount(adminEntityMatch[2], role)
    if (!account) throw new Error('Account not found.')
    return clone(state.profiles[account.userId] || account)
  }

  const riderStatusMatch = path.match(/^\/Admin\/riders\/(\d+)\/status$/)
  if (riderStatusMatch && method === 'PUT') {
    requireRole(user, 'admin')
    const rider = findAccount(riderStatusMatch[1], 'rider')
    if (!rider) throw new Error('Rider account not found.')
    state.profiles[rider.userId] = {
      ...(state.profiles[rider.userId] || rider),
      isActive: Boolean(body.isActive),
    }
    writeState(state)
    return {
      message: 'Rider status updated successfully!',
      rider: clone(state.profiles[rider.userId]),
    }
  }

  const orderMatch = path.match(/^\/Orders\/(\d+)(?:\/(cancel|confirm-pickup|status|payment-status|payments))?$/)
  if (orderMatch) {
    const order = findOrder(state, orderMatch[1])
    const action = orderMatch[2]

    if (!action && method === 'GET') {
      if (order.userId !== user.userId) throw new Error('Order not found.')
      return clone(order)
    }
    if (action === 'cancel' && method === 'PUT') {
      if (order.userId !== user.userId || order.status !== 'Pending') {
        throw new Error('Only pending orders can be cancelled.')
      }
      order.status = 'Cancelled'
      updateOrder(state, order)
      writeState(state)
      return { message: 'Order cancelled successfully!' }
    }
    if (action === 'confirm-pickup' && method === 'PUT') {
      if (
        order.userId !== user.userId ||
        order.orderType !== 'Pickup' ||
        order.status !== 'Ready for Pickup'
      ) {
        throw new Error('This order is not ready to be picked up.')
      }
      order.status = 'Picked Up'
      updateOrder(state, order)
      writeState(state)
      return {
        message: 'Pickup confirmed successfully!',
        order: { orderId: order.orderId, status: order.status },
      }
    }
    if (action === 'status' && method === 'PUT') {
      requireRole(user, 'admin')
      const allowedStatuses = order.orderType === 'Delivery'
        ? ['Preparing', 'Out for Delivery', 'Delivered']
        : ['Preparing', 'Ready for Pickup', 'Picked Up']
      if (!allowedStatuses.includes(body.status)) {
        throw new Error('Invalid status for this order type.')
      }
      order.status = body.status
      updateOrder(state, order)
      addNotification(
        state,
        order.userId,
        order.orderId,
        'Order Status Updated',
        `Your Order #${order.orderId} is now ${order.status}.`
      )
      writeState(state)
      return { message: 'Order status updated successfully!', order: clone(order) }
    }
    if (action === 'payment-status' && method === 'PUT') {
      requireRole(user, 'admin')
      if (!['Verified', 'Rejected'].includes(body.paymentStatus)) {
        throw new Error('Payment status must be Verified or Rejected.')
      }
      order.paymentStatus = body.paymentStatus
      if (body.paymentStatus === 'Rejected') order.status = 'Cancelled'
      const transaction = (order.paymentTransactions || []).find(
        (item) => item.paymentTransactionId === body.paymentTransactionId
      ) || order.paymentTransactions?.[0]
      if (transaction) {
        transaction.paymentStatus = body.paymentStatus
        transaction.receivedAmount = body.receivedAmount ?? transaction.submittedAmount
        transaction.verifiedAt = body.paymentStatus === 'Verified' ? new Date().toISOString() : null
        transaction.rejectionReason = body.rejectionReason || ''
      }
      updateOrder(state, order)
      addNotification(
        state,
        order.userId,
        order.orderId,
        `GCash Payment ${body.paymentStatus}`,
        `Your payment for Order #${order.orderId} was ${body.paymentStatus.toLowerCase()}.`,
        'Payment'
      )
      writeState(state)
      return { message: 'Payment status updated successfully!', order: clone(order) }
    }
    if (action === 'payments' && method === 'POST') {
      if (order.userId !== user.userId) throw new Error('Order not found.')
      const transaction = {
        paymentTransactionId: Date.now(),
        orderId: order.orderId,
        gCashReferenceNumber: body.gCashReferenceNumber,
        submittedAmount: Number(body.submittedAmount),
        receivedAmount: null,
        paymentStatus: 'Pending',
        submittedAt: new Date().toISOString(),
        verifiedAt: null,
        rejectionReason: '',
      }
      order.paymentTransactions = [...(order.paymentTransactions || []), transaction]
      order.paymentStatus = 'Pending'
      updateOrder(state, order)
      writeState(state)
      return { message: 'Payment submitted successfully!', paymentTransaction: transaction }
    }
  }

  if (path === '/Admin/orders' && method === 'GET') {
    requireRole(user, 'admin')
    const filters = new URLSearchParams(query)
    return clone(state.orders
      .filter((order) => !filters.get('status') || order.status.toLowerCase() === filters.get('status').toLowerCase())
      .filter((order) => !filters.get('orderType') || order.orderType.toLowerCase() === filters.get('orderType').toLowerCase())
      .filter((order) => !filters.get('orderId') || String(order.orderId) === filters.get('orderId'))
      .filter((order) => !filters.get('userId') || String(order.userId) === filters.get('userId')))
  }

  const assignMatch = path.match(/^\/Admin\/orders\/(\d+)\/assign-rider$/)
  if (assignMatch && method === 'PUT') {
    requireRole(user, 'admin')
    const order = findOrder(state, assignMatch[1])
    const assignedRider = findAccount(body.riderId, 'rider')
    if (order.orderType !== 'Delivery' || !assignedRider) {
      throw new Error('A valid rider can only be assigned to delivery orders.')
    }
    order.riderId = assignedRider.userId
    updateOrder(state, order)
    addNotification(
      state,
      assignedRider.userId,
      order.orderId,
      'New Order Assigned',
      `Delivery order #${order.orderId} has been assigned to you.`
    )
    writeState(state)
    return {
      message: 'Rider assigned successfully!',
      orderId: order.orderId,
      rider: {
        userId: assignedRider.userId,
        fullName: assignedRider.fullName,
        phoneNumber: assignedRider.phoneNumber,
      },
    }
  }

  if (['/Admin/riders', '/Admin/customers', '/Admin/admins'].includes(path) && method === 'GET') {
    requireRole(user, 'admin')
    const role = path === '/Admin/riders'
      ? 'rider'
      : path === '/Admin/customers' ? 'customer' : 'admin'
    return MOCK_ACCOUNTS
      .filter(({ user: account }) => account.role === role)
      .map(({ user: account }) => {
        const profile = clone(state.profiles[account.userId] || account)
        if (role !== 'customer') return profile

        const customerOrders = state.orders.filter(
          (order) => order.userId === account.userId
        )
        const completedOrders = customerOrders.filter((order) =>
          ['Delivered', 'Picked Up'].includes(order.status)
        )
        const latestOrder = [...customerOrders].sort(
          (a, b) => new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime()
        )[0]
        return {
          ...profile,
          totalOrders: customerOrders.length,
          totalSpent: completedOrders.reduce((sum, order) => sum + order.totalAmount, 0),
          lastOrder: latestOrder?.orderDate || null,
        }
      })
  }

  if (path === '/Admin/statistics' && method === 'GET') {
    requireRole(user, 'admin')
    const completed = state.orders.filter((order) =>
      ['Delivered', 'Picked Up'].includes(order.status)
    )
    return {
      totalOrders: state.orders.length,
      pendingOrders: state.orders.filter((order) => order.status === 'Pending').length,
      processingOrders: state.orders.filter((order) => order.status === 'Preparing').length,
      completedOrders: completed.length,
      cancelledOrders: state.orders.filter((order) => order.status === 'Cancelled').length,
      totalCustomers: 1,
      totalRevenue: completed.reduce((sum, order) => sum + order.totalAmount, 0),
    }
  }

  if (path === '/Notifications' && method === 'GET') {
    return clone(state.notifications.filter((item) => item.userId === user.userId))
  }
  const notificationMatch = path.match(/^\/Notifications\/(\d+)\/read$/)
  if (notificationMatch && method === 'PUT') {
    const notification = state.notifications.find((item) =>
      item.notificationId === Number(notificationMatch[1]) &&
      item.userId === user.userId
    )
    if (!notification) throw new Error('Notification not found.')
    notification.isRead = true
    writeState(state)
    return { message: 'Notification marked as read.' }
  }

  if (path === '/StoreSettings' && method === 'GET') {
    return clone(state.storeSettings)
  }
  if (path === '/StoreSettings/profile' && method === 'PUT') {
    requireRole(user, 'admin')
    state.storeSettings = { ...state.storeSettings, ...body }
    writeState(state)
    return clone(state.storeSettings)
  }
  if (path === '/StoreSettings/operating-hours' && method === 'PUT') {
    requireRole(user, 'admin')
    state.storeSettings.operatingHours = body.operatingHours || []
    writeState(state)
    return { operatingHours: clone(state.storeSettings.operatingHours) }
  }
  if (path === '/StoreSettings/logo' && method === 'PUT') {
    requireRole(user, 'admin')
    state.storeSettings.logoPath = body.logoPath || ''
    writeState(state)
    return { logoPath: state.storeSettings.logoPath }
  }
  if (path === '/AdminSecurity/settings' && method === 'GET') {
    requireRole(user, 'admin')
    return clone(state.securitySettings)
  }
  if (path === '/AdminSecurity/settings' && method === 'PUT') {
    requireRole(user, 'admin')
    state.securitySettings = {
      ...state.securitySettings,
      ...body,
      updatedAt: new Date().toISOString(),
    }
    writeState(state)
    return clone(state.securitySettings)
  }

  if (['/AdminActivityLogs', '/AdminLoginHistory', '/AdminActiveSessions'].includes(path)) {
    requireRole(user, 'admin')
    return []
  }
  if (path.startsWith('/AdminActiveSessions/') && method === 'DELETE') {
    requireRole(user, 'admin')
    return { message: 'Mock session terminated.' }
  }

  if (path === '/PaymentSettings' && method === 'GET') {
    return clone(state.paymentSettings)
  }
  if (path === '/PaymentSettings' && method === 'PUT') {
    requireRole(user, 'admin')
    state.paymentSettings = { ...state.paymentSettings, ...body }
    writeState(state)
    return clone(state.paymentSettings)
  }
  if (path === '/Auth/change-password' && method === 'PUT') {
    return { message: 'Password updated successfully.' }
  }

  throw new Error(`Mock API does not implement ${method} ${path}.`)
}

export function saveMockProfilePicture(dataUrl, user) {
  const state = readState()
  const profile = state.profiles[user.userId] || clone(user)
  state.profiles[user.userId] = {
    ...profile,
    profilePicturePath: dataUrl,
    avatarUrl: dataUrl,
    profilePicture: dataUrl,
    photoUrl: dataUrl,
  }
  writeState(state)
  return { profilePicturePath: dataUrl }
}
