function normalizeLanguage(language) {
  if (language === 'Filipino' || language === 'Tagalog') return 'Filipino'
  if (language === 'Cebuano' || language === 'Bisaya') return 'Cebuano'
  return 'English'
}

function matches(text, words) {
  return words.some((word) => text.includes(word))
}

function formatEta(order) {
  const rawEstimate = Number(order?.estimatedTime)
  const safeEstimate = Number.isFinite(rawEstimate)
    ? Math.max(0, Math.round(rawEstimate))
    : 0
  return 20 + safeEstimate
}

export function handleChatbotMessage(message, language, context) {
  const text = String(message || '').trim().toLowerCase()
  const lang = normalizeLanguage(language)
  const active = context?.activeOrder
  const latestReceipt = context?.latestReceipt
  const name = context?.profile?.name

  if (!context?.allowed) {
    if (lang === 'Filipino') {
      return 'Mag-sign in muna bilang customer upang makita ang iyong mga order at resibo.'
    }
    if (lang === 'Cebuano') {
      return 'Mag-sign in una isip customer aron makita ang imong mga order ug resibo.'
    }
    return 'An active customer session is required to view personal orders and receipts.'
  }

  if (matches(text, ['track', 'tracking', 'status', 'nasaan', 'saan', 'asa'])) {
    if (!active) {
      if (lang === 'Filipino') return 'Wala kang kasalukuyang active order sa iyong account.'
      if (lang === 'Cebuano') return 'Walay kasamtangang active order sa imong account.'
      return 'You do not have an active order in your account.'
    }

    if (lang === 'Filipino') {
      return `Order #${active.id}: ${active.status}. Estimadong delivery time ay ${formatEta(active)} minuto (${active.gallons} galon, ${active.orderType}).`
    }
    if (lang === 'Cebuano') {
      return `Order #${active.id}: ${active.status}. Ang estimated delivery time kay ${formatEta(active)} minuto (${active.gallons} galon, ${active.orderType}).`
    }
    return `Order #${active.id}: ${active.status}. Estimated delivery time is ${formatEta(active)} minutes (${active.gallons} gallons, ${active.orderType}).`
  }

  if (matches(text, ['receipt', 'resibo'])) {
    if (!latestReceipt) {
      if (lang === 'Filipino') return 'Wala kang available na resibo sa iyong account.'
      if (lang === 'Cebuano') return 'Walay available nga resibo sa imong account.'
      return 'No receipts are available for your account yet.'
    }

    if (lang === 'Filipino') {
      return `Ang iyong latest receipt ay ${latestReceipt.receiptNumber}. Order status: ${latestReceipt.orderStatus}; payment: ${latestReceipt.paymentMethod}; payment status: ${latestReceipt.paymentStatus}; total: ₱${Number(latestReceipt.totalAmount || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 })}.`
    }
    if (lang === 'Cebuano') {
      return `Ang imong latest receipt kay ${latestReceipt.receiptNumber}. Order status: ${latestReceipt.orderStatus}; payment: ${latestReceipt.paymentMethod}; payment status: ${latestReceipt.paymentStatus}; total: ₱${Number(latestReceipt.totalAmount || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 })}.`
    }
    return `Your latest receipt is ${latestReceipt.receiptNumber}. Order status: ${latestReceipt.orderStatus}; payment: ${latestReceipt.paymentMethod}; payment status: ${latestReceipt.paymentStatus}; total: ₱${Number(latestReceipt.totalAmount || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 })}.`
  }

  if (matches(text, ['payment', 'bayad', 'gcash', 'cash', 'cash on delivery'])) {
    const payment = latestReceipt?.paymentMethod
      || active?.paymentMethod
      || 'Not specified'
    const paymentStatus = latestReceipt?.paymentStatus
      || active?.paymentStatus
      || 'Not specified'

    if (lang === 'Filipino') return `Ang payment method sa iyong latest/active order ay ${payment}, at ang payment status ay ${paymentStatus}.`
    if (lang === 'Cebuano') return `Ang payment method sa imong latest/active order kay ${payment}, ug ang payment status kay ${paymentStatus}.`
    return `The payment method for your latest/active order is ${payment}, and the payment status is ${paymentStatus}.`
  }

  if (matches(text, ['cancel', 'kansela', 'kanselahin', 'ikansela'])) {
    if (active?.status?.toLowerCase() === 'pending') {
      if (lang === 'Filipino') return `Maaari mong kanselahin ang pending na Order #${active.id} sa Track Your Order, kung available pa ang Cancel Order button.`
      if (lang === 'Cebuano') return `Mahimo nimong kanselahon ang pending nga Order #${active.id} sa Track Your Order, kung anaa pa ang Cancel Order button.`
      return `You can cancel pending Order #${active.id} in Track Your Order while the Cancel Order button is available.`
    }
    if (lang === 'Filipino') return 'Ang kasalukuyang order ay hindi na maa-cancel kung hindi na nasa pending status.'
    if (lang === 'Cebuano') return 'Ang kasamtangang order dili na mahimong kanselahon kung dili na sa pending status.'
    return 'Your active order cannot be cancelled unless it is still in pending status.'
  }

  if (matches(text, ['new order', 'place order', 'bago', 'mag-order', 'himo'])) {
    if (lang === 'Filipino') return 'Pumunta sa Mga Order at piliin ang New Order. Maaari kang pumili ng dami ng galon, order type, address, at payment method.'
    if (lang === 'Cebuano') return 'Lakaw sa Mga Order ug pilia ang New Order. Makapili ka sa gidaghanon sa galon, order type, address, ug payment method.'
    return 'Open Orders and choose New Order. You can select gallons, delivery or pickup, address, and payment method.'
  }

  if (matches(text, ['hello', 'hi', 'hey', 'kamusta', 'kumusta', 'maayong'])) {
    if (lang === 'Filipino') return `Kamusta${name ? `, ${name}` : ''}! Maaari kitang tulungan sa iyong active order, estimated time, payment, at resibo.`
    if (lang === 'Cebuano') return `Maayong adlaw${name ? `, ${name}` : ''}! Makatabang ko sa imong active order, estimated time, payment, ug resibo.`
    return `Hello${name ? `, ${name}` : ''}! I can help with your active order, estimated time, payment, and receipts.`
  }

  if (lang === 'Filipino') {
    return 'Maaari kitang tulungan tungkol sa iyong active order, estimated travel time, payment method, cancellation, at receipt history.'
  }
  if (lang === 'Cebuano') {
    return 'Makatabang ko bahin sa imong active order, estimated travel time, payment method, cancellation, ug receipt history.'
  }
  return 'I can help with your active order, estimated travel time, payment method, cancellation, and receipt history.'
}
