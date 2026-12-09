const DEMO_TOKEN_PREFIX = 'aquatrack-demo-token:'
const DEMO_ORDERS_KEY = 'aquatrack_demo_orders'
const DEMO_NOTIFICATIONS_KEY = 'aquatrack_demo_notifications'

const demoAccounts = [
  {
    password: 'Password123',
    user: {
      userId: 1,
      fullName: 'Ivan Santos',
      email: 'ivan@example.com',
      phoneNumber: '',
      address: '',
      licenseNumber: '',
      role: 'Customer',
      isActive: true,
    },
  },
  {
    password: 'Password123',
    user: {
      userId: 2,
      fullName: 'Mccoy Rider',
      email: 'mccoy@example.com',
      phoneNumber: '09123456789',
      address: '',
      licenseNumber: 'N02-12-345678',
      role: 'Rider',
      isActive: true,
    },
  },
  {
    password: 'Admin123',
    user: {
      userId: 3,
      fullName: 'Admin',
      email: 'admin@aquatrack.ph',
      phoneNumber: '',
      address: '',
      licenseNumber: '',
      role: 'Admin',
      isActive: true,
    },
  },
]

export function isDemoToken(token) {
  return Boolean(token?.startsWith(DEMO_TOKEN_PREFIX))
}

export function findDemoAccount(email, password) {
  const account = demoAccounts.find(
    ({ user, password: expectedPassword }) =>
      user.email.toLowerCase() === email.trim().toLowerCase() &&
      expectedPassword === password
  )

  return account ? { ...account.user } : null
}

export function getDemoToken(user) {
  return `${DEMO_TOKEN_PREFIX}${user.userId}`
}

export function getDemoUserFromToken(token) {
  if (!isDemoToken(token)) return null

  const userId = Number(token.slice(DEMO_TOKEN_PREFIX.length))
  const account = demoAccounts.find(({ user }) => user.userId === userId)
  return account ? { ...account.user } : null
}

function readOrders() {
  const saved = localStorage.getItem(DEMO_ORDERS_KEY)
  if (!saved) return []

  const orders = JSON.parse(saved)
  if (!Array.isArray(orders)) {
    throw new Error('Saved demo orders are in an invalid format.')
  }

  return orders
}

function writeOrders(orders) {
  localStorage.setItem(DEMO_ORDERS_KEY, JSON.stringify(orders))
}

function readNotifications() {
  const saved = localStorage.getItem(DEMO_NOTIFICATIONS_KEY)
  if (!saved) return []

  const notifications = JSON.parse(saved)
  if (!Array.isArray(notifications)) {
    throw new Error('Saved demo notifications are in an invalid format.')
  }

  return notifications
}

function writeNotifications(notifications) {
  localStorage.setItem(
    DEMO_NOTIFICATIONS_KEY,
    JSON.stringify(notifications)
  )
}

function addNotification(userId, orderId, title, message, type = 'Order') {
  const notifications = readNotifications()
  notifications.unshift({
    notificationId: Date.now(),
    userId,
    orderId,
    title,
    message,
    type,
    isRead: false,
    createdAt: new Date().toISOString(),
  })
  writeNotifications(notifications)
}

function parseBody(options) {
  return options.body ? JSON.parse(options.body) : {}
}

function requireRole(user, role) {
  if (user.role.toLowerCase() !== role.toLowerCase()) {
    throw new Error(`This demo endpoint requires the ${role} role.`)
  }
}

function requireOrder(orderId) {
  const order = readOrders().find(
    (item) => item.orderId === Number(orderId)
  )
  if (!order) throw new Error('Order not found.')
  return order
}

function getCustomer(userId) {
  return demoAccounts.find(
    ({ user }) => user.userId === Number(userId) && user.role === 'Customer'
  )?.user
}

function getRider(userId) {
  return demoAccounts.find(
    ({ user }) => user.userId === Number(userId) && user.role === 'Rider'
  )?.user
}

function riderOrder(order) {
  const customer = getCustomer(order.userId)
  return {
    orderId: order.orderId,
    gallons: order.gallons,
    orderType: order.orderType,
    address: order.address,
    latitude: order.latitude,
    longitude: order.longitude,
    paymentMethod: order.paymentMethod,
    totalAmount: order.totalAmount,
    status: order.status,
    orderDate: order.orderDate,
    customerName: customer?.fullName || 'Customer',
    customerPhoneNumber: customer?.phoneNumber || '',
  }
}

function notifyCustomer(order, title, message, type = 'Order') {
  addNotification(order.userId, order.orderId, title, message, type)
}

export async function requestDemoApi(endpoint, options, user) {
  const [path, query = ''] = endpoint.split('?')
  const method = (options.method || 'GET').toUpperCase()
  const body = parseBody(options)

  if (path === '/Profile/me' && method === 'GET') {
    return user
  }

  if (path === '/Profile/me' && method === 'PUT') {
    return {
      message: 'Profile updated successfully!',
      ...user,
      fullName: body.fullName || user.fullName,
      phoneNumber: body.phoneNumber ?? user.phoneNumber,
      address: body.address ?? user.address,
      licenseNumber: body.licenseNumber ?? user.licenseNumber,
    }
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

    const orders = readOrders()
    const orderId = Math.max(1000, ...orders.map((order) => order.orderId)) + 1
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
      gCashReferenceNumber:
        body.paymentMethod === 'GCash' ? body.gCashReferenceNumber : null,
      paymentStatus: body.paymentMethod === 'GCash' ? 'Pending' : 'Not Required',
      totalAmount: gallons * 25 + (body.orderType === 'Delivery' ? 30 : 0),
      status: 'Pending',
      orderDate: new Date().toISOString(),
    }

    orders.unshift(order)
    writeOrders(orders)

    return {
      message: 'Order created successfully!',
      order,
    }
  }

  if (path === '/Orders/my-orders' && method === 'GET') {
    return readOrders().filter((order) => order.userId === user.userId)
  }

  if (path === '/Orders/all' && method === 'GET') {
    requireRole(user, 'Admin')
    return readOrders().map((order) => ({
      ...order,
      user: getCustomer(order.userId) || null,
    }))
  }

  if (path === '/Orders/rider/my-orders' && method === 'GET') {
    requireRole(user, 'Rider')
    return readOrders()
      .filter(
        (order) =>
          order.riderId === user.userId &&
          order.orderType === 'Delivery' &&
          order.status !== 'Cancelled'
      )
      .map(riderOrder)
  }

  const riderOrderMatch = path.match(/^\/Orders\/rider\/my-orders\/(\d+)$/)
  if (riderOrderMatch && method === 'GET') {
    requireRole(user, 'Rider')
    const order = requireOrder(riderOrderMatch[1])
    if (order.riderId !== user.userId) {
      throw new Error('Assigned order not found.')
    }
    return riderOrder(order)
  }

  const deliverMatch = path.match(
    /^\/Orders\/rider\/my-orders\/(\d+)\/deliver$/
  )
  if (deliverMatch && method === 'PUT') {
    requireRole(user, 'Rider')
    const order = requireOrder(deliverMatch[1])
    if (order.riderId !== user.userId || order.status !== 'Out for Delivery') {
      throw new Error('Only your orders out for delivery can be delivered.')
    }
    order.status = 'Delivered'
    writeOrders(readOrders().map((item) => item.orderId === order.orderId ? order : item))
    notifyCustomer(
      order,
      'Order Delivered',
      `Your Order #${order.orderId} has been delivered successfully.`
    )
    return { message: 'Order marked as delivered successfully!', order: riderOrder(order) }
  }

  const orderMatch = path.match(/^\/Orders\/(\d+)(?:\/(cancel|confirm-pickup|status|payment-status))?$/)
  if (orderMatch) {
    const order = requireOrder(orderMatch[1])
    const action = orderMatch[2]

    if (!action && method === 'GET') {
      if (order.userId !== user.userId) throw new Error('Order not found.')
      return order
    }

    if (action === 'cancel' && method === 'PUT') {
      if (order.userId !== user.userId || order.status !== 'Pending') {
        throw new Error('Only pending orders can be cancelled.')
      }
      order.status = 'Cancelled'
      writeOrders(readOrders().map((item) => item.orderId === order.orderId ? order : item))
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
      writeOrders(readOrders().map((item) => item.orderId === order.orderId ? order : item))
      return {
        message: 'Pickup confirmed successfully!',
        order: { orderId: order.orderId, status: order.status },
      }
    }

    if (action === 'status' && method === 'PUT') {
      requireRole(user, 'Admin')
      const allowedStatuses = order.orderType === 'Delivery'
        ? ['Preparing', 'Out for Delivery', 'Delivered']
        : ['Preparing', 'Ready for Pickup', 'Picked Up']
      if (!allowedStatuses.includes(body.status)) {
        throw new Error('Invalid status for this order type.')
      }
      order.status = body.status
      writeOrders(readOrders().map((item) => item.orderId === order.orderId ? order : item))
      notifyCustomer(
        order,
        'Order Status Updated',
        `Your Order #${order.orderId} is now ${order.status}.`
      )
      return { message: 'Order status updated successfully!', order }
    }

    if (action === 'payment-status' && method === 'PUT') {
      requireRole(user, 'Admin')
      if (!['Verified', 'Rejected'].includes(body.paymentStatus)) {
        throw new Error('Payment status must be Verified or Rejected.')
      }
      order.paymentStatus = body.paymentStatus
      if (body.paymentStatus === 'Rejected') order.status = 'Cancelled'
      writeOrders(readOrders().map((item) => item.orderId === order.orderId ? order : item))
      notifyCustomer(
        order,
        `GCash Payment ${body.paymentStatus}`,
        `Your payment for Order #${order.orderId} was ${body.paymentStatus.toLowerCase()}.`,
        'Payment'
      )
      return { message: 'Payment status updated successfully!', order }
    }
  }

  if (path === '/Admin/orders' && method === 'GET') {
    requireRole(user, 'Admin')
    const filters = new URLSearchParams(query)
    return readOrders()
      .filter((order) => !filters.get('status') || order.status.toLowerCase() === filters.get('status').toLowerCase())
      .filter((order) => !filters.get('orderType') || order.orderType.toLowerCase() === filters.get('orderType').toLowerCase())
      .filter((order) => !filters.get('orderId') || String(order.orderId) === filters.get('orderId'))
      .filter((order) => !filters.get('userId') || String(order.userId) === filters.get('userId'))
  }

  const assignMatch = path.match(/^\/Admin\/orders\/(\d+)\/assign-rider$/)
  if (assignMatch && method === 'PUT') {
    requireRole(user, 'Admin')
    const order = requireOrder(assignMatch[1])
    const rider = getRider(body.riderId)
    if (order.orderType !== 'Delivery' || !rider) {
      throw new Error('A valid rider can only be assigned to delivery orders.')
    }
    order.riderId = rider.userId
    writeOrders(readOrders().map((item) => item.orderId === order.orderId ? order : item))
    addNotification(
      rider.userId,
      order.orderId,
      'New Order Assigned',
      `Delivery order #${order.orderId} has been assigned to you.`
    )
    return {
      message: 'Rider assigned successfully!',
      orderId: order.orderId,
      rider: {
        userId: rider.userId,
        fullName: rider.fullName,
        phoneNumber: rider.phoneNumber,
      },
    }
  }

  if (path === '/Admin/riders' && method === 'GET') {
    requireRole(user, 'Admin')
    return demoAccounts.filter(({ user: account }) => account.role === 'Rider').map(({ user: rider }) => rider)
  }

  if (path === '/Admin/customers' && method === 'GET') {
    requireRole(user, 'Admin')
    return demoAccounts.filter(({ user: account }) => account.role === 'Customer').map(({ user: customer }) => customer)
  }

  if (path === '/Admin/admins' && method === 'GET') {
    requireRole(user, 'Admin')
    return demoAccounts.filter(({ user: account }) => account.role === 'Admin').map(({ user: admin }) => admin)
  }

  const customerOrdersMatch = path.match(/^\/Admin\/customers\/(\d+)\/orders$/)
  if (customerOrdersMatch && method === 'GET') {
    requireRole(user, 'Admin')
    return readOrders()
      .filter((order) => order.userId === Number(customerOrdersMatch[1]))
      .map((order) => ({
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
        riderName: getRider(order.riderId)?.fullName || null,
        riderPhone: getRider(order.riderId)?.phoneNumber || null,
      }))
  }

  const adminEntityMatch = path.match(/^\/Admin\/(customers|riders)\/(\d+)$/)
  if (adminEntityMatch && method === 'GET') {
    requireRole(user, 'Admin')
    const entity = adminEntityMatch[1] === 'customers'
      ? getCustomer(adminEntityMatch[2])
      : getRider(adminEntityMatch[2])
    if (!entity) throw new Error('Account not found.')
    return entity
  }

  if (path === '/Admin/statistics' && method === 'GET') {
    requireRole(user, 'Admin')
    const orders = readOrders()
    return {
      totalOrders: orders.length,
      pendingOrders: orders.filter((order) => order.status === 'Pending').length,
      processingOrders: orders.filter((order) => order.status === 'Preparing').length,
      completedOrders: orders.filter((order) => ['Delivered', 'Picked Up'].includes(order.status)).length,
      cancelledOrders: orders.filter((order) => order.status === 'Cancelled').length,
      totalCustomers: 1,
      totalRevenue: orders
        .filter((order) => ['Delivered', 'Picked Up'].includes(order.status))
        .reduce((sum, order) => sum + order.totalAmount, 0),
    }
  }

  if (path === '/Notifications' && method === 'GET') {
    return readNotifications().filter((item) => item.userId === user.userId)
  }

  const notificationMatch = path.match(/^\/Notifications\/(\d+)\/read$/)
  if (notificationMatch && method === 'PUT') {
    const notifications = readNotifications()
    const notification = notifications.find(
      (item) =>
        item.notificationId === Number(notificationMatch[1]) &&
        item.userId === user.userId
    )
    if (!notification) throw new Error('Notification not found.')
    notification.isRead = true
    writeNotifications(notifications)
    return { message: 'Notification marked as read.' }
  }

  if (path === '/StoreSettings' && method === 'GET') {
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

  if (path === '/AdminSecurity/settings' && method === 'GET') {
    requireRole(user, 'Admin')
    return {
      maxFailedLoginAttempts: 5,
      lockoutDurationMinutes: 15,
      updatedAt: new Date().toISOString(),
    }
  }

  if (
    path === '/AdminActivityLogs' ||
    path === '/AdminLoginHistory' ||
    path === '/AdminActiveSessions'
  ) {
    requireRole(user, 'Admin')
    return []
  }

  if (path.startsWith('/AdminActiveSessions/') && method === 'DELETE') {
    requireRole(user, 'Admin')
    return { message: 'Demo session terminated.' }
  }

  throw new Error(`Demo API does not implement ${method} ${path}.`)
}
