const now = Date.now()
const minutesAgo = (minutes) => new Date(now - minutes * 60_000).toISOString()

export const MOCK_ACCOUNTS = [
  {
    password: 'demo123',
    user: {
      userId: 9001,
      fullName: 'Mccoy Rider',
      email: 'mock.rider@aquatrack.demo',
      phoneNumber: '09171234567',
      address: 'AquaTrack Water Station, Cebu City, Cebu',
      licenseNumber: 'N02-12-345678',
      licensePlate: 'ABC 1234',
      vehicleType: 'Motorcycle',
      shiftStatus: 'Active shift',
      isActive: true,
      role: 'rider',
    },
  },
  {
    password: 'demo123',
    user: {
      userId: 9002,
      fullName: 'Jamie Customer',
      email: 'mock.customer@aquatrack.demo',
      phoneNumber: '09181234567',
      address: 'Block 8, Lot 12, Banilad, Cebu City, Cebu',
      createdAt: '2025-01-15T08:00:00.000Z',
      isActive: true,
      role: 'customer',
    },
  },
  {
    password: 'demo123',
    user: {
      userId: 9003,
      fullName: 'AquaTrack Demo Admin',
      email: 'mock.admin@aquatrack.demo',
      phoneNumber: '0321234567',
      address: 'Cebu City, Cebu',
      isActive: true,
      role: 'admin',
    },
  },
]

const customer = MOCK_ACCOUNTS.find(({ user }) => user.role === 'customer').user
const rider = MOCK_ACCOUNTS.find(({ user }) => user.role === 'rider').user

function createOrder({
  orderId,
  minutes,
  status,
  gallons,
  jugStyle,
  waterType,
  address,
  latitude,
  longitude,
  paymentMethod,
  paymentStatus,
  borrowedContainerCount,
  totalAmount,
}) {
  const date = minutesAgo(minutes)
  const unitPrice = 25
  const productName = `5-gallon ${jugStyle} ${waterType} water jug`
  return {
    orderId,
    userId: customer.userId,
    riderId: rider.userId,
    gallons,
    orderType: 'Delivery',
    address,
    latitude,
    longitude,
    paymentMethod,
    paymentStatus,
    gCashReferenceNumber: paymentMethod === 'GCash' ? `GC${orderId}0426` : null,
    totalAmount,
    subtotal: gallons * unitPrice,
    deliveryFee: totalAmount - gallons * unitPrice,
    status,
    orderDate: date,
    customerName: customer.fullName,
    customerPhoneNumber: customer.phoneNumber,
    borrowedContainerCount,
    returnedContainerCount: 0,
    jugStyle,
    waterType,
    items: [{
      productName,
      quantity: gallons,
      unit: '5-gallon jug',
      unitPrice,
      lineTotal: gallons * unitPrice,
    }],
    paymentTransactions: paymentMethod === 'GCash'
      ? [{
          paymentTransactionId: orderId * 10,
          orderId,
          gCashReferenceNumber: `GC${orderId}0426`,
          submittedAmount: totalAmount,
          receivedAmount: paymentStatus === 'Verified' ? totalAmount : null,
          paymentStatus,
          submittedAt: date,
          verifiedAt: paymentStatus === 'Verified' ? date : null,
          rejectionReason: '',
        }]
      : [],
  }
}

export const INITIAL_MOCK_ORDERS = [
  createOrder({
    orderId: 9101,
    minutes: 25,
    status: 'Out for Delivery',
    gallons: 4,
    jugStyle: 'slim',
    waterType: 'purified',
    address: 'Unit 4B, Cebu Business Park, Cebu City, Cebu',
    latitude: 10.3172,
    longitude: 123.9055,
    paymentMethod: 'GCash',
    paymentStatus: 'Verified',
    borrowedContainerCount: 2,
    totalAmount: 130,
  }),
  createOrder({
    orderId: 9102,
    minutes: 12,
    status: 'Preparing',
    gallons: 6,
    jugStyle: 'round',
    waterType: 'alkaline',
    address: '22 Gov. M. Cuenco Ave, Banilad, Cebu City, Cebu',
    latitude: 10.3384,
    longitude: 123.9118,
    paymentMethod: 'Cash',
    paymentStatus: 'Not Required',
    borrowedContainerCount: 1,
    totalAmount: 180,
  }),
  createOrder({
    orderId: 9098,
    minutes: 180,
    status: 'Delivered',
    gallons: 3,
    jugStyle: 'slim',
    waterType: 'purified',
    address: '15 Mango Avenue, Cebu City, Cebu',
    latitude: 10.3102,
    longitude: 123.8936,
    paymentMethod: 'Cash',
    paymentStatus: 'Not Required',
    borrowedContainerCount: 0,
    totalAmount: 105,
  }),
  createOrder({
    orderId: 9094,
    minutes: 1440,
    status: 'Delivered',
    gallons: 5,
    jugStyle: 'round',
    waterType: 'alkaline',
    address: '8A Escario Street, Cebu City, Cebu',
    latitude: 10.3197,
    longitude: 123.8996,
    paymentMethod: 'GCash',
    paymentStatus: 'Verified',
    borrowedContainerCount: 2,
    totalAmount: 155,
  }),
  createOrder({
    orderId: 9089,
    minutes: 2880,
    status: 'Delivered',
    gallons: 2,
    jugStyle: 'slim',
    waterType: 'alkaline',
    address: '6 Paseo Saturnino, Banilad, Cebu City, Cebu',
    latitude: 10.3422,
    longitude: 123.9127,
    paymentMethod: 'Cash',
    paymentStatus: 'Not Required',
    borrowedContainerCount: 1,
    totalAmount: 80,
  }),
]

export const INITIAL_MOCK_NOTIFICATIONS = [
  {
    notificationId: 9201,
    userId: rider.userId,
    orderId: 9102,
    title: 'New job assigned',
    message: 'Delivery order #9102 is ready for you to review.',
    type: 'Order',
    isRead: false,
    createdAt: minutesAgo(12),
  },
  {
    notificationId: 9202,
    userId: rider.userId,
    orderId: 9101,
    title: 'Payment verified',
    message: 'GCash payment for Order #9101 has been verified.',
    type: 'Payment',
    isRead: false,
    createdAt: minutesAgo(20),
  },
  {
    notificationId: 9203,
    userId: rider.userId,
    orderId: 9101,
    title: 'Route update',
    message: 'Traffic is light on the route to Cebu Business Park.',
    type: 'Delivery',
    isRead: true,
    createdAt: minutesAgo(22),
  },
]

export const INITIAL_MOCK_STORE_SETTINGS = {
  storeName: 'AquaTrack Water Station',
  address: 'M.J. Cuenco Avenue, Cebu City, Cebu',
  contactNumber: '+63 917 123 4567',
  email: 'hello@aquatrack.demo',
  operatingHours: [],
  logoPath: '',
  updatedAt: null,
}

export const INITIAL_MOCK_SECURITY_SETTINGS = {
  maxFailedLoginAttempts: 5,
  lockoutDurationMinutes: 15,
  updatedAt: new Date(now).toISOString(),
}

export const INITIAL_MOCK_PAYMENT_SETTINGS = {
  gCashAccountName: 'AquaTrack Water Station',
  gCashMobileNumber: '09171234567',
  qrCodePath: '',
  enabledMethods: ['GCash', 'Cash'],
}
