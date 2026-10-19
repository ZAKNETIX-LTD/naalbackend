import nodemailer from 'nodemailer'
import {
  renderReservationEmailHtml,
  reservationEmailSubject,
  reservationEmailText,
} from './reservationEmailTemplate'
import { buildItineraryPdf, itineraryPdfFilename } from './itineraryPdf'

function smtpPass() {
  return String(process.env.SMTP_PASS || '')
    .trim()
    .replace(/^["']|["']$/g, '')
}

function mailConfigured() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && smtpPass())
}

function createTransport() {
  if (!mailConfigured()) return null
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT || '587', 10),
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: smtpPass(),
    },
    connectionTimeout: 15000,
    greetingTimeout: 15000,
    socketTimeout: 20000,
  })
}

function withTimeout(promise, ms, label) {
  var settled = false
  return new Promise(function (resolve, reject) {
    var timer = setTimeout(function () {
      if (settled) return
      settled = true
      reject(new Error(label + ' timed out after ' + ms + 'ms'))
    }, ms)
    promise.then(
      function (value) {
        if (settled) return
        settled = true
        clearTimeout(timer)
        resolve(value)
      },
      function (err) {
        if (settled) return
        settled = true
        clearTimeout(timer)
        reject(err)
      },
    )
  })
}

/**
 * Send desk booking confirmation + itinerary PDF when available.
 */
export async function sendReservationEmail(booking) {
  const to = booking && booking.email
  if (!to) throw new Error('Booking email is required')

  const transporter = createTransport()
  if (!transporter) {
    const err = new Error('Email is not configured. Set SMTP_HOST, SMTP_USER and SMTP_PASS.')
    err.code = 'SMTP_NOT_CONFIGURED'
    throw err
  }

  const fromName = process.env.BRAND_NAME || process.env.BRAND_SHORT || 'NAALL Travels & Tours'
  const fromAddr = process.env.SMTP_FROM || process.env.SMTP_USER
  const replyTo = process.env.SUPPORT_EMAIL || fromAddr
  const attachments = []
  let filename = null

  // Attach PDF unless explicitly disabled (ATTACH_ITINERARY_PDF=false)
  if (process.env.ATTACH_ITINERARY_PDF !== 'false') {
    try {
      const pdfBuffer = await withTimeout(buildItineraryPdf(booking), 10000, 'Itinerary PDF')
      filename = itineraryPdfFilename(booking)
      attachments.push({
        filename: filename,
        content: pdfBuffer,
        contentType: 'application/pdf',
        contentDisposition: 'attachment',
      })
    } catch (err) {
      console.warn('[email] itinerary PDF skipped:', err && err.message)
    }
  }

  const ref = (booking && booking.reference) || 'NAALL'
  const info = await withTimeout(
    transporter.sendMail({
      from: '"' + fromName + '" <' + fromAddr + '>',
      replyTo: replyTo,
      to: to,
      subject: reservationEmailSubject(booking),
      html: renderReservationEmailHtml(booking),
      text: reservationEmailText(booking),
      attachments: attachments,
      // Help inbox placement for transactional mail
      headers: {
        'X-Entity-Ref-ID': String(ref),
        'X-Auto-Response-Suppress': 'OOF, AutoReply',
        'List-Unsubscribe': '<mailto:' + replyTo + '?subject=Unsubscribe%20' + encodeURIComponent(ref) + '>',
        'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
      },
      priority: 'normal',
    }),
    25000,
    'SMTP send',
  )

  console.log(
    '[email] reservation sent to',
    to,
    info && info.messageId,
    filename ? 'pdf=' + filename : 'pdf=none',
  )
  return { ok: true, to: to, attachment: filename, messageId: info && info.messageId }
}

export function isEmailConfigured() {
  return mailConfigured()
}
