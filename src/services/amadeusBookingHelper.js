/**
 * Build Amadeus Flight Create Orders payloads from NAALL checkout passengers.
 * Adapted from the Tripz booking helper (pay-then-book).
 */

const sanitizeName = (value) =>
  String(value || '')
    .toUpperCase()
    .replace(/[^A-Z\s]/g, '')
    .trim()

export function parsePhone(phone) {
  const digits = String(phone || '').replace(/\D/g, '')
  if (digits.startsWith('234')) {
    return { countryCallingCode: '234', number: digits.slice(3) }
  }
  if (digits.startsWith('0')) {
    return { countryCallingCode: '234', number: digits.slice(1) }
  }
  return { countryCallingCode: '234', number: digits }
}

export function normalizeDateOfBirth(dob) {
  if (!dob) return null
  const str = String(dob).trim()
  const datePart = str.includes('T') ? str.split('T')[0] : str.split(' ')[0]
  if (!/^\d{4}-\d{2}-\d{2}$/.test(datePart)) return null
  const [y, m, d] = datePart.split('-').map(Number)
  const parsed = new Date(Date.UTC(y, m - 1, d))
  if (parsed.getUTCFullYear() !== y || parsed.getUTCMonth() !== m - 1 || parsed.getUTCDate() !== d) {
    return null
  }
  return datePart
}

export function buildAmadeusTravelers(passengers, pricedOffer, contactEmail, contactPhone) {
  const pricings = pricedOffer && pricedOffer.travelerPricings ? pricedOffer.travelerPricings : []
  const phone = parsePhone(contactPhone)

  return (passengers || []).map((passenger, index) => {
    const pricing = pricings[index] || pricings[0] || {}
    const travelerId = pricing.travelerId || String(index + 1)
    const genderValue = String(passenger.gender || 'male').toLowerCase()
    const gender = genderValue === 'female' || genderValue === 'f' ? 'FEMALE' : 'MALE'
    const dateOfBirth = normalizeDateOfBirth(passenger.dateOfBirth)
    if (!dateOfBirth) {
      throw new Error(`Passenger ${index + 1}: invalid date of birth`)
    }

    const traveler = {
      id: travelerId,
      dateOfBirth,
      name: {
        firstName: sanitizeName(passenger.firstName),
        lastName: sanitizeName(passenger.lastName),
      },
      gender,
    }

    if (index === 0) {
      traveler.contact = {
        emailAddress: contactEmail,
        phones: [
          {
            deviceType: 'MOBILE',
            countryCallingCode: phone.countryCallingCode,
            number: phone.number,
          },
        ],
      }
    }

    if (passenger.passportNumber) {
      const country = String(passenger.nationality || 'NG').slice(0, 2).toUpperCase()
      traveler.documents = [
        {
          documentType: 'PASSPORT',
          number: String(passenger.passportNumber).trim(),
          expiryDate: passenger.passportExpiry || '2030-12-31',
          issuanceCountry: country,
          nationality: country,
          holder: true,
        },
      ]
    }

    return traveler
  })
}

export function buildAmadeusOrderPayload(pricedOffer, passengers, contactEmail, contactPhone, opts) {
  const phone = parsePhone(contactPhone)
  const primary = passengers[0] || {}
  const options = opts || {}

  if (!phone.number || phone.number.length < 7) {
    throw new Error('A valid phone number is required for airline booking')
  }

  const ticketingAgreement = options.confirmTicketing
    ? { option: 'CONFIRM' }
    : {
        option: 'DELAY_TO_CANCEL',
        delay: options.ticketingDelay || '6D',
      }

  return {
    flightOffers: [pricedOffer],
    travelers: buildAmadeusTravelers(passengers, pricedOffer, contactEmail, contactPhone),
    remarks: {
      general: [
        {
          subType: 'GENERAL_MISCELLANEOUS',
          text: options.remarkText || 'ONLINE BOOKING VIA NAALL TRAVELS',
        },
      ],
    },
    ticketingAgreement,
    contacts: [
      {
        addresseeName: {
          firstName: sanitizeName(primary.firstName),
          lastName: sanitizeName(primary.lastName),
        },
        // Amadeus rejects &, punctuation, and long brand strings in companyName.
        companyName: String(process.env.COMPANY_NAME || 'NAALL TRAVELS')
          .replace(/[^A-Za-z0-9 ]/g, ' ')
          .replace(/\s+/g, ' ')
          .trim()
          .slice(0, 35) || 'NAALL TRAVELS',
        purpose: 'STANDARD',
        emailAddress: contactEmail,
        phones: [
          {
            deviceType: 'MOBILE',
            countryCallingCode: phone.countryCallingCode,
            number: phone.number,
          },
        ],
        address: {
          lines: [process.env.COMPANY_ADDRESS_LINE || 'Kano'],
          postalCode: process.env.COMPANY_POSTAL_CODE || '700001',
          cityName: process.env.COMPANY_CITY || 'Kano',
          countryCode: process.env.COMPANY_COUNTRY || 'NG',
        },
      },
    ],
  }
}

export function extractAmadeusErrors(data) {
  if (!data || !data.errors || !data.errors.length) return null
  return data.errors
    .map((e) => e.detail || e.title || e.code)
    .filter(Boolean)
    .join('; ')
}

export function extractTicketNumbersFromOrder(orderPayload) {
  const tickets = []
  const data = orderPayload && orderPayload.data ? orderPayload.data : orderPayload
  if (!data) return tickets

  const push = (n) => {
    const v = (n || '').toString().trim()
    if (v && tickets.indexOf(v) === -1) tickets.push(v)
  }

  const walk = (list) => {
    ;(list || []).forEach((t) => {
      push(t.documentNumber || t.number || t.ticketNumber)
    })
  }

  walk(data.tickets)
  ;(data.travelers || []).forEach((tr) => walk(tr.tickets))

  return tickets
}

export function parseAmadeusBookResponse(data) {
  if (data && data.errors && data.errors.length) {
    const detail = data.errors
      .map((e) => e.detail || e.title)
      .filter(Boolean)
      .join('; ')
    return {
      success: false,
      error: detail || 'Booking could not be completed. Please try again.',
      bookingData: data,
    }
  }

  const order = data && data.data
  if (!order) {
    return {
      success: false,
      error: 'Booking response was empty. Please contact support with your payment reference.',
      bookingData: data,
    }
  }

  const pnr =
    (order.associatedRecords && order.associatedRecords[0] && order.associatedRecords[0].reference) ||
    order.id
  const ticketNumbers = extractTicketNumbersFromOrder(data)

  return {
    success: true,
    pnr,
    orderId: order.id,
    bookingData: data,
    ticketNumbers,
    ticketed: ticketNumbers.length > 0,
  }
}
