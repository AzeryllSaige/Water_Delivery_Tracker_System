import { createContext, useContext, useEffect, useMemo, useState } from 'react'

const I18nContext = createContext(null)

export const translations = {
  English: {},
  Filipino: {
    'Home': 'Home',
    'Orders': 'Mga Order',
    'Notifications': 'Mga Abiso',
    'Profile': 'Profile',
    'Settings': 'Mga Setting',
    'Customers': 'Mga Customer',
    'Personal information': 'Personal na Impormasyon',
    'Customer ID': 'ID ng Customer',
    'Full name': 'Buong Pangalan',
    'Mobile number': 'Numero ng Mobile',
    'Location': 'Lokasyon',
    'No mobile number provided': 'Walang ibinigay na numero ng mobile',
    'No address provided': 'Walang ibinigay na address',
    'Customer': 'Customer',
    'Customer since Jan 2025': 'Customer mula Enero 2025',
    'Order History': 'Kasaysayan ng Order',
    'View All Orders': 'Tingnan Lahat ng Order',
    'View your previous and completed orders': 'Tingnan ang iyong nakaraang at natapos na mga order',
    'Receipt History': 'Kasaysayan ng Resibo',
    'Receipt': 'Resibo',
    'Receipt number': 'Numero ng Resibo',
    'Order date': 'Petsa ng Order',
    'Paid': 'Bayad na',
    'Search and view your order receipts': 'Hanapin at tingnan ang iyong mga resibo ng order',
    'Search receipts by date': 'Maghanap ng mga resibo ayon sa petsa',
    'Clear date': 'I-clear ang petsa',
    'No receipts found for this date.': 'Walang nahanap na resibo sa petsang ito.',
    'No receipts available.': 'Walang available na mga resibo.',
    'Open receipt': 'Buksan ang resibo',
    'items': 'mga item',
    'Close': 'Isara',
    'Subtotal': 'Subtotal',
    'Delivery fee': 'Bayad sa paghahatid',
    'Total': 'Kabuuan',
    'Payment status': 'Status ng bayad',
    'Payment method': 'Paraan ng pagbabayad',
    'Order status': 'Status ng order',
    'Cash on Delivery': 'Bayad pagdating',
    'GCash': 'GCash',
    'Not Required': 'Hindi kailangan',
    'Not required': 'Hindi kailangan',
    'Not specified': 'Hindi tinukoy',
    'Current': 'Kasalukuyan',
    'Processing': 'Pinoproseso',
    'Preparing': 'Inihahanda',
    'Ready for Pickup': 'Handa nang kunin',
    'Out for Delivery': 'Ipinapahatid na',
    'Verified': 'Beripikado',
    'Rejected': 'Tinanggihan',
    'Filter receipts by status': 'Salain ang mga resibo ayon sa status',
    'Cancel Order': 'Kanselahin ang Order',
    'Cancelling...': 'Kinakansela...',
    'Print receipt': 'I-print ang resibo',
    'Download receipt': 'I-download ang resibo',
    'Item': 'Item',
    'Qty': 'Dami',
    'Unit price': 'Presyo bawat yunit',
    'Line total': 'Kabuuan ng item',
    'Application settings': 'Mga Setting ng Aplikasyon',
    'Edit account': 'I-edit ang Account',
    'Name, Location, Contact Number': 'Pangalan, Lokasyon, Numero ng Kontak',
    'Change password': 'Palitan ang Password',
    'Update your password': 'I-update ang iyong password',
    'Change photo': 'Palitan ang larawan',
    'Estimated delivery': 'Tinatayang paghahatid',
    'mins': 'minuto',
    'Pickup': 'Kukunin',
    'Language': 'Wika',
    'Dark mode': 'Dark Mode',
    'Back': 'Bumalik',
    'Cancel': 'Kanselahin',
    'Save language': 'I-save ang Wika',
    'Save': 'I-save',
    'All': 'Lahat',
    'Delivered': 'Naihatid',
    'Picked Up': 'Kinuha',
    'Cancelled': 'Kinansela',
    'Loading your orders...': 'Naglo-load ng iyong mga order...',
    'Try Again': 'Subukan Muli',
    'No Orders Found': 'Walang Nahanap na Order',
    'Your completed and cancelled orders will appear here.': 'Lalabas dito ang iyong natapos at kinanselang mga order.',
    'Total History Orders': 'Kabuuang Kasaysayan ng Order',
    'View your completed and cancelled orders': 'Tingnan ang iyong natapos at kinanselang mga order',
    'Order ID': 'ID ng Order',
    'Order Date': 'Petsa ng Order',
    'Order Type': 'Uri ng Order',
    'Quantity': 'Dami',
    'Gallons': 'Galon',
    'Total Amount': 'Kabuuang Halaga',
    'View Details': 'Tingnan ang Detalye',
    'Date unavailable': 'Hindi available ang petsa',
    'Delivery': 'Paghahatid',
    'Pending': 'Nakabinbin',
    'Completed': 'Nakumpleto',
    'Send Feedback': 'Magpadala ng Feedback',
    'Feedback Category': 'Kategorya ng Feedback',
    'Your Message': 'Iyong Mensahe',
    'Submit Feedback': 'Isumite ang Feedback',
    'Confirm Category': 'Kumpirmahin ang Kategorya',
    'Delivery Service Issue': 'Suliranin sa Serbisyo ng Paghahatid',
    'Late, missed or incomplete delivery': 'Naantalang, hindi natanggap, o hindi kumpletong paghahatid',
    'Water Quality': 'Kalidad ng Tubig',
    'Taste, smell, clarity or container cleanliness': 'Lasa, amoy, kalinawan, o kalinisan ng lalagyan',
    'Order Appeal': 'Apela sa Order',
    'Request a review or refund for an order': 'Humiling ng pagsusuri o refund para sa isang order',
    'Other': 'Iba Pa',
    'Others': 'Iba Pa',
    'Anything else you would like to tell us': 'Anumang iba pang nais mong sabihin sa amin',
    'Choose what your feedback is about so we can send it to the right team.': 'Piliin kung tungkol saan ang iyong feedback upang maipadala ito sa tamang team.',
    'We value your experience! Let us know how we can improve our service or request an appeal for an order issue.': 'Pinahahalagahan namin ang iyong karanasan! Sabihin sa amin kung paano namin mapapabuti ang serbisyo o humiling ng apela sa isyu sa order.',
    'Describe your feedback or order concern in detail here...': 'Ilarawan nang detalyado ang iyong feedback o isyu sa order dito...',
    'Application Settings': 'Mga Setting ng Aplikasyon',
    'APPEARANCE': 'ITSURA',
    'NOTIFICATIONS': 'MGA ABISO',
    'Push Notifications': 'Push Notifications',
    'Email Digests': 'Email Summaries',
    'Switch app appearance': 'Baguhin ang itsura ng app',
    'Order updates and promos': 'Mga update at promo sa order',
    'Daily summary at 8:00 PM': 'Pang-araw-araw na buod sa 8:00 PM',
    'Complete your profile': 'Kumpletuhin ang iyong profile',
    'Add your details so deliveries and checkout can be faster.': 'Idagdag ang iyong detalye para mas mabilis ang paghahatid at checkout.',
    'Complete your profile by adding your delivery and contact details for faster ordering.': 'Kumpletuhin ang iyong profile sa pagdagdag ng detalye ng paghahatid at kontak para mas mabilis ang pag-order.',
    'Add Details': 'Magdagdag ng Detalye',
    'Please complete all required profile fields.': 'Pakikumpletong lahat ng kinakailangang field sa profile.',
    'Save details': 'I-save ang mga Detalye',
    'Saving...': 'Sine-save...',
    'Finish later': 'Tapusin Mamaya',
    'Delivery address': 'Address ng Paghahatid',
    'Delivery details autofilled from your profile': 'Awtomatikong inilagay ang detalye ng paghahatid mula sa iyong profile',
    'AquaTrack Assistant': 'AquaTrack Assistant',
    'Water delivery support': 'Tulong sa paghahatid ng tubig',
    'Type your message...': 'I-type ang mensahe...',
    'Send': 'Ipadala',
    'Close chat': 'Isara ang chat',
    'Open AquaTrack chat': 'Buksan ang AquaTrack chat',
    'Assistant is typing': 'Nagsusulat ang assistant',
  },
  Cebuano: {
    'Home': 'Panahon',
    'Orders': 'Mga Order',
    'Notifications': 'Mga Abiso',
    'Profile': 'Profile',
    'Settings': 'Mga Setting',
    'Customers': 'Mga Customer',
    'Personal information': 'Personal nga Impormasyon',
    'Customer ID': 'ID sa Customer',
    'Full name': 'Tibuok Pangalan',
    'Mobile number': 'Numero sa Mobile',
    'Location': 'Lokasyon',
    'No mobile number provided': 'Walay numero sa mobile nga gihatag',
    'No address provided': 'Walay address nga gihatag',
    'Customer': 'Customer',
    'Customer since Jan 2025': 'Customer sukad Enero 2025',
    'Order History': 'Kasaysayan sa Order',
    'View All Orders': 'Tan-Awa Ang Tanang Order',
    'View your previous and completed orders': 'Tan-awa ang imong kanhi ug nahuman nga mga order',
    'Receipt History': 'Kasaysayan sa Resibo',
    'Receipt': 'Resibo',
    'Receipt number': 'Numero sa Resibo',
    'Order date': 'Petsa sa Order',
    'Paid': 'Nabayran',
    'Search and view your order receipts': 'Pangitaa ug tan-awa ang imong mga resibo sa order',
    'Search receipts by date': 'Pangitaa ang mga resibo pinaagi sa petsa',
    'Clear date': 'Hawani ang petsa',
    'No receipts found for this date.': 'Walay nakitang resibo niining petsaha.',
    'No receipts available.': 'Walay mga resibo nga anaa.',
    'Open receipt': 'Ablihi ang resibo',
    'items': 'ka item',
    'Close': 'Sirad-i',
    'Subtotal': 'Subtotal',
    'Delivery fee': 'Bayad sa paghatud',
    'Total': 'Kinatibuk-an',
    'Payment status': 'Kahimtang sa bayad',
    'Payment method': 'Paagi sa pagbayad',
    'Order status': 'Kahimtang sa order',
    'Cash on Delivery': 'Bayad sa pag-abot',
    'GCash': 'GCash',
    'Not Required': 'Dili kinahanglan',
    'Not required': 'Dili kinahanglan',
    'Not specified': 'Wala matino',
    'Current': 'Karon',
    'Processing': 'Giproseso',
    'Preparing': 'Giandam',
    'Ready for Pickup': 'Andam na kuhaon',
    'Out for Delivery': 'Gipadulong na',
    'Verified': 'Napamatud-an',
    'Rejected': 'Gibalibaran',
    'Filter receipts by status': 'Pilia ang mga resibo sumala sa kahimtang',
    'Cancel Order': 'Ikansela ang Order',
    'Cancelling...': 'Nagkansela...',
    'Print receipt': 'I-print ang resibo',
    'Download receipt': 'I-download ang resibo',
    'Item': 'Item',
    'Qty': 'Kadaghan',
    'Unit price': 'Presyo matag yunit',
    'Line total': 'Kinatibuk-ang kantidad sa item',
    'Application settings': 'Mga Setting sa Aplikasyon',
    'Edit account': 'Usba ang Account',
    'Name, Location, Contact Number': 'Pangalan, Lokasyon, Numero sa Kontak',
    'Change password': 'Usba ang Password',
    'Update your password': 'I-update ang imong password',
    'Change photo': 'Usba ang hulagway',
    'Estimated delivery': 'Gibanabana nga paghatud',
    'mins': 'minuto',
    'Pickup': 'Kuhaon',
    'Language': 'Pinulongan',
    'Dark mode': 'Dark Mode',
    'Back': 'Balik',
    'Cancel': 'Ikansela',
    'Save language': 'I-save ang Pinulongan',
    'Save': 'I-save',
    'All': 'Tanan',
    'Delivered': 'Nahatud',
    'Picked Up': 'Gikuha',
    'Cancelled': 'Gikansela',
    'Loading your orders...': 'Nag-load sa imong mga order...',
    'Try Again': 'Sulayi Pag-usab',
    'No Orders Found': 'Walay Nakitang Order',
    'Your completed and cancelled orders will appear here.': 'Ang imong nahuman ug gikanselang mga order makita dinhi.',
    'Total History Orders': 'Tibuok Kasaysayan sa Order',
    'View your completed and cancelled orders': 'Tan-awa ang imong nahuman ug gikanselang mga order',
    'Order ID': 'ID sa Order',
    'Order Date': 'Petsa sa Order',
    'Order Type': 'Matang sa Order',
    'Quantity': 'Kadaghan',
    'Gallons': 'Galon',
    'Total Amount': 'Tibuok Kantidad',
    'View Details': 'Tan-Awa ang Detalye',
    'Date unavailable': 'Dili makita ang petsa',
    'Delivery': 'Paghatud',
    'Pending': 'Nagpaabot',
    'Completed': 'Nahuman',
    'Send Feedback': 'Padala og Feedback',
    'Feedback Category': 'Kategorya sa Feedback',
    'Your Message': 'Imong Mensahe',
    'Submit Feedback': 'Isumite ang Feedback',
    'Confirm Category': 'Kumpirma ang Kategorya',
    'Delivery Service Issue': 'Problema sa Serbisyo sa Paghatud',
    'Late, missed or incomplete delivery': 'Nalangan, wala nakadawat, o dili kompleto nga paghatud',
    'Water Quality': 'Kalidad sa Tubig',
    'Taste, smell, clarity or container cleanliness': 'Tilam-is, baho, kalin-aw, o kalinaw sa sudlanan',
    'Order Appeal': 'Apela sa Order',
    'Request a review or refund for an order': 'Mangayo og repaso o refund alang sa usa ka order',
    'Other': 'Uban Pa',
    'Others': 'Uban Pa',
    'Anything else you would like to tell us': 'Bisan unsang uban pa nga gusto nimong isulti kanamo',
    'Choose what your feedback is about so we can send it to the right team.': 'Pili-a unsa ang bahin sa imong feedback aron mahatod kini sa hustong team.',
    'We value your experience! Let us know how we can improve our service or request an appeal for an order issue.': 'Mahinungdanon namo ang imong kasinatian! Ipaila kon giunsa namong mapaayo ang serbisyo o mangayo og apela sa problema sa order.',
    'Describe your feedback or order concern in detail here...': 'Ihulagway sa detalye ang imong feedback o problema sa order dinhi...',
    'Application Settings': 'Mga Setting sa Aplikasyon',
    'APPEARANCE': 'PANAGWAY',
    'NOTIFICATIONS': 'MGA ABISO',
    'Push Notifications': 'Push Notifications',
    'Email Digests': 'Email nga Summary',
    'Switch app appearance': 'Usba ang panagway sa app',
    'Order updates and promos': 'Mga update ug promo sa order',
    'Daily summary at 8:00 PM': 'Adlaw-adlaw nga summary sa 8:00 PM',
    'Complete your profile': 'Kompletoha ang imong profile',
    'Add your details so deliveries and checkout can be faster.': 'Idugang ang imong detalye aron mas paspas ang paghatud ug checkout.',
    'Complete your profile by adding your delivery and contact details for faster ordering.': 'Kompletoha ang imong profile pinaagi sa pagdugang sa detalye sa paghatud ug kontak aron mas paspas ang pag-order.',
    'Add Details': 'Idugang ang mga Detalye',
    'Please complete all required profile fields.': 'Palihug kompletoha ang tanan nga gikinahanglang field sa profile.',
    'Save details': 'I-save ang mga Detalye',
    'Saving...': 'Ginasave...',
    'Finish later': 'Humanon sa Ulahi',
    'Delivery address': 'Address sa Paghatud',
    'Delivery details autofilled from your profile': 'Awtomatikong gibutang ang detalye sa paghatud gikan sa imong profile',
    'AquaTrack Assistant': 'AquaTrack Assistant',
    'Water delivery support': 'Tabang sa paghatud sa tubig',
    'Type your message...': 'Isulat imong mensahe...',
    'Send': 'Ipadala',
    'Close chat': 'Sirad-i ang chat',
    'Open AquaTrack chat': 'Ablihi ang AquaTrack chat',
    'Assistant is typing': 'Nagsulat ang assistant',
  },
}

const originalText = new WeakMap()
const originalAttributes = new WeakMap()

function normalizeCode(code) {
  if (code === 'Bisaya' || code === 'Cebuano') return 'Cebuano'
  if (code === 'Filipino' || code === 'Tagalog') return 'Filipino'
  return 'English'
}

export function translateText(text, language) {
  const normalized = normalizeCode(language)
  if (normalized === 'English') return text
  return translations[normalized]?.[text] || text
}

function applyTranslation(language) {
  const normalized = normalizeCode(language)
  const root = document.getElementById('root') || document.body
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  const nodes = []

  while (walker.nextNode()) nodes.push(walker.currentNode)

  nodes.forEach((node) => {
    const currentText = node.textContent ?? ''
    let textState = originalText.get(node)

    if (!textState) {
      textState = {
        original: currentText,
        translated: currentText,
      }
      originalText.set(node, textState)
    } else if (currentText !== textState.translated) {
      textState.original = currentText
    }

    const original = textState.original
    const value = translateText(original, normalized)
    if (node.textContent !== value) node.textContent = value
    textState.translated = value
  })

  root.querySelectorAll('[placeholder], [aria-label], [title]').forEach((element) => {
    let attributeStates = originalAttributes.get(element)
    if (!attributeStates) {
      attributeStates = {}
      originalAttributes.set(element, attributeStates)
    }

    ;['placeholder', 'aria-label', 'title'].forEach((attribute) => {
      const currentValue = element.getAttribute(attribute)
      let state = attributeStates[attribute]

      if (!state) {
        state = {
          original: currentValue,
          translated: currentValue,
        }
        attributeStates[attribute] = state
      } else if (currentValue !== state.translated) {
        state.original = currentValue
      }

      const value =
        state.original === null
          ? null
          : translateText(state.original, normalized)

      if (currentValue !== value) {
        if (value === null) {
          element.removeAttribute(attribute)
        } else {
          element.setAttribute(attribute, value)
        }
      }
      state.translated = value
    })
  })
}

export function I18nProvider({ children }) {
  const [language, setLanguageState] = useState(() => {
    const saved = localStorage.getItem('aquatrack_language')
    return normalizeCode(saved || 'English')
  })

  const setLanguage = (nextLanguage) => {
    const normalized = normalizeCode(nextLanguage)
    setLanguageState(normalized)
    localStorage.setItem('aquatrack_language', normalized === 'Cebuano' ? 'Cebuano' : normalized)
  }

  useEffect(() => {
    applyTranslation(language)
    document.documentElement.lang =
      language === 'Cebuano' ? 'ceb-PH' : language === 'Filipino' ? 'fil-PH' : 'en-PH'

    const observer = new MutationObserver(() => applyTranslation(language))
    observer.observe(document.getElementById('root') || document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['placeholder', 'aria-label', 'title'],
    })
    return () => observer.disconnect()
  }, [language])

  const value = useMemo(() => ({ language, setLanguage }), [language])
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n() {
  return useContext(I18nContext) || { language: 'English', setLanguage: () => {} }
}
