export const chatbotQuickReplies = {
  English: ['Track my order', 'Place a new order', 'Receipt help', 'Cancel an order'],
  Filipino: ['Subaybayan ang order', 'Gumawa ng bagong order', 'Tulong sa resibo', 'Kanselahin ang order'],
  Cebuano: ['Track sa akong order', 'Paghimo og bag-ong order', 'Tabang sa resibo', 'Ikansela ang order'],
}

export const chatbotCopy = {
  English: {
    title: 'AquaTrack Assistant',
    subtitle: 'Water delivery support',
    greeting: 'Hello! I can help with tracking, orders, receipts, or cancellations.',
    placeholder: 'Type your message...',
    send: 'Send',
    close: 'Close chat',
    open: 'Open AquaTrack chat',
    typing: 'Assistant is typing',
    fallback: 'I’m available to help, but I’m having trouble reaching the online service. Please try again in a moment.',
  },
  Filipino: {
    title: 'AquaTrack Assistant',
    subtitle: 'Tulong sa paghahatid ng tubig',
    greeting: 'Kamusta! Maaari kitang tulungan sa pagsubaybay, order, resibo, o pagkansela.',
    placeholder: 'I-type ang mensahe...',
    send: 'Ipadala',
    close: 'Isara ang chat',
    open: 'Buksan ang AquaTrack chat',
    typing: 'Nagsusulat ang assistant',
    fallback: 'Nandito ako para tumulong, pero may problema sa online na serbisyo. Subukan ulit mamaya.',
  },
  Cebuano: {
    title: 'AquaTrack Assistant',
    subtitle: 'Tabang sa paghatud sa tubig',
    greeting: 'Hello! Makatabang ko sa tracking, order, resibo, o pagkansela.',
    placeholder: 'Isulat imong mensahe...',
    send: 'Ipadala',
    close: 'Sirad-i ang chat',
    open: 'Ablihi ang AquaTrack chat',
    typing: 'Nagsulat ang assistant',
    fallback: 'Naa ko aron motabang, apan adunay problema sa online nga serbisyo. Sulayi pag-usab unya.',
  },
}

function normalizeLanguage(language) {
  if (language === 'Filipino' || language === 'Tagalog') return 'Filipino'
  if (language === 'Cebuano' || language === 'Bisaya') return 'Cebuano'
  return 'English'
}

export function getChatbotCopy(language) {
  return chatbotCopy[normalizeLanguage(language)] || chatbotCopy.English
}

export function getChatbotQuickReplies(language) {
  return chatbotQuickReplies[normalizeLanguage(language)] || chatbotQuickReplies.English
}

export function getLocalChatbotReply(message, language, context = null) {
  const text = String(message || '').trim().toLowerCase()
  const lang = normalizeLanguage(language)

  if (/\b(track|tracking|status|saan|nasaan|asa)\b/.test(text)) {
    const activeOrder = context?.activeOrder
    if (activeOrder) {
      const status = activeOrder.status
      if (lang === 'Filipino') {
        return `Ang iyong Order #${activeOrder.id} ay ${status}. Ito ay isang ${activeOrder.gallons}-gallon ${activeOrder.orderType?.toLowerCase() || 'delivery'} order at kasama ito sa iyong personal na kasalukuyang order.`
      }
      if (lang === 'Cebuano') {
        return `Ang imong Order #${activeOrder.id} kay ${status}. Kini usa ka ${activeOrder.gallons}-gallon ${activeOrder.orderType?.toLowerCase() || 'delivery'} order ug apil sa imong personal nga kasamtangang order.`
      }
      return `Your Order #${activeOrder.id} is ${status}. It is a ${activeOrder.gallons}-gallon ${activeOrder.orderType?.toLowerCase() || 'delivery'} order and is included in your own active orders.`
    }
    if (lang === 'Filipino') {
      return 'Wala kang kasalukuyang active order sa iyong account. Pumunta sa Mga Order upang gumawa ng bagong order.'
    }
    if (lang === 'Cebuano') {
      return 'Walay active order sa imong account karon. Lakaw sa Mga Order aron maghimo og bag-ong order.'
    }
    return 'You do not have an active order in your account. Open Orders to place a new order.'
  }

  if (/\b(new order|place.*order|bumili|bago|mag-order|order)\b/.test(text)) {
    if (lang === 'Filipino') {
      return 'Pindutin ang Mga Order sa ibaba, pagkatapos ay “New Order,” piliin ang dami at paraan ng pagbabayad.'
    }
    if (lang === 'Cebuano') {
      return 'I-tap ang Mga Order sa ubos, dayon “New Order,” pagpili sa gidaghanon ug paagi sa pagbayad.'
    }
    return 'Tap Orders in the bottom navigation, then choose New Order and select your gallons, address, and payment method.'
  }

  if (/\b(receipt|resibo|resibo)\b/.test(text)) {
    const latestReceipt = context?.latestReceipt
    if (latestReceipt) {
      if (lang === 'Filipino') {
        return `Nahanap ang iyong pinakabagong resibo, ${latestReceipt.receiptNumber}, na may status na ${latestReceipt.orderStatus}. Buksan ang Receipt History sa Profile upang tingnan o i-download ito.`
      }
      if (lang === 'Cebuano') {
        return `Nakakita og imong pinakabag-o nga resibo, ${latestReceipt.receiptNumber}, nga adunay status ${latestReceipt.orderStatus}. Ablihi ang Receipt History sa Profile aron tan-awon o i-download kini.`
      }
      return `Your latest receipt is ${latestReceipt.receiptNumber}, with order status ${latestReceipt.orderStatus}. Open Receipt History in Profile to view or download it.`
    }
    if (lang === 'Filipino') {
      return 'Wala kang available na resibo sa iyong account. Lilikha ang isang resibo kapag nakagawa ka ng order.'
    }
    if (lang === 'Cebuano') {
      return 'Walay available nga resibo sa imong account. Ang resibo motungha human makahimo ka og order.'
    }
    return 'No receipts are available for your account yet. A receipt will appear after you place an order.'
  }

  if (/\b(cancel|cancellation|kansela|kanselahin|ikansela)\b/.test(text)) {
    if (lang === 'Filipino') {
      return 'Buksan ang Mga Order o detalye ng order at pindutin ang Cancel Order habang may availability ang button.'
    }
    if (lang === 'Cebuano') {
      return 'Ablihi ang Mga Order o detalye sa order ug i-tap ang Cancel Order kung anaa pa ang button.'
    }
    return 'Open Orders or the order details and use Cancel Order while the cancellation action is available.'
  }

  if (/\b(hello|hi|hey|kamusta|kumusta|maayong)\b/.test(text)) {
    return getChatbotCopy(lang).greeting
  }

  if (lang === 'Filipino') {
    return 'Maaari akong tumulong sa mga order, pagsubaybay, resibo, o pagkansela. Ano ang kailangan mong gawin?'
  }
  if (lang === 'Cebuano') {
    return 'Makatabang ko sa mga order, tracking, resibo, o pagkansela. Unsay gusto nimong buhaton?'
  }
  return 'I can help with order placement, tracking, receipts, or cancellations. What would you like to do?'
}
