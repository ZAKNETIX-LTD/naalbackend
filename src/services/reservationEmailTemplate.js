const BRAND = process.env.BRAND_NAME || 'NAALL Travels & Tours'
const BRAND_SHORT = process.env.BRAND_SHORT || 'NAALL'
const BRAND_TAGLINE = process.env.BRAND_TAGLINE || 'Professional Travel Solutions'
const BRAND_NAVY = '#003087'
const BRAND_DEEP = '#001a47'
const BRAND_GOLD = '#c9a227'
const BRAND_RED = '#d32f2f'
const BRAND_GREEN = '#16a34a'
const BRAND_RC = process.env.BRAND_RC || '8497262'
const FRONTEND_URL = (process.env.FRONTEND_URL || 'https://naaltravel.vercel.app').replace(/\/$/, '')
const BRAND_LOGO_URL = process.env.BRAND_LOGO_URL || 'https://naaltravel.vercel.app/brand/logo.png'
const SUPPORT_EMAIL = process.env.SUPPORT_EMAIL || 'privacy@naalltravels.com'
const SUPPORT_PHONE = process.env.SUPPORT_PHONE || ''

function esc(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function money(amount, currency) {
  const n = Number(amount || 0)
  try {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: currency || 'NGN',
      maximumFractionDigits: 0,
    }).format(n)
  } catch (e) {
    return (currency || 'NGN') + ' ' + Math.round(n).toLocaleString('en-NG')
  }
}

function formatDate(iso) {
  if (!iso) return '—'
  try {
    const d = String(iso).length <= 10 ? new Date(iso + 'T12:00:00') : new Date(iso)
    if (Number.isNaN(d.getTime())) return esc(iso)
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
  } catch (e) {
    return esc(iso)
  }
}

function formatTime(iso) {
  if (!iso || String(iso).length <= 10) return '—'
  try {
    const d = new Date(iso)
    if (Number.isNaN(d.getTime())) return '—'
    return d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false })
  } catch (e) {
    return '—'
  }
}

function parseList(value, fallback) {
  if (Array.isArray(value)) return value
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value || '[]')
      return Array.isArray(parsed) ? parsed : fallback
    } catch (e) {
      return fallback
    }
  }
  return fallback
}

function buildLegs(booking) {
  const itinerary = parseList(booking.itinerary, [])
  if (itinerary.length) return itinerary
  const legs = []
  if (booking.origin || booking.destination) {
    legs.push({
      direction: 'outbound',
      from: booking.origin || '',
      to: booking.destination || '',
      fromCity: '',
      toCity: '',
      departAt: booking.departDate || '',
      arriveAt: '',
      flightNumber: '',
      airlineCode: '',
      airlineName: booking.airline || '',
      cabin: booking.cabin || 'economy',
      baggage: '',
    })
  }
  if (booking.returnDate) {
    legs.push({
      direction: 'return',
      from: booking.destination || '',
      to: booking.origin || '',
      fromCity: '',
      toCity: '',
      departAt: booking.returnDate || '',
      arriveAt: '',
      flightNumber: '',
      airlineCode: '',
      airlineName: booking.airline || '',
      cabin: booking.cabin || 'economy',
      baggage: '',
    })
  }
  return legs
}

function routeLines(legs) {
  return legs
    .map(function (leg) {
      const from = esc(leg.from || '—')
      const to = esc(leg.to || '—')
      const fromCity = esc(leg.fromCity || from)
      const toCity = esc(leg.toCity || to)
      return (
        '<tr><td style="padding:0 0 8px 0;font-family:Arial,Helvetica,sans-serif;font-size:22px;font-weight:700;color:#111111;line-height:1.25">' +
        from +
        ' <span style="font-size:13px;font-weight:500;color:#888888">' +
        fromCity +
        '</span> <span style="color:' +
        BRAND_RED +
        ';font-weight:700">&rarr;</span> ' +
        to +
        ' <span style="font-size:13px;font-weight:500;color:#888888">' +
        toCity +
        '</span></td></tr>'
      )
    })
    .join('')
}

function flightCards(legs, reference) {
  return legs
    .map(function (leg, index) {
      const label = leg.direction === 'return' ? 'Return' : index === 0 ? 'Outbound' : 'Leg ' + (index + 1)
      const from = esc(leg.from || '—')
      const to = esc(leg.to || '—')
      const depTime = formatTime(leg.departAt)
      const arrTime = formatTime(leg.arriveAt)
      const depDate = formatDate(leg.departAt)
      const arrDate = formatDate(leg.arriveAt || leg.departAt)
      const code = esc(leg.airlineCode || (leg.flightNumber || 'NA').toString().slice(0, 2).toUpperCase())
      const flightNo = esc(leg.flightNumber || 'TBA')
      const cabin = esc((leg.cabin || 'economy').toString())
      return (
        '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 14px 0;border:1px solid #e5e7eb;border-radius:8px">' +
        '<tr><td style="padding:11px 14px;border-bottom:1px solid #f1f5f9;font-family:Arial,Helvetica,sans-serif">' +
        '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>' +
        '<td style="font-size:13px;font-weight:700;color:' +
        BRAND_RED +
        '">' +
        label +
        ' ' +
        from +
        ' &rarr; ' +
        to +
        ' | ' +
        depDate +
        '</td>' +
        '<td align="right" style="font-size:12px;color:#4b5563;white-space:nowrap">Airline Reference: <strong style="color:#111">' +
        esc(reference) +
        '</strong></td>' +
        '</tr></table></td></tr>' +
        '<tr><td style="padding:16px 14px;font-family:Arial,Helvetica,sans-serif">' +
        '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>' +
        '<td width="18%" valign="top" style="padding-right:8px">' +
        '<div style="font-size:20px;font-weight:800;color:' +
        BRAND_NAVY +
        ';line-height:1">' +
        code +
        '</div>' +
        '<div style="font-size:12px;color:#374151;margin-top:4px">' +
        code +
        ' ' +
        flightNo +
        '</div>' +
        '<div style="font-size:11px;color:#9ca3af;text-transform:capitalize;margin-top:2px">' +
        cabin +
        '</div></td>' +
        '<td width="36%" valign="top">' +
        '<div style="font-size:22px;font-weight:800;color:#111;line-height:1.1">' +
        from +
        ' ' +
        depTime +
        '</div>' +
        '<div style="font-size:12px;color:#9ca3af;margin-top:5px">' +
        depDate +
        '</div>' +
        '<div style="font-size:12px;color:#9ca3af">' +
        from +
        '</div></td>' +
        '<td width="10%" align="center" valign="middle" style="font-size:16px;color:' +
        BRAND_NAVY +
        '">&#9992;</td>' +
        '<td width="36%" valign="top" align="right">' +
        '<div style="font-size:22px;font-weight:800;color:#111;line-height:1.1">' +
        arrTime +
        ' ' +
        to +
        '</div>' +
        '<div style="font-size:12px;color:#9ca3af;margin-top:5px">' +
        arrDate +
        '</div>' +
        '<div style="font-size:12px;color:#9ca3af">' +
        to +
        '</div></td>' +
        '</tr></table></td></tr></table>'
      )
    })
    .join('')
}

function passengersBlock(passengers, legs, reference) {
  const list = passengers.length ? passengers : [{ firstName: 'Guest', lastName: '', type: 'adult' }]
  const header =
    '<tr style="background:#f8fafc">' +
    '<td style="padding:8px 10px;font-size:10px;font-weight:700;color:#6b7280;letter-spacing:0.4px;font-family:Arial,Helvetica,sans-serif">FLIGHT NUMBER</td>' +
    '<td style="padding:8px 10px;font-size:10px;font-weight:700;color:#6b7280;letter-spacing:0.4px;font-family:Arial,Helvetica,sans-serif">SECTOR</td>' +
    '<td style="padding:8px 10px;font-size:10px;font-weight:700;color:#6b7280;letter-spacing:0.4px;font-family:Arial,Helvetica,sans-serif">DATE</td>' +
    '<td style="padding:8px 10px;font-size:10px;font-weight:700;color:#6b7280;letter-spacing:0.4px;font-family:Arial,Helvetica,sans-serif">BAGGAGE</td>' +
    '<td style="padding:8px 10px;font-size:10px;font-weight:700;color:#6b7280;letter-spacing:0.4px;font-family:Arial,Helvetica,sans-serif">REFERENCE</td></tr>'

  const body = list
    .map(function (p, i) {
      const name = esc(((p.firstName || '') + ' ' + (p.lastName || '')).trim() || 'Traveller ' + (i + 1))
      const type = esc((p.type || 'adult').toString())
      const nameRow =
        '<tr><td colspan="5" style="padding:12px 10px 6px;font-size:14px;font-weight:700;color:#111;font-family:Arial,Helvetica,sans-serif;border-top:1px solid #eef2f7">' +
        name +
        ' <span style="font-weight:500;color:#6b7280;text-transform:capitalize">— ' +
        type +
        '</span></td></tr>'
      const sectorRows = (legs.length ? legs : [{ from: '—', to: '—', departAt: '', flightNumber: '', baggage: '', direction: 'outbound' }])
        .map(function (leg) {
          return (
            '<tr>' +
            '<td style="padding:6px 10px 10px;font-size:12px;color:#374151;font-family:Arial,Helvetica,sans-serif;vertical-align:top">' +
            esc(leg.flightNumber || 'TBA') +
            '</td>' +
            '<td style="padding:6px 10px 10px;font-size:12px;color:#374151;font-family:Arial,Helvetica,sans-serif;vertical-align:top">' +
            esc(leg.from || '—') +
            ' &rarr; ' +
            esc(leg.to || '—') +
            '<br><span style="color:#9ca3af;font-size:11px">' +
            (leg.direction === 'return' ? 'Return' : 'Outbound') +
            '</span></td>' +
            '<td style="padding:6px 10px 10px;font-size:12px;color:#374151;font-family:Arial,Helvetica,sans-serif;vertical-align:top">' +
            formatDate(leg.departAt) +
            '</td>' +
            '<td style="padding:6px 10px 10px;font-size:12px;color:#374151;font-family:Arial,Helvetica,sans-serif;vertical-align:top">' +
            esc(leg.baggage || 'As per airline') +
            '</td>' +
            '<td style="padding:6px 10px 10px;font-size:12px;color:#374151;font-family:Arial,Helvetica,sans-serif;vertical-align:top">' +
            esc(reference) +
            '</td></tr>'
          )
        })
        .join('')
      return nameRow + sectorRows
    })
    .join('')

  return (
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid #e5e7eb;border-radius:8px;overflow:hidden">' +
    '<tr><td style="background:#374151;padding:12px 14px;font-family:Arial,Helvetica,sans-serif;font-size:12px;font-weight:700;letter-spacing:0.8px;text-transform:uppercase;color:#ffffff">Passengers Details</td></tr>' +
    '<tr><td style="padding:0">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">' +
    header +
    body +
    '</table></td></tr></table>'
  )
}

export function reservationEmailSubject(booking) {
  const ref = booking.reference || booking.paymentRef || 'NAALL'
  // ASCII subject — fewer spam triggers than em-dashes / “confirmed!” style lines
  const route = booking.route
    ? ' - ' +
      String(booking.route)
        .replace(/→/g, 'to')
        .replace(/–|—/g, '-')
        .trim()
    : ''
  return BRAND_SHORT + ' reservation ' + ref + route
}

/**
 * Tripz-style desk booking confirmation (email-client safe tables).
 * PDF itinerary is attached separately — this is NOT airline ticket issuance.
 */
export function renderReservationEmailHtml(booking) {
  const refRaw = booking.reference || '—'
  const ref = esc(refRaw)
  const currency = booking.currency || 'NGN'
  const fareTotal = Number(booking.fareTotal || booking.amount || 0)
  const amountPaid = Number(booking.amountPaid || 0)
  const balanceDue = Number(
    booking.balanceDue != null ? booking.balanceDue : Math.max(0, fareTotal - amountPaid),
  )
  const hold = Boolean(booking.holdAndFly)
  const paymentRef = esc(booking.paymentRef || '—')
  const name = esc(booking.customerName || 'Guest')
  const manageUrl = FRONTEND_URL + '/confirmation/' + encodeURIComponent(refRaw)
  const passengers = parseList(booking.passengers, [])
  const legs = buildLegs(booking)
  const today = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
  const adultCount =
    passengers.filter(function (p) {
      return (p.type || 'adult') === 'adult'
    }).length || 1
  const airlinePnr = String(booking.pnr || '').trim()
  const ticketList = parseList(booking.ticketNumbers, [])
    .map(function (t) {
      return String(t || '').trim()
    })
    .filter(Boolean)
  const statusLine = airlinePnr
    ? ticketList.length
      ? '<strong style="color:#111">Airline reservation confirmed</strong> — PNR <strong>' +
        esc(airlinePnr) +
        '</strong>, ticket(s) ' +
        esc(ticketList.join(', ')) +
        '.'
      : '<strong style="color:#111">Airline reservation confirmed</strong> — PNR <strong>' +
        esc(airlinePnr) +
        '</strong>. Tickets may still be issued by the desk.'
    : '<strong style="color:#111">This is a desk booking confirmation — not an airline e-ticket or PNR.</strong> ' +
      (hold
        ? 'Hold &amp; Fly deposit received; clear the balance with the desk before departure.'
        : 'Payment was received; the airline could not confirm seats on this attempt. The desk will rebook or assist.')

  return (
    '<!DOCTYPE html>' +
    '<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<title>Booking confirmed</title></head>' +
    '<body style="margin:0;padding:0;background:#e8edf5;font-family:Arial,Helvetica,sans-serif;color:#111111">' +
    '<div style="display:none;max-height:0;overflow:hidden;opacity:0">Your ' +
    esc(BRAND_SHORT) +
    ' travel desk reservation ' +
    ref +
    '. View details in this email and the attached itinerary PDF.</div>' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#e8edf5;padding:24px 12px">' +
    '<tr><td align="center">' +
    '<table role="presentation" width="640" cellpadding="0" cellspacing="0" border="0" style="max-width:640px;width:100%;background:#ffffff;border-radius:6px;overflow:hidden">' +
    // Brand header
    '<tr><td style="padding:18px 22px;border-bottom:1px solid #eef2f7">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>' +
    '<td valign="middle">' +
    '<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>' +
    '<td valign="middle" style="padding-right:12px">' +
    '<img src="' +
    esc(BRAND_LOGO_URL) +
    '" width="52" height="52" alt="' +
    esc(BRAND_SHORT) +
    '" style="display:block;border:0;border-radius:26px;background:#ffffff">' +
    '</td>' +
    '<td valign="middle">' +
    '<div style="font-size:18px;font-weight:800;color:' +
    BRAND_NAVY +
    ';line-height:1.1">' +
    esc(BRAND_SHORT) +
    '</div>' +
    '<div style="font-size:11px;color:#8b93a7;margin-top:3px">' +
    esc(BRAND_TAGLINE) +
    '</div></td></tr></table></td>' +
    '<td valign="middle" align="right">' +
    (SUPPORT_PHONE
      ? '<div style="display:inline-block;background:' +
        BRAND_RED +
        ';color:#ffffff;font-size:13px;font-weight:700;padding:8px 12px;border-radius:3px;margin-bottom:6px">' +
        esc(SUPPORT_PHONE) +
        '</div><br>'
      : '') +
    '<a href="mailto:' +
    esc(SUPPORT_EMAIL) +
    '" style="color:' +
    BRAND_RED +
    ';font-size:12px;font-weight:600;text-decoration:none">' +
    esc(SUPPORT_EMAIL) +
    '</a></td></tr></table></td></tr>' +
    // Hero
    '<tr><td style="background:' +
    BRAND_NAVY +
    ';padding:32px 22px;text-align:center">' +
    '<div style="font-size:30px;font-weight:700;color:#ffffff;line-height:1.2;letter-spacing:-0.3px">It\'s Time To Travel!</div>' +
    '<div style="font-size:14px;color:#ffffff;margin-top:12px">Thank you for choosing ' +
    '<span style="background:' +
    BRAND_GOLD +
    ';color:' +
    BRAND_DEEP +
    ';padding:2px 7px;font-weight:700;border-radius:2px">' +
    esc(BRAND_SHORT) +
    '</span>.</div></td></tr>' +
    // Greeting
    '<tr><td style="padding:24px 22px 8px">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>' +
    '<td style="font-size:15px;color:#111">Dear : <strong>' +
    name +
    '</strong></td>' +
    '<td align="right" style="font-size:13px;color:#6b7280">' +
    esc(today) +
    '</td></tr></table>' +
    '<div style="margin-top:10px;font-size:15px;font-weight:700;color:#111">' +
    esc(BRAND_SHORT) +
    ' Ref : ' +
    ref +
    '</div>' +
    '<p style="margin:14px 0 0;font-size:14px;line-height:1.6;color:#374151">Congratulations! Your booking with <strong>' +
    esc(BRAND) +
    '</strong> is confirmed. Your itinerary PDF is attached to this email.<br>' +
    statusLine +
    (airlinePnr
      ? '<br><span style="font-size:13px;color:#047857;font-weight:700">Airline PNR : ' + esc(airlinePnr) + '</span>'
      : '') +
    '</p>' +
    '<p style="margin:12px 0 0;font-size:14px">' +
    '<a href="' +
    manageUrl +
    '" style="color:' +
    BRAND_NAVY +
    ';font-weight:700;text-decoration:none">&#128206; Your itinerary PDF is attached to this email.</a></p>' +
    '</td></tr>' +
    // Itinerary
    '<tr><td style="padding:18px 22px 6px">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>' +
    '<td style="font-size:20px;font-weight:800;color:#111">Travel Itinerary</td>' +
    '<td align="right"><span style="display:inline-block;background:' +
    BRAND_GREEN +
    ';color:#ffffff;font-size:12px;font-weight:700;padding:7px 14px;border-radius:999px">Booking Confirmed</span></td>' +
    '</tr></table>' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:14px">' +
    routeLines(legs) +
    '</table>' +
    '<div style="height:12px;line-height:12px;font-size:0">&nbsp;</div>' +
    flightCards(legs, refRaw) +
    '</td></tr>' +
    // Passengers
    '<tr><td style="padding:8px 22px 18px">' +
    passengersBlock(passengers, legs, refRaw) +
    '</td></tr>' +
    // Fare
    '<tr><td style="padding:0 22px 8px">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid #e5e7eb;border-radius:8px;overflow:hidden">' +
    '<tr><td style="background:#374151;padding:12px 14px;font-size:12px;font-weight:700;letter-spacing:0.8px;text-transform:uppercase;color:#ffffff;font-family:Arial,Helvetica,sans-serif">Fare Details</td></tr>' +
    '<tr><td style="padding:0">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">' +
    '<tr style="background:#f8fafc">' +
    '<td style="padding:8px 12px;font-size:10px;font-weight:700;color:#6b7280;font-family:Arial,Helvetica,sans-serif">&nbsp;</td>' +
    '<td align="right" style="padding:8px 12px;font-size:10px;font-weight:700;color:#6b7280;font-family:Arial,Helvetica,sans-serif">FARE</td>' +
    '<td align="right" style="padding:8px 12px;font-size:10px;font-weight:700;color:#6b7280;font-family:Arial,Helvetica,sans-serif">PAID</td>' +
    '<td align="right" style="padding:8px 12px;font-size:10px;font-weight:700;color:#6b7280;font-family:Arial,Helvetica,sans-serif">TOTAL</td></tr>' +
    '<tr>' +
    '<td style="padding:12px;font-size:13px;color:#111;font-family:Arial,Helvetica,sans-serif">Adult x ' +
    adultCount +
    '</td>' +
    '<td align="right" style="padding:12px;font-size:13px;color:#111;font-family:Arial,Helvetica,sans-serif">' +
    esc(money(fareTotal, currency)) +
    '</td>' +
    '<td align="right" style="padding:12px;font-size:13px;color:#111;font-family:Arial,Helvetica,sans-serif">' +
    esc(money(amountPaid, currency)) +
    '</td>' +
    '<td align="right" style="padding:12px;font-size:13px;font-weight:700;color:#111;font-family:Arial,Helvetica,sans-serif">' +
    esc(money(fareTotal, currency)) +
    '</td></tr>' +
    '<tr><td colspan="4" style="padding:16px 14px;background:#fdecec">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>' +
    '<td></td>' +
    '<td align="right" style="font-size:20px;font-weight:800;color:' +
    BRAND_RED +
    ';font-family:Arial,Helvetica,sans-serif">Grand Total&nbsp;&nbsp;' +
    esc(money(fareTotal, currency)) +
    '</td></tr></table></td></tr></table></td></tr></table>' +
    '<div style="font-size:12px;color:#9ca3af;margin-top:8px;font-family:Arial,Helvetica,sans-serif">Payment: Paystack Ref ' +
    paymentRef +
    (balanceDue > 0 ? ' · Balance due ' + esc(money(balanceDue, currency)) : '') +
    '</div></td></tr>' +
    // Notes
    '<tr><td style="padding:16px 22px 8px">' +
    '<ul style="margin:0;padding:0 0 0 18px;color:#4b5563;font-size:12px;line-height:1.7;font-family:Arial,Helvetica,sans-serif">' +
    '<li>Use your ' +
    esc(BRAND_SHORT) +
    ' reference when contacting support about this booking.</li>' +
    '<li>Check-in usually opens 3 hours before departure and closes 1 hour before.</li>' +
    '<li>Verify passenger names against ID / passport before travel.</li>' +
    '<li>' +
    esc(BRAND_SHORT) +
    ' is not responsible for airline schedule changes after tickets are issued.</li>' +
    '<li>Support: ' +
    (SUPPORT_PHONE ? esc(SUPPORT_PHONE) + ' · ' : '') +
    '<a href="mailto:' +
    esc(SUPPORT_EMAIL) +
    '" style="color:' +
    BRAND_NAVY +
    ';text-decoration:none">' +
    esc(SUPPORT_EMAIL) +
    '</a></li></ul></td></tr>' +
    // CTA
    '<tr><td align="center" style="padding:8px 22px 24px">' +
    '<a href="' +
    manageUrl +
    '" style="display:inline-block;background:' +
    BRAND_NAVY +
    ';color:#ffffff;text-decoration:none;font-weight:700;font-size:14px;padding:13px 26px;border-radius:8px;font-family:Arial,Helvetica,sans-serif">View booking</a>' +
    '</td></tr>' +
    // Footer
    '<tr><td style="background:' +
    BRAND_RED +
    ';padding:14px 18px;text-align:center;color:#ffffff;font-size:11px;font-family:Arial,Helvetica,sans-serif">' +
    'Copyright &copy; ' +
    new Date().getFullYear() +
    ' ' +
    esc(BRAND) +
    ' · RC ' +
    esc(BRAND_RC) +
    '<br><span style="opacity:0.9">Desk booking only · Airline tickets issued later by ' +
    esc(BRAND_SHORT) +
    '</span></td></tr>' +
    '</table></td></tr></table></body></html>'
  )
}

export function reservationEmailText(booking) {
  const ref = booking.reference || '—'
  const fareTotal = Number(booking.fareTotal || booking.amount || 0)
  const amountPaid = Number(booking.amountPaid || 0)
  const balanceDue = Number(
    booking.balanceDue != null ? booking.balanceDue : Math.max(0, fareTotal - amountPaid),
  )
  const currency = booking.currency || 'NGN'
  const address = process.env.BRAND_ADDRESS || 'Nigeria'
  const rc = process.env.BRAND_RC || BRAND_RC
  return [
    reservationEmailSubject(booking),
    '',
    'Dear ' + (booking.customerName || 'Guest') + ',',
    '',
    'Thank you for booking with ' + BRAND + '.',
    'This email confirms your travel desk reservation. An itinerary PDF is attached when available.',
    'This document is not an airline e-ticket. Tickets are issued by the desk after ticketing.',
    '',
    'Reference: ' + ref,
    'Route: ' + (booking.route || ''),
    'Depart: ' + (booking.departDate || ''),
    'Fare total: ' + money(fareTotal, currency),
    'Amount paid: ' + money(amountPaid, currency),
    'Balance due: ' + money(balanceDue, currency),
    'Payment reference: ' + (booking.paymentRef || '-'),
    '',
    'View reservation: ' + FRONTEND_URL + '/confirmation/' + encodeURIComponent(ref),
    'Privacy: ' + FRONTEND_URL + '/privacy',
    'Support: ' + SUPPORT_EMAIL + (SUPPORT_PHONE ? ' / ' + SUPPORT_PHONE : ''),
    '',
    BRAND + ' (RC ' + rc + ')',
    address,
    'You received this email because you completed a reservation with ' + BRAND_SHORT + '.',
  ].join('\n')
}
