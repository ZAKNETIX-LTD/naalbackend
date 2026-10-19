const PDFDocument = require('pdfkit')

const NAVY = '#003087'
const DEEP = '#001a47'
const GOLD = '#c9a227'
const RED = '#c62828'
const MUTED = '#6b7280'
const LINE = '#e5e7eb'
const INK = '#111827'
const SITE_URL = 'naaltravel.vercel.app'

function money(amount, currency) {
  const n = Math.round(Number(amount || 0))
  const code = currency || 'NGN'
  return code + ' ' + n.toLocaleString('en-NG')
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

function formatLongDate(iso) {
  if (!iso) return '—'
  try {
    const d = String(iso).length <= 10 ? new Date(iso + 'T12:00:00') : new Date(iso)
    if (Number.isNaN(d.getTime())) return String(iso)
    return d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  } catch (e) {
    return String(iso)
  }
}

function formatShortDate(iso) {
  if (!iso) return '—'
  try {
    const d = String(iso).length <= 10 ? new Date(iso + 'T12:00:00') : new Date(iso)
    if (Number.isNaN(d.getTime())) return String(iso)
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
  } catch (e) {
    return String(iso)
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

function formatDuration(minutes) {
  const m = Number(minutes || 0)
  if (!m) return '—'
  const h = Math.floor(m / 60)
  const mins = m % 60
  return h + 'h ' + String(mins).padStart(2, '0') + 'm'
}

function stopsLabel(stops) {
  if (stops == null || stops === '') return '—'
  const n = Number(stops)
  if (n === 0) return 'Non stop'
  return n + ' stop' + (n > 1 ? 's' : '')
}

function cabinLabel(cabin) {
  const key = String(cabin || 'economy').toLowerCase()
  if (key === 'premium') return 'Premium Economy'
  if (key === 'business') return 'Business'
  if (key === 'first') return 'First'
  return 'Economy'
}

function parseItinerary(booking) {
  const itinerary = parseList(booking.itinerary, [])
  if (itinerary.length) return itinerary
  const legs = []
  if (booking.origin || booking.destination) {
    legs.push({
      direction: 'outbound',
      from: booking.origin || '',
      to: booking.destination || '',
      departAt: booking.departDate || '',
      arriveAt: '',
      flightNumber: '',
      airlineCode: '',
      airlineName: booking.airline || '',
      cabin: booking.cabin || 'economy',
      baggage: '',
      durationMinutes: 0,
      stops: 0,
      aircraft: '',
    })
  }
  if (booking.returnDate) {
    legs.push({
      direction: 'return',
      from: booking.destination || '',
      to: booking.origin || '',
      departAt: booking.returnDate || '',
      arriveAt: '',
      flightNumber: '',
      airlineCode: '',
      airlineName: booking.airline || '',
      cabin: booking.cabin || 'economy',
      baggage: '',
      durationMinutes: 0,
      stops: 0,
      aircraft: '',
    })
  }
  return legs
}

function drawFooter(doc, page, total, brand, supportPhone) {
  // Temporarily clear bottom margin so footer text does not spawn a new page.
  const prevBottom = doc.page.margins.bottom
  doc.page.margins.bottom = 0
  const bottom = doc.page.height - 28
  doc.save()
  doc.strokeColor(LINE).lineWidth(0.7)
  doc.moveTo(48, bottom - 10).lineTo(doc.page.width - 48, bottom - 10).stroke()
  doc.fillColor(MUTED).font('Helvetica').fontSize(8)
  const leftText =
    '© ' + new Date().getFullYear() + ' ' + brand + (supportPhone ? ' · ' + supportPhone : '') + ' · ' + SITE_URL
  doc.text(leftText, 48, bottom, { width: 400, lineBreak: false })
  doc.text('Page ' + page + ' of ' + total, doc.page.width - 118, bottom, {
    width: 70,
    align: 'right',
    lineBreak: false,
  })
  doc.restore()
  doc.page.margins.bottom = prevBottom
}

function kv(doc, x, y, label, value, w) {
  doc.fillColor(MUTED).font('Helvetica').fontSize(9).text(label, x, y, { width: 110, lineBreak: false })
  doc.fillColor(INK).font('Helvetica-Bold').fontSize(9).text(String(value || '—'), x + 112, y, {
    width: w - 112,
    lineBreak: false,
  })
  return y + 15
}

/**
 * Hamsyl-style travel itinerary PDF (desk booking — not an airline e-ticket).
 */
export function buildItineraryPdf(booking) {
  const brand = process.env.BRAND_NAME || 'NAALL Travels & Tours'
  const shortName = process.env.BRAND_SHORT || 'NAALL'
  const supportEmail = process.env.SUPPORT_EMAIL || 'privacy@naalltravels.com'
  const supportPhone = process.env.SUPPORT_PHONE || ''
  const ref = booking.reference || 'NAALL'
  const currency = booking.currency || 'NGN'
  const fareTotal = Number(booking.fareTotal || booking.amount || 0)
  const amountPaid = Number(booking.amountPaid || 0)
  const balanceDue = Number(
    booking.balanceDue != null ? booking.balanceDue : Math.max(0, fareTotal - amountPaid),
  )
  const legs = parseItinerary(booking)
  const passengers = parseList(booking.passengers, [])
  const lead =
    passengers[0] ||
    {
      firstName: (booking.customerName || 'Guest').split(' ')[0],
      lastName: (booking.customerName || '').split(' ').slice(1).join(' '),
      type: 'adult',
    }
  const leadName = ((lead.firstName || '') + ' ' + (lead.lastName || '')).trim() || booking.customerName || 'Guest'
  const cabin = cabinLabel((legs[0] && legs[0].cabin) || booking.cabin || 'economy')
  const issueDate = new Date().toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  return new Promise(function (resolve, reject) {
    const doc = new PDFDocument({ size: 'A4', margins: { top: 48, bottom: 56, left: 48, right: 48 } })
    const chunks = []
    doc.on('data', function (c) {
      chunks.push(c)
    })
    doc.on('end', function () {
      resolve(Buffer.concat(chunks))
    })
    doc.on('error', reject)

    const left = 48
    const right = doc.page.width - 48
    const contentW = right - left
    let y = 48
    let page = 1
    const totalPages = 2

    function ensureSpace(need) {
      if (y + need < doc.page.height - 56) return
      drawFooter(doc, page, totalPages, brand, supportPhone)
      doc.addPage()
      page += 1
      y = 48
    }

    // Header
    doc.fillColor(DEEP).font('Helvetica-Bold').fontSize(22).text('TRAVEL ITINERARY', left, y, { lineBreak: false })
    doc.fillColor(MUTED).font('Helvetica').fontSize(9)
    doc.text(supportPhone || supportEmail, left, y, { width: contentW, align: 'right', lineBreak: false })
    doc.text(SITE_URL, left, y + 12, { width: contentW, align: 'right', lineBreak: false })
    y += 38

    doc.strokeColor(GOLD).lineWidth(2.5).moveTo(left, y).lineTo(right, y).stroke()
    y += 16

    doc.fillColor(NAVY).font('Helvetica-Bold').fontSize(20).text('Your trip ' + ref, left, y, { lineBreak: false })
    y += 26

    doc.fillColor(MUTED).font('Helvetica').fontSize(10)
    doc.text('Booking ref: ' + ref + '     Document Issue Date: ' + issueDate, left, y, {
      width: contentW,
      lineBreak: false,
    })
    y += 20

    // Traveler cards
    const cardH = 56
    const gap = 12
    const cardW = (contentW - gap) / 2
    doc.save()
    doc.roundedRect(left, y, cardW, cardH, 6).fillAndStroke('#f8fafc', LINE)
    doc.roundedRect(left + cardW + gap, y, cardW, cardH, 6).fillAndStroke('#f8fafc', LINE)
    doc.restore()
    doc.fillColor(MUTED).font('Helvetica').fontSize(8).text('Traveler', left + 12, y + 10, { lineBreak: false })
    doc.fillColor(INK).font('Helvetica-Bold').fontSize(12).text(leadName, left + 12, y + 26, {
      width: cardW - 24,
      lineBreak: false,
    })
    doc.fillColor(MUTED).font('Helvetica').fontSize(8).text('Seat type', left + cardW + gap + 12, y + 10, {
      lineBreak: false,
    })
    doc.fillColor(INK).font('Helvetica-Bold').fontSize(12).text(cabin, left + cardW + gap + 12, y + 26, {
      lineBreak: false,
    })
    doc.fillColor(MUTED).font('Helvetica').fontSize(8).text('Cabin class for this booking', left + cardW + gap + 12, y + 42, {
      lineBreak: false,
    })
    y += cardH + 14

    // Notice
    doc.save()
    doc.roundedRect(left, y, contentW, 32, 5).fill('#fff8e6')
    doc.restore()
    doc.fillColor('#7a5b00').font('Helvetica').fontSize(8).text(
      'Desk booking confirmation — not an airline e-ticket or airline PNR. Tickets are issued later by ' +
        shortName +
        ' after ticketing.',
      left + 10,
      y + 10,
      { width: contentW - 20, lineBreak: false },
    )
    y += 44

    legs.forEach(function (leg, index) {
      ensureSpace(155)
      const label = leg.direction === 'return' ? 'Return' : index === 0 ? 'Outbound' : 'Leg ' + (index + 1)
      const from = leg.from || '—'
      const to = leg.to || '—'
      const flightNo = leg.flightNumber || 'TBA'
      const bag = leg.baggage || 'As per airline'
      const duration =
        leg.durationMinutes != null && Number(leg.durationMinutes) > 0
          ? formatDuration(leg.durationMinutes)
          : stopsLabel(leg.stops)

      doc.save()
      doc.rect(left, y, contentW, 24).fill(NAVY)
      doc.restore()
      doc.fillColor('#ffffff').font('Helvetica-Bold').fontSize(10)
      doc.text(formatLongDate(leg.departAt) + '   ·   ' + label, left + 10, y + 7, {
        width: contentW - 20,
        lineBreak: false,
      })
      y += 32

      doc.fillColor(RED).font('Helvetica-Bold').fontSize(14).text(flightNo, left, y, { lineBreak: false })
      doc.fillColor(MUTED).font('Helvetica').fontSize(10).text('Check-in', left + 100, y + 3, { lineBreak: false })
      y += 20

      const half = contentW / 2
      doc.fillColor(MUTED).font('Helvetica').fontSize(9).text('Departure', left, y, { lineBreak: false })
      doc.fillColor(MUTED).font('Helvetica').fontSize(9).text('Arrival', left + half, y, { lineBreak: false })
      y += 13
      doc.fillColor(INK).font('Helvetica-Bold').fontSize(11)
      doc.text(formatShortDate(leg.departAt) + '  ' + formatTime(leg.departAt) + '  (' + from + ')', left, y, {
        width: half - 8,
        lineBreak: false,
      })
      doc.text(
        formatShortDate(leg.arriveAt || leg.departAt) + '  ' + formatTime(leg.arriveAt) + '  (' + to + ')',
        left + half,
        y,
        { width: half - 8, lineBreak: false },
      )
      y += 20

      const col2 = left + half
      let yL = y
      let yR = y
      yL = kv(doc, left, yL, 'Duration', duration, half - 8)
      yR = kv(doc, col2, yR, 'Booking status', 'Confirmed', half - 8)
      yL = kv(doc, left, yL, 'Seat type', cabinLabel(leg.cabin || cabin), half - 8)
      yR = kv(doc, col2, yR, 'Baggage allowance', bag, half - 8)
      yL = kv(doc, left, yL, 'Equipment', leg.aircraft || 'As per airline', half - 8)
      yR = kv(doc, col2, yR, 'Flight meal', 'As per airline / cabin', half - 8)
      y = Math.max(yL, yR) + 4

      if (leg.airlineName) {
        doc.fillColor(MUTED).font('Helvetica').fontSize(9).text('Operated by ' + leg.airlineName, left, y, {
          lineBreak: false,
        })
        y += 13
      }
      doc.fillColor(MUTED).font('Helvetica').fontSize(8).text(
        'Please arrive early for check-in. Unpaid balances or overdue desk ticketing may affect airline issuance.',
        left,
        y,
        { width: contentW, lineBreak: false },
      )
      y += 16
      doc.strokeColor(LINE).lineWidth(0.8).moveTo(left, y).lineTo(right, y).stroke()
      y += 14
    })

    ensureSpace(120)
    doc.fillColor(INK).font('Helvetica-Bold').fontSize(12).text('Traveler(s)', left, y, { lineBreak: false })
    y += 15
    if (!passengers.length) {
      doc.fillColor(INK).font('Helvetica').fontSize(10).text('1. ' + leadName + ' - Adult', left, y, { lineBreak: false })
      y += 13
    } else {
      passengers.forEach(function (p, i) {
        const name = ((p.firstName || '') + ' ' + (p.lastName || '')).trim() || 'Traveller ' + (i + 1)
        const type = String(p.type || 'adult')
        const pretty = type.charAt(0).toUpperCase() + type.slice(1)
        doc.fillColor(INK).font('Helvetica').fontSize(10).text(i + 1 + '. ' + name + ' - ' + pretty, left, y, {
          lineBreak: false,
        })
        y += 13
      })
    }

    y += 10
    ensureSpace(70)
    doc.save()
    doc.roundedRect(left, y, contentW, 50, 6).fill(DEEP)
    doc.restore()
    doc.fillColor(GOLD).font('Helvetica').fontSize(8).text('AMOUNT PAID', left + 14, y + 9, { lineBreak: false })
    doc.fillColor('#ffffff').font('Helvetica-Bold').fontSize(15).text(money(amountPaid, currency), left + 14, y + 23, {
      lineBreak: false,
    })
    doc.fillColor('#94a3b8').font('Helvetica').fontSize(8).text('FARE TOTAL', right - 160, y + 9, {
      width: 146,
      align: 'right',
      lineBreak: false,
    })
    doc.fillColor('#ffffff').font('Helvetica-Bold').fontSize(11).text(money(fareTotal, currency), right - 160, y + 22, {
      width: 146,
      align: 'right',
      lineBreak: false,
    })
    doc.fillColor(balanceDue > 0 ? GOLD : '#86efac').font('Helvetica').fontSize(8)
    doc.text(balanceDue > 0 ? 'Balance ' + money(balanceDue, currency) : 'Paid in full', right - 160, y + 36, {
      width: 146,
      align: 'right',
      lineBreak: false,
    })
    y += 58
    if (booking.paymentRef) {
      doc.fillColor(MUTED).font('Helvetica').fontSize(8).text('Payment: Paystack Ref ' + booking.paymentRef, left, y, {
        lineBreak: false,
      })
    }

    drawFooter(doc, page, totalPages, brand, supportPhone)

    // Page 2
    doc.addPage()
    page = 2
    y = 48

    doc.fillColor(DEEP).font('Helvetica-Bold').fontSize(18).text('General Information', left, y, { lineBreak: false })
    y += 26
    doc.fillColor(INK).font('Helvetica').fontSize(10).text(
      'Please check the airline check-in procedures and baggage policy for this itinerary. This document is a ' +
        shortName +
        ' desk booking confirmation. It is not an airline-issued e-ticket.',
      left,
      y,
      { width: contentW },
    )
    y += 42

    doc.fillColor(INK).font('Helvetica-Bold').fontSize(12).text('Airline Booking Reference(s)', left, y, {
      lineBreak: false,
    })
    y += 16
    doc.save()
    doc.roundedRect(left, y, contentW, 44, 6).fillAndStroke('#f8fafc', LINE)
    doc.restore()
    const airlineCode = (legs[0] && legs[0].airlineCode) || 'XX'
    doc.fillColor(MUTED).font('Helvetica').fontSize(9).text(airlineCode + ':', left + 12, y + 10, { lineBreak: false })
    doc.fillColor(INK).font('Helvetica-Bold').fontSize(11).text('Pending desk ticketing', left + 42, y + 9, {
      lineBreak: false,
    })
    doc.fillColor(MUTED).font('Helvetica').fontSize(9).text(
      shortName + ' reference: ' + ref + (booking.paymentRef ? '  ·  Payment: ' + booking.paymentRef : ''),
      left + 12,
      y + 26,
      { lineBreak: false },
    )
    y += 58

    doc.fillColor(INK).font('Helvetica-Bold').fontSize(12).text('Data Protection Notice', left, y, { lineBreak: false })
    y += 14
    doc.fillColor(MUTED).font('Helvetica').fontSize(8.5).text(
      'Your personal data will be processed in accordance with ' +
        brand +
        ' privacy policy and, where applicable, the airline privacy policy and any reservation system provider (GDS). Privacy: ' +
        supportEmail +
        ' · ' +
        SITE_URL +
        '/privacy',
      left,
      y,
      { width: contentW },
    )
    y += 52

    doc.fillColor(INK).font('Helvetica-Bold').fontSize(12).text('Important', left, y, { lineBreak: false })
    y += 14
    ;[
      'Use your ' + shortName + ' reference (' + ref + ') when contacting support.',
      'Check-in usually opens 3 hours before departure and closes about 1 hour before.',
      'Passenger names must match the ID / passport used at the airport.',
      shortName + ' is not responsible for airline schedule changes after tickets are issued.',
      'Support: ' + [supportPhone, supportEmail].filter(Boolean).join(' · '),
    ].forEach(function (line) {
      doc.fillColor(MUTED).font('Helvetica').fontSize(9).text('•  ' + line, left, y, { width: contentW })
      y += 15
    })

    drawFooter(doc, page, totalPages, brand, supportPhone)
    doc.end()
  })
}

export function itineraryPdfFilename(booking) {
  const ref = String(booking.reference || 'NAALL').replace(/[^A-Za-z0-9_-]/g, '')
  return 'Itinerary-' + ref + '.pdf'
}
