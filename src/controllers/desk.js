import Sequelize from 'sequelize'
import db from '../models'
import { actorEmail } from '../middleware/auth'
import { isEmailConfigured, sendReservationEmail } from '../services/emailService'
import {
  initializePaystackTransaction,
  paystackConfigured,
  paystackMode,
  paystackPublicKey,
  refundPaystackTransaction,
  verifyPaystackTransaction,
} from '../services/paystackService'
import {
  buildAmadeusOrderPayload,
  extractAmadeusErrors,
  extractTicketNumbersFromOrder,
  parseAmadeusBookResponse,
} from '../services/amadeusBookingHelper'
import {
  displayName,
  like,
  listParams,
  mapBooking,
  mapPackage,
  nid,
  parseJson,
} from '../utils/helpers'

const amadeus = require('../services/amadeus/amadeus.cjs.js')

const Op = Sequelize.Op

async function writeLog(type, severity, message, actor) {
  await db.Log.create({ id: nid('lg'), type, severity, message, actor })
}

function ymd(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function addDays(date, days) {
  const next = new Date(date)
  next.setDate(next.getDate() + days)
  return next
}

async function addRemark(bookingId, kind, message, actor) {
  await db.Remark.create({
    id: nid('rm'),
    bookingId,
    kind,
    message,
    actor: actor || 'desk',
  })
}

function queueReason(booking) {
  const today = ymd(new Date())
  const soon = ymd(addDays(new Date(), 3))
  const tickets = booking.ticketNumbers || []
  if (booking.status === 'failed') return 'failed'
  if (booking.refundStatus === 'requested') return 'refund'
  if (booking.status !== 'cancelled' && booking.paymentStatus === 'unpaid') return 'unpaid'
  if (['confirmed', 'pending'].includes(booking.status) && tickets.length === 0) return 'unticketed'
  if (booking.holdAndFly && Number(booking.balanceDue) > 0 && booking.departDate && booking.departDate <= soon) {
    return 'balance'
  }
  if (
    booking.status !== 'cancelled' &&
    tickets.length === 0 &&
    booking.departDate &&
    booking.departDate >= today &&
    booking.departDate <= soon
  ) {
    return 'departing'
  }
  return null
}

async function getSetting(key, fallback) {
  const item = await db.Setting.findByPk(key)
  if (!item) return fallback
  return parseJson(item.value, fallback)
}

async function putSetting(key, value) {
  const payload = JSON.stringify(value)
  const existing = await db.Setting.findByPk(key)
  if (existing) await existing.update({ value: payload })
  else await db.Setting.create({ key, value: payload })
  return value
}

export async function overview(req, res) {
  try {
    const bookings = await db.Booking.findAll()
    const users = await db.User.count()
    const leads = await db.Lead.findAll({ order: [['createdAt', 'DESC']], limit: 8 })
    const confirmed = bookings.filter((item) => item.status === 'confirmed' || item.status === 'ticketed')
    const failed = bookings.filter((item) => item.status === 'failed')
    const revenue = confirmed
      .filter((item) => item.paymentStatus === 'paid')
      .reduce((sum, item) => sum + Number(item.amount || 0), 0)
    const unpaid = await db.Lead.count({
      where: { stage: { [Op.in]: ['started', 'payment', 'unpaid'] } },
    })
    const mapped = bookings.map(mapBooking)
    const queue = { unpaid: 0, unticketed: 0, refund: 0, departing: 0, failed: 0, balance: 0 }
    mapped.forEach((item) => {
      const reason = queueReason(item)
      if (reason && queue[reason] != null) queue[reason] += 1
    })
    const queueTotal = Object.keys(queue).reduce((sum, key) => sum + queue[key], 0)

    const days = []
    for (let i = 6; i >= 0; i -= 1) {
      const date = new Date()
      date.setHours(0, 0, 0, 0)
      date.setDate(date.getDate() - i)
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
      const count = bookings.filter((item) => {
        const created = new Date(item.createdAt)
        const createdKey = `${created.getFullYear()}-${String(created.getMonth() + 1).padStart(2, '0')}-${String(created.getDate()).padStart(2, '0')}`
        return createdKey === key
      }).length
      days.push({
        label: date.toLocaleDateString('en-NG', { weekday: 'short' }),
        key,
        count,
      })
    }

    const routeMap = {}
    bookings.forEach((item) => {
      if (!item.route) return
      routeMap[item.route] = (routeMap[item.route] || 0) + 1
    })
    const routes = Object.entries(routeMap)
      .map(([route, count]) => ({ route, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6)

    res.json({
      totals: {
        bookings: bookings.length,
        confirmed: confirmed.length,
        failed: failed.length,
        revenue,
        users,
        unpaid,
        queue: queueTotal,
      },
      queue,
      activity: days,
      routes,
      unpaidLeads: leads.filter((item) => ['started', 'payment', 'unpaid'].includes(item.stage)).slice(0, 6),
    })
  } catch (err) {
    res.status(500).json({ msg: err.message })
  }
}

export async function listBookings(req, res) {
  try {
    const { page, pageSize, q, sort, dir, offset } = listParams(req)
    const where = {}
    if (req.query.status) where.status = req.query.status
    if (req.query.paymentStatus) where.paymentStatus = req.query.paymentStatus
    if (req.query.airline) where.airline = { [Op.like]: `%${req.query.airline}%` }
    if (req.query.refundStatus) where.refundStatus = req.query.refundStatus
    if (req.query.holdAndFly === 'true') where.holdAndFly = true
    if (req.query.from) where.createdAt = { ...(where.createdAt || {}), [Op.gte]: new Date(req.query.from) }
    if (req.query.to) {
      const end = new Date(req.query.to)
      end.setHours(23, 59, 59, 999)
      where.createdAt = { ...(where.createdAt || {}), [Op.lte]: end }
    }
    const search = like(q, ['reference', 'pnr', 'customerName', 'email', 'route', 'airline', 'ticketNumbers'])
    const result = await db.Booking.findAndCountAll({
      where: search ? { ...where, ...search } : where,
      order: [[sort, dir]],
      limit: pageSize,
      offset,
    })
    res.json({ rows: result.rows.map(mapBooking), total: result.count, page, pageSize })
  } catch (err) {
    res.status(500).json({ msg: err.message })
  }
}

export async function getBooking(req, res) {
  const booking = await db.Booking.findByPk(req.params.id)
  if (!booking) return res.status(404).json({ msg: 'Booking not found' })
  const remarks = await db.Remark.findAll({
    where: { bookingId: booking.id },
    order: [['createdAt', 'DESC']],
  })
  res.json({ booking: mapBooking(booking), remarks })
}

export async function lookupBooking(req, res) {
  try {
    const reference = String(req.query.reference || '').trim()
    const firstName = String(req.query.firstName || '').trim().toLowerCase()
    if (!reference) return res.status(400).json({ msg: 'Reference required' })
    const booking = await db.Booking.findOne({
      where: {
        [Op.or]: [{ reference }, { pnr: reference }],
      },
    })
    if (!booking) return res.status(404).json({ msg: 'No booking matched that reference.' })
    const mapped = mapBooking(booking)
    if (firstName) {
      const inName = String(mapped.customerName || '').toLowerCase().includes(firstName)
      const inPax = (mapped.passengers || []).some((person) =>
        String(person.firstName || '').toLowerCase().includes(firstName),
      )
      if (!inName && !inPax) return res.status(404).json({ msg: 'No booking matched that name.' })
    }
    res.json({ booking: mapped })
  } catch (err) {
    res.status(500).json({ msg: err.message })
  }
}

export async function createBooking(req, res) {
  try {
    const body = req.body || {}
    const fareTotal = Number(body.fareTotal || body.amount || 0)
    const amountPaid = Number(body.amountPaid || 0)
    const holdAndFly = Boolean(body.holdAndFly)
    // Public create = desk booking only. Never accept airline PNR / order / ticket numbers from the site.
    const booking = await db.Booking.create({
      id: nid('bk'),
      reference: body.reference,
      pnr: '',
      kind: 'flight',
      status: 'confirmed',
      paymentStatus: body.paymentStatus === 'paid' ? 'paid' : 'unpaid',
      customerName: body.customerName,
      email: body.email,
      phone: body.phone || '',
      route: body.route,
      origin: body.origin || '',
      destination: body.destination || '',
      departDate: body.departDate || '',
      returnDate: body.returnDate || '',
      cabin: body.cabin || '',
      amount: Number(body.amount || fareTotal),
      currency: body.currency || 'NGN',
      paymentRef: body.paymentRef || '',
      airline: body.airline || '',
      orderId: '',
      ticketNumbers: JSON.stringify([]),
      passengers: JSON.stringify(body.passengers || []),
      itinerary: JSON.stringify(body.itinerary || []),
      notes: body.notes || 'Desk booking only — airline tickets are not issued at checkout.',
      lastSyncedAt: new Date(),
      holdAndFly,
      fareTotal,
      amountPaid,
      balanceDue: Math.max(0, fareTotal - amountPaid),
      refundStatus: 'none',
    })
    await writeLog('booking', 'info', `Desk booking ${booking.reference} created (no ticket issued).`, body.email || 'site')
    await addRemark(
      booking.id,
      'system',
      holdAndFly
        ? 'Hold & Fly desk booking created. Not an airline ticket.'
        : 'Desk booking created from the website. Not an airline ticket.',
      body.email || 'site',
    )
    if (body.email) {
      await db.Lead.create({
        id: nid('ld'),
        stage: 'unpaid',
        name: body.customerName,
        email: body.email,
        phone: body.phone || '',
        detail: body.route || booking.reference,
        amount: Number(body.amount || 0),
      })
    }

    const mapped = mapBooking(booking)
    res.json({
      booking: mapped,
      emailSent: Boolean(body.email && isEmailConfigured()),
      emailQueued: Boolean(body.email && isEmailConfigured()),
    })

    if (body.email && isEmailConfigured()) {
      sendReservationEmail(mapped)
        .then(function () {
          return writeLog('booking', 'info', 'Reservation email sent for ' + booking.reference + '.', body.email)
        })
        .catch(function (err) {
          console.error('[email] createBooking failed:', err && err.message)
          return writeLog(
            'booking',
            'warn',
            'Reservation email failed for ' + booking.reference + ': ' + (err && err.message),
            body.email,
          )
        })
    }
  } catch (err) {
    res.status(500).json({ msg: err.message })
  }
}

export async function issueBooking(req, res) {
  const booking = await db.Booking.findByPk(req.params.id)
  if (!booking) return res.status(404).json({ msg: 'Booking not found' })
  const automatic = Boolean(req.body.automatic)
  let tickets = (req.body.tickets || []).map((item) => String(item).trim()).filter(Boolean)
  const actor = actorEmail(req)

  if (automatic && tickets.length === 0) {
    if (!amadeus.isAmadeusBookingEnabled(process.env)) {
      await writeLog('booking', 'warn', `Automatic issuance blocked on ${booking.reference}.`, actor)
      return res.status(400).json({
        msg: 'Automatic issuance requires AMADEUS_BOOKING_ENABLED=true. Enter ticket numbers manually.',
      })
    }
    if (!booking.orderId) {
      return res.status(400).json({
        msg: 'No Amadeus order id on this booking. Create a PNR first or enter ticket numbers manually.',
      })
    }
    const config = amadeus.readAmadeusEnv(process.env)
    if (!config) {
      return res.status(503).json({ msg: 'Amadeus credentials are not configured.' })
    }
    try {
      const issueRes = await amadeus.issueFlightOrder(config, booking.orderId)
      if (!issueRes.ok) {
        const detail = extractAmadeusErrors(issueRes.json) || `Issuance HTTP ${issueRes.status}`
        await writeLog('booking', 'warn', `Issuance failed on ${booking.reference}: ${detail}`, actor)
        return res.status(502).json({ msg: detail })
      }
      tickets = extractTicketNumbersFromOrder(issueRes.json)
      if (tickets.length === 0) {
        await addRemark(booking.id, 'ticket', 'Amadeus issuance succeeded but no ticket numbers returned.', actor)
        await booking.update({ status: 'ticketed', lastSyncedAt: new Date() })
        return res.json({
          booking: mapBooking(await booking.reload()),
          msg: 'Issuance reported success but no ticket numbers were returned — check Amadeus.',
        })
      }
    } catch (err) {
      await writeLog('booking', 'warn', `Issuance error on ${booking.reference}: ${err.message}`, actor)
      return res.status(502).json({ msg: err.message || 'Amadeus issuance failed' })
    }
  }

  if (tickets.length === 0) return res.status(400).json({ msg: 'Enter at least one ticket number.' })
  await booking.update({
    ticketNumbers: JSON.stringify(tickets),
    status: 'ticketed',
    lastSyncedAt: new Date(),
  })
  await addRemark(booking.id, 'ticket', `Ticketed: ${tickets.join(', ')}`, actor)
  await writeLog(
    'booking',
    'info',
    `Ticketed ${booking.reference}: ${tickets.join(', ')}${req.body.emailPassenger ? ' · emailed' : ''}.`,
    actor,
  )
  res.json({ booking: mapBooking(await booking.reload()) })
}

export async function cancelBooking(req, res) {
  const booking = await db.Booking.findByPk(req.params.id)
  if (!booking) return res.status(404).json({ msg: 'Booking not found' })
  await booking.update({ status: 'cancelled', lastSyncedAt: new Date() })
  const actor = actorEmail(req)
  await addRemark(booking.id, 'system', req.body.gds ? 'Cancelled on GDS and NAALL records.' : 'Cancelled on NAALL records only.', actor)
  await writeLog(
    'booking',
    'warn',
    `Cancelled ${booking.reference}${req.body.gds ? ' (GDS + NAALL)' : ' (records only)'}.`,
    actorEmail(req),
  )
  res.json({ booking: mapBooking(await booking.reload()) })
}

export async function syncBooking(req, res) {
  const booking = await db.Booking.findByPk(req.params.id)
  if (!booking) return res.status(404).json({ msg: 'Booking not found' })
  await booking.update({ lastSyncedAt: new Date() })
  await writeLog('booking', 'info', `Synced ${booking.reference}.`, actorEmail(req))
  res.json({ booking: mapBooking(await booking.reload()) })
}

export async function resendBooking(req, res) {
  const booking = await db.Booking.findByPk(req.params.id)
  if (!booking) return res.status(404).json({ msg: 'Booking not found' })
  try {
    const mapped = mapBooking(booking)
    await sendReservationEmail(mapped)
    await writeLog('booking', 'info', `Resent reservation email for ${booking.reference} to ${booking.email}.`, actorEmail(req))
    res.json({ ok: true, msg: `Reservation email sent to ${booking.email}.` })
  } catch (err) {
    await writeLog('booking', 'warn', `Email failed for ${booking.reference}: ${err.message}`, actorEmail(req))
    res.status(500).json({ msg: err.message || 'Could not send email' })
  }
}

/** Public: Paystack public key + whether SMTP is ready (for UI). */
export async function paymentConfig(req, res) {
  res.json({
    paystackEnabled: paystackConfigured() && Boolean(paystackPublicKey()),
    publicKey: paystackPublicKey() || null,
    mode: paystackMode(),
    currency: 'NGN',
    emailEnabled: isEmailConfigured(),
  })
}

/** Public: start hosted Paystack checkout (mobile / redirect). */
export async function initializePayment(req, res) {
  try {
    const body = req.body || {}
    const result = await initializePaystackTransaction({
      email: body.email,
      amount: Number(body.amount || 0),
      currency: body.currency || 'NGN',
      reference: body.reference,
      callbackUrl: body.callbackUrl,
      metadata: body.metadata,
    })
    res.json(result)
  } catch (err) {
    res.status(400).json({ msg: err.message || 'Could not initialize payment' })
  }
}

/**
 * Pay then book.
 * When AMADEUS_BOOKING_ENABLED=true: airline PNR is required. On sell failure we refund
 * Paystack and do not create a confirmed booking / confirmation email.
 * When booking is disabled: desk reservation only (legacy).
 */
export async function completePaidBooking(req, res) {
  try {
    const body = req.body || {}
    const paymentReference = String(body.paymentReference || body.paymentRef || '').trim()
    const fareTotal = Number(body.fareTotal || body.amount || 0)
    const holdAndFly = Boolean(body.holdAndFly)
    const chargeAmount = Number(body.chargeAmount != null ? body.chargeAmount : body.amount || fareTotal)
    const currency = String(body.currency || 'NGN').toUpperCase()

    if (!paymentReference) return res.status(400).json({ msg: 'Payment reference is required' })
    if (!body.email || !body.customerName) return res.status(400).json({ msg: 'Customer name and email are required' })
    if (!(chargeAmount > 0)) return res.status(400).json({ msg: 'Charge amount must be greater than zero' })

    const existing = await db.Booking.findOne({ where: { paymentRef: paymentReference } })
    if (existing) {
      if (existing.status === 'failed' || existing.status === 'cancelled') {
        return res.status(422).json({
          msg:
            existing.notes ||
            'This payment did not result in a confirmed airline booking. Search again or contact the desk.',
          refunded: existing.refundStatus === 'refunded',
          duplicate: true,
        })
      }
      let emailSent = false
      let emailError = null
      if (existing.email && isEmailConfigured()) {
        try {
          await sendReservationEmail(mapBooking(existing))
          emailSent = true
          await writeLog('booking', 'info', `Reservation email resent for ${existing.reference}.`, existing.email)
        } catch (err) {
          emailError = err.message
          await writeLog(
            'booking',
            'warn',
            `Reservation email resend failed for ${existing.reference}: ${err.message}`,
            existing.email,
          )
        }
      }
      return res.json({
        booking: mapBooking(existing),
        emailSent,
        emailError,
        duplicate: true,
        msg: 'This payment was already linked to a reservation.',
      })
    }

    const verified = await verifyPaystackTransaction(paymentReference, chargeAmount, currency)
    const amountPaid = Number(verified.amount)
    const balanceDue = Math.max(0, fareTotal - amountPaid)
    const reference = String(body.reference || '').trim() || `NL${Date.now().toString(36).toUpperCase()}`

    let pnr = ''
    let orderId = ''
    let ticketNumbers = []
    let airlineBooked = false
    let airlineBookError = null
    let status = 'confirmed'
    let notes =
      body.notes ||
      (holdAndFly
        ? 'Hold & Fly deposit paid via Paystack.'
        : 'Paid via Paystack.')

    const bookingEnabled = amadeus.isAmadeusBookingEnabled(process.env)
    const pricedOffer =
      body.pricedOffer && typeof body.pricedOffer === 'object' ? body.pricedOffer : null

    if (bookingEnabled && pricedOffer) {
      const config = amadeus.readAmadeusEnv(process.env)
      if (!config) {
        airlineBookError = 'Amadeus credentials missing.'
      } else {
        try {
          const autoIssue =
            !holdAndFly && balanceDue === 0 && amadeus.isAmadeusAutoIssueEnabled(process.env)
          // Hold PNR first (DELAY_TO_CANCEL) — matches Amadeus PDT proof with OPC TL.
          // Ticket issuance is a separate call after the order exists.
          let offerToBook =
            typeof amadeus.sanitizeOfferForBooking === 'function'
              ? amadeus.sanitizeOfferForBooking(pricedOffer)
              : pricedOffer
          try {
            const priceRes = await amadeus.priceFlightOffers(config, [offerToBook])
            const fresh =
              priceRes &&
              priceRes.data &&
              priceRes.data.flightOffers &&
              priceRes.data.flightOffers[0]
            if (fresh) {
              offerToBook =
                typeof amadeus.sanitizeOfferForBooking === 'function'
                  ? amadeus.sanitizeOfferForBooking(fresh)
                  : fresh
            }
          } catch (priceErr) {
            console.warn('[Amadeus] re-price before book:', priceErr && priceErr.message)
          }

          const orderData = buildAmadeusOrderPayload(
            offerToBook,
            body.passengers || [],
            body.email,
            body.phone || '',
            { confirmTicketing: false },
          )
          const amadeusRes = await amadeus.createFlightOrder(config, orderData)
          const parsed = parseAmadeusBookResponse(amadeusRes.json)
          if (amadeusRes.ok && parsed.success) {
            airlineBooked = true
            pnr = parsed.pnr || ''
            orderId = parsed.orderId || ''
            ticketNumbers = parsed.ticketNumbers || []
            notes = holdAndFly
              ? `Hold & Fly deposit paid. Airline PNR ${pnr} held.`
              : `Paid via Paystack. Airline PNR ${pnr}.`

            if (autoIssue && orderId) {
              try {
                const issueRes = await amadeus.issueFlightOrder(config, orderId)
                if (issueRes.ok) {
                  const issued = extractTicketNumbersFromOrder(issueRes.json)
                  if (issued.length) {
                    ticketNumbers = issued
                    status = 'ticketed'
                    notes = `Paid via Paystack. Airline PNR ${pnr}. Tickets issued.`
                  }
                } else {
                  const issueErr =
                    extractAmadeusErrors(issueRes.json) || `Issuance HTTP ${issueRes.status}`
                  console.warn('[Amadeus] auto-issue deferred:', issueErr)
                  await writeLog(
                    'booking',
                    'warn',
                    `PNR ${pnr} created; auto-issue deferred: ${issueErr}`,
                    body.email,
                  )
                }
              } catch (issueErr) {
                console.warn('[Amadeus] auto-issue error:', issueErr && issueErr.message)
              }
            }
          } else {
            airlineBookError =
              parsed.error ||
              extractAmadeusErrors(amadeusRes.json) ||
              `Airline booking failed (HTTP ${amadeusRes.status})`
          }
        } catch (bookErr) {
          airlineBookError = (bookErr && bookErr.message) || 'Airline booking failed'
        }
      }
    } else if (bookingEnabled && !pricedOffer) {
      airlineBookError = 'No priced airline offer available to confirm seats.'
    }

    // Airline booking required: no PNR → refund and do not create a confirmed booking.
    if (bookingEnabled && !airlineBooked) {
      const reason =
        airlineBookError ||
        'The airline could not confirm seats for this fare.'
      let refunded = false
      let refundError = null
      try {
        await refundPaystackTransaction(verified.reference, amountPaid, currency)
        refunded = true
        await writeLog(
          'booking',
          'warn',
          `Paystack ${verified.reference} refunded — airline book failed: ${reason}`,
          body.email,
        )
      } catch (refundErr) {
        refundError = (refundErr && refundErr.message) || 'Refund failed'
        console.error('[paystack] refund after failed book:', refundError)
        // Keep a failed ledger row only when money may still be held.
        const failed = await db.Booking.create({
          id: nid('bk'),
          reference,
          pnr: '',
          kind: 'flight',
          status: 'failed',
          paymentStatus: 'paid',
          customerName: body.customerName,
          email: body.email,
          phone: body.phone || '',
          route: body.route,
          origin: body.origin || '',
          destination: body.destination || '',
          departDate: body.departDate || '',
          returnDate: body.returnDate || '',
          cabin: body.cabin || '',
          amount: amountPaid,
          currency,
          paymentRef: verified.reference,
          airline: body.airline || '',
          orderId: '',
          ticketNumbers: JSON.stringify([]),
          passengers: JSON.stringify(body.passengers || []),
          itinerary: JSON.stringify(body.itinerary || []),
          notes: `FAILED airline book (${reason}). Paystack refund failed: ${refundError}. Desk must refund manually.`,
          lastSyncedAt: new Date(),
          holdAndFly,
          fareTotal,
          amountPaid,
          balanceDue: 0,
          refundStatus: 'requested',
          paidAt: new Date(),
        })
        await db.Payment.create({
          id: nid('py'),
          reference: verified.reference,
          status: 'success',
          amount: amountPaid,
          email: body.email,
          bookingId: failed.id,
        }).catch(() => undefined)
        await addRemark(
          failed.id,
          'system',
          `Airline book failed: ${reason}. Auto-refund failed: ${refundError}`,
          body.email,
        )
        await writeLog(
          'booking',
          'error',
          `Failed book ${failed.reference}; refund pending for ${verified.reference}.`,
          body.email,
        )
        return res.status(422).json({
          msg: `Seats could not be confirmed (${reason}). Payment was received but the automatic refund failed — contact the desk with Paystack reference ${verified.reference}.`,
          refunded: false,
          airlineBookError: reason,
          booking: mapBooking(failed),
        })
      }

      await writeLog(
        'booking',
        'warn',
        `No booking created for ${verified.reference}: ${reason}${refunded ? ' · refunded' : ''}`,
        body.email,
      )

      return res.status(422).json({
        msg: `Seats could not be confirmed with the airline (${reason}). Your payment has been refunded — please search again for another flight.`,
        refunded: true,
        airlineBookError: reason,
        paymentReference: verified.reference,
      })
    }

    if (!airlineBooked) {
      notes =
        notes +
        (airlineBookError
          ? ` Desk reservation — airline book pending (${airlineBookError}).`
          : ' Desk booking only — not an airline ticket.')
    }

    const booking = await db.Booking.create({
      id: nid('bk'),
      reference,
      pnr,
      kind: 'flight',
      status,
      paymentStatus: balanceDue === 0 ? 'paid' : 'unpaid',
      customerName: body.customerName,
      email: body.email,
      phone: body.phone || '',
      route: body.route,
      origin: body.origin || '',
      destination: body.destination || '',
      departDate: body.departDate || '',
      returnDate: body.returnDate || '',
      cabin: body.cabin || '',
      amount: holdAndFly ? amountPaid : fareTotal,
      currency,
      paymentRef: verified.reference,
      airline: body.airline || '',
      orderId,
      ticketNumbers: JSON.stringify(ticketNumbers),
      passengers: JSON.stringify(body.passengers || []),
      itinerary: JSON.stringify(body.itinerary || []),
      notes,
      lastSyncedAt: new Date(),
      holdAndFly,
      fareTotal,
      amountPaid,
      balanceDue,
      refundStatus: 'none',
      paidAt: new Date(),
    })

    await db.Payment.create({
      id: nid('py'),
      reference: verified.reference,
      status: 'success',
      amount: amountPaid,
      email: body.email,
      bookingId: booking.id,
    })

    await writeLog(
      'booking',
      'info',
      airlineBooked
        ? `Paid booking ${booking.reference} · PNR ${pnr} via Paystack ${verified.reference}.`
        : `Paid desk reservation ${booking.reference} via Paystack ${verified.reference}.`,
      body.email,
    )
    await addRemark(
      booking.id,
      'payment',
      airlineBooked
        ? `Paystack ${verified.reference}: ${amountPaid} ${currency}. Airline PNR ${pnr}.`
        : `Paystack ${verified.reference}: ${amountPaid} ${currency}. Desk only${
            airlineBookError ? ` — ${airlineBookError}` : ''
          }.`,
      body.email,
    )

    if (body.email) {
      await db.Lead.create({
        id: nid('ld'),
        stage: balanceDue === 0 ? 'paid' : 'deposit',
        name: body.customerName,
        email: body.email,
        phone: body.phone || '',
        detail: body.route || booking.reference,
        amount: fareTotal,
      }).catch(() => undefined)
    }

    const msg = airlineBooked
      ? status === 'ticketed'
        ? 'Payment confirmed. Airline tickets issued.'
        : `Payment confirmed. Airline PNR ${pnr} created.`
      : 'Desk reservation confirmed.'

    res.json({
      booking: mapBooking(booking),
      emailSent: isEmailConfigured(),
      emailQueued: isEmailConfigured(),
      airlineBooked,
      airlineBookError,
      msg,
    })

    if (isEmailConfigured()) {
      sendReservationEmail(mapBooking(booking))
        .then(function () {
          return writeLog('booking', 'info', 'Reservation email sent for ' + booking.reference + '.', body.email)
        })
        .catch(function (err) {
          console.error('[email] completePaidBooking failed:', err && err.message)
          return writeLog(
            'booking',
            'warn',
            'Reservation email failed for ' + booking.reference + ': ' + (err && err.message),
            body.email,
          )
        })
    }
  } catch (err) {
    res.status(400).json({ msg: err.message || 'Could not complete paid booking' })
  }
}

export async function updateBooking(req, res) {
  const booking = await db.Booking.findByPk(req.params.id)
  if (!booking) return res.status(404).json({ msg: 'Booking not found' })
  const body = req.body || {}
  const patch = {}
  if (body.pnr != null) patch.pnr = String(body.pnr).trim()
  if (body.notes != null) patch.notes = String(body.notes)
  if (body.orderId != null) patch.orderId = String(body.orderId).trim()
  if (body.airline != null) patch.airline = String(body.airline).trim()
  await booking.update(patch)
  const actor = actorEmail(req)
  if (patch.pnr) await addRemark(booking.id, 'remark', `PNR set to ${patch.pnr}.`, actor)
  await writeLog('booking', 'info', `Updated locator/notes on ${booking.reference}.`, actor)
  res.json({ booking: mapBooking(await booking.reload()) })
}

export async function payBooking(req, res) {
  const booking = await db.Booking.findByPk(req.params.id)
  if (!booking) return res.status(404).json({ msg: 'Booking not found' })
  const amount = Number(req.body.amount || 0)
  if (amount <= 0) return res.status(400).json({ msg: 'Enter a payment amount.' })
  const method = String(req.body.method || 'bank')
  const reference = String(req.body.reference || '').trim()
  const fareTotal = Number(booking.fareTotal || booking.amount || 0)
  const amountPaid = Number(booking.amountPaid || 0) + amount
  const balanceDue = Math.max(0, fareTotal - amountPaid)
  await booking.update({
    amountPaid,
    balanceDue,
    paymentStatus: balanceDue === 0 ? 'paid' : 'unpaid',
    paymentRef: reference || booking.paymentRef,
    paidAt: balanceDue === 0 ? new Date() : booking.paidAt,
    lastSyncedAt: new Date(),
  })
  await db.Payment.create({
    id: nid('py'),
    reference: reference || booking.reference,
    status: 'success',
    amount,
    email: booking.email,
    bookingId: booking.id,
  })
  const actor = actorEmail(req)
  await addRemark(booking.id, 'payment', `Received ${amount} via ${method}${reference ? ` (${reference})` : ''}.`, actor)
  await writeLog('payment', 'info', `Payment on ${booking.reference}: ${amount} ${method}.`, actor)
  res.json({ booking: mapBooking(await booking.reload()) })
}

export async function refundBooking(req, res) {
  const booking = await db.Booking.findByPk(req.params.id)
  if (!booking) return res.status(404).json({ msg: 'Booking not found' })
  const action = String(req.body.action || 'request')
  const map = { request: 'requested', refund: 'refunded', void: 'voided' }
  const refundStatus = map[action]
  if (!refundStatus) return res.status(400).json({ msg: 'Use request, refund, or void.' })
  await booking.update({
    refundStatus,
    status: action === 'request' ? booking.status : 'cancelled',
    lastSyncedAt: new Date(),
  })
  const actor = actorEmail(req)
  await addRemark(booking.id, 'refund', `Refund ${refundStatus}. ${req.body.note || ''}`.trim(), actor)
  await writeLog('booking', 'warn', `${booking.reference} refund ${refundStatus}.`, actor)
  res.json({ booking: mapBooking(await booking.reload()) })
}

export async function addBookingRemark(req, res) {
  const booking = await db.Booking.findByPk(req.params.id)
  if (!booking) return res.status(404).json({ msg: 'Booking not found' })
  const message = String(req.body.message || '').trim()
  if (!message) return res.status(400).json({ msg: 'Enter a remark.' })
  const actor = actorEmail(req)
  await addRemark(booking.id, 'remark', message, actor)
  const remarks = await db.Remark.findAll({
    where: { bookingId: booking.id },
    order: [['createdAt', 'DESC']],
  })
  res.json({ remarks })
}

export async function workQueue(req, res) {
  try {
    const reason = String(req.query.reason || '')
    const rows = (await db.Booking.findAll({ order: [['createdAt', 'DESC']] })).map(mapBooking)
    const queued = rows
      .map((item) => {
        const itemReason = queueReason(item)
        if (!itemReason) return null
        return Object.assign({}, item, { reason: itemReason })
      })
      .filter(Boolean)
    const counts = { unpaid: 0, unticketed: 0, refund: 0, departing: 0, failed: 0, balance: 0 }
    queued.forEach((item) => {
      if (counts[item.reason] != null) counts[item.reason] += 1
    })
    const filtered = reason ? queued.filter((item) => item.reason === reason) : queued
    res.json({ rows: filtered, total: filtered.length, counts })
  } catch (err) {
    res.status(500).json({ msg: err.message })
  }
}

export async function departures(req, res) {
  try {
    const start = req.query.from || ymd(new Date())
    const end = req.query.to || ymd(addDays(new Date(), 7))
    const { page, pageSize, q, offset } = listParams(req, 'departDate')
    const where = {
      departDate: { [Op.gte]: start, [Op.lte]: end },
      status: { [Op.ne]: 'cancelled' },
    }
    const search = like(q, ['reference', 'pnr', 'customerName', 'email', 'route', 'airline'])
    const result = await db.Booking.findAndCountAll({
      where: search ? { ...where, ...search } : where,
      order: [['departDate', 'ASC']],
      limit: pageSize,
      offset,
    })
    res.json({
      rows: result.rows.map(mapBooking),
      total: result.count,
      page,
      pageSize,
      from: start,
      to: end,
    })
  } catch (err) {
    res.status(500).json({ msg: err.message })
  }
}

export async function listRefunds(req, res) {
  try {
    const { page, pageSize, q, sort, dir, offset } = listParams(req)
    const where = {
      refundStatus: req.query.status ? req.query.status : { [Op.ne]: 'none' },
    }
    const search = like(q, ['reference', 'pnr', 'customerName', 'email', 'route'])
    const result = await db.Booking.findAndCountAll({
      where: search ? { ...where, ...search } : where,
      order: [[sort, dir]],
      limit: pageSize,
      offset,
    })
    res.json({ rows: result.rows.map(mapBooking), total: result.count, page, pageSize })
  } catch (err) {
    res.status(500).json({ msg: err.message })
  }
}

export async function salesReport(req, res) {
  try {
    const start = req.query.from ? new Date(req.query.from) : addDays(new Date(), -30)
    start.setHours(0, 0, 0, 0)
    const end = req.query.to ? new Date(req.query.to) : new Date()
    end.setHours(23, 59, 59, 999)
    const bookings = (await db.Booking.findAll({
      where: { createdAt: { [Op.gte]: start, [Op.lte]: end } },
    })).map(mapBooking)
    const paid = bookings.filter((item) => item.paymentStatus === 'paid')
    const ticketed = bookings.filter((item) => item.status === 'ticketed')
    const cancelled = bookings.filter((item) => item.status === 'cancelled')
    const revenue = paid.reduce((sum, item) => sum + Number(item.amountPaid || item.amount || 0), 0)
    const unpaidAmount = bookings
      .filter((item) => item.status !== 'cancelled')
      .reduce((sum, item) => sum + Number(item.balanceDue || 0), 0)

    const byDayMap = {}
    const byRoute = {}
    const byAirline = {}
    const byStatus = {}
    bookings.forEach((item) => {
      const day = ymd(new Date(item.createdAt))
      byDayMap[day] = (byDayMap[day] || 0) + 1
      if (item.route) byRoute[item.route] = (byRoute[item.route] || 0) + 1
      const airline = item.airline || 'Unknown'
      byAirline[airline] = (byAirline[airline] || 0) + 1
      byStatus[item.status] = (byStatus[item.status] || 0) + 1
    })

    res.json({
      from: ymd(start),
      to: ymd(end),
      totals: {
        bookings: bookings.length,
        ticketed: ticketed.length,
        cancelled: cancelled.length,
        paid: paid.length,
        revenue,
        unpaidAmount,
        averageFare: bookings.length ? Math.round(revenue / Math.max(paid.length, 1)) : 0,
      },
      byDay: Object.keys(byDayMap)
        .sort()
        .map((key) => ({ label: key, count: byDayMap[key] })),
      routes: Object.entries(byRoute)
        .map(([route, count]) => ({ route, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 8),
      airlines: Object.entries(byAirline)
        .map(([key, count]) => ({ key, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 8),
      statuses: Object.entries(byStatus).map(([key, count]) => ({ key, count })),
    })
  } catch (err) {
    res.status(500).json({ msg: err.message })
  }
}

export async function listUsers(req, res) {
  try {
    const { page, pageSize, q, sort, dir, offset } = listParams(req, 'createdAt')
    const where = {}
    if (req.query.role) where.role = req.query.role
    if (req.query.joined) where.createdAt = { [Op.gte]: new Date(req.query.joined) }
    const search = like(q, ['firstname', 'lastname', 'email', 'username'])
    const result = await db.User.findAndCountAll({
      where: search ? { ...where, ...search } : where,
      order: [[sort === 'name' ? 'firstname' : sort, dir]],
      limit: pageSize,
      offset,
      attributes: { exclude: ['password'] },
    })
    const emails = result.rows.map((item) => item.email)
    const bookings = emails.length
      ? await db.Booking.findAll({ where: { email: { [Op.in]: emails } }, attributes: ['email'] })
      : []
    const counts = bookings.reduce((acc, item) => {
      acc[item.email] = (acc[item.email] || 0) + 1
      return acc
    }, {})
    res.json({
      rows: result.rows.map((item) => ({
        id: String(item.id),
        name: displayName(item),
        email: item.email,
        role: item.role,
        phone: item.phone || '',
        joinedAt: item.createdAt,
        bookingCount: counts[item.email] || 0,
      })),
      total: result.count,
      page,
      pageSize,
    })
  } catch (err) {
    res.status(500).json({ msg: err.message })
  }
}

export async function getUser(req, res) {
  const user = await db.User.findByPk(req.params.id, { attributes: { exclude: ['password'] } })
  if (!user) return res.status(404).json({ msg: 'User not found' })
  const bookings = await db.Booking.findAll({
    where: { email: user.email },
    order: [['createdAt', 'DESC']],
  })
  res.json({
    user: {
      id: String(user.id),
      name: displayName(user),
      email: user.email,
      role: user.role,
      phone: user.phone || '',
      joinedAt: user.createdAt,
    },
    bookings: bookings.map(mapBooking),
  })
}

export async function listVisitors(req, res) {
  try {
    const { page, pageSize, q, sort, dir, offset } = listParams(req, 'at')
    const where = {}
    if (req.query.channel) where.channel = req.query.channel
    if (req.query.sector) where.sector = req.query.sector
    if (req.query.identity === 'guest') where.identity = 'guest'
    if (req.query.identity === 'contact') where.identity = { [Op.ne]: 'guest' }
    if (req.query.period === 'day') where.at = { [Op.gte]: new Date(Date.now() - 86400000) }
    if (req.query.period === 'week') where.at = { [Op.gte]: new Date(Date.now() - 7 * 86400000) }
    if (req.query.period === 'month') where.at = { [Op.gte]: new Date(Date.now() - 30 * 86400000) }
    const search = like(q, ['page', 'name', 'email', 'country'])
    const result = await db.Visitor.findAndCountAll({
      where: search ? { ...where, ...search } : where,
      order: [[sort === 'createdAt' ? 'at' : sort, dir]],
      limit: pageSize,
      offset,
    })
    const all = await db.Visitor.findAll({ where: search ? { ...where, ...search } : where, attributes: ['channel', 'sector', 'identity', 'email', 'id'] })
    const sectors = {}
    const channels = { web: 0, ios: 0, android: 0 }
    all.forEach((item) => {
      sectors[item.sector] = (sectors[item.sector] || 0) + 1
      channels[item.channel] = (channels[item.channel] || 0) + 1
    })
    res.json({
      rows: result.rows,
      total: result.count,
      page,
      pageSize,
      summary: {
        visits: all.length,
        web: channels.web || 0,
        mobile: (channels.ios || 0) + (channels.android || 0),
        withInfo: all.filter((item) => item.identity !== 'guest').length,
        unique: new Set(all.map((item) => item.email || item.id)).size,
        sectors: Object.entries(sectors).map(([key, count]) => ({ key, count })),
        channels: Object.entries(channels).map(([key, count]) => ({ key, count })),
      },
    })
  } catch (err) {
    res.status(500).json({ msg: err.message })
  }
}

export async function createVisitor(req, res) {
  const body = req.body || {}
  const visitor = await db.Visitor.create({
    id: nid('v'),
    at: new Date(),
    channel: body.channel || 'web',
    sector: body.sector || 'site',
    page: body.page || '/',
    identity: body.identity || 'guest',
    name: body.name || '',
    email: body.email || '',
    country: body.country || '',
  })
  res.json({ visitor })
}

export async function listLeads(req, res) {
  const { page, pageSize, q, sort, dir, offset } = listParams(req)
  const where = {}
  if (req.query.stage) where.stage = req.query.stage
  const search = like(q, ['name', 'email', 'phone', 'detail'])
  const result = await db.Lead.findAndCountAll({
    where: search ? { ...where, ...search } : where,
    order: [[sort, dir]],
    limit: pageSize,
    offset,
  })
  res.json({ rows: result.rows, total: result.count, page, pageSize })
}

export async function updateLead(req, res) {
  const lead = await db.Lead.findByPk(req.params.id)
  if (!lead) return res.status(404).json({ msg: 'Lead not found' })
  await lead.update({ stage: req.body.stage || lead.stage })
  await writeLog('admin', 'info', `Lead ${lead.email} marked ${req.body.stage}.`, actorEmail(req))
  res.json({ lead: await lead.reload() })
}

export async function createLead(req, res) {
  const body = req.body || {}
  const lead = await db.Lead.create({
    id: nid('ld'),
    stage: body.stage || 'started',
    name: body.name || 'Guest',
    email: body.email || '',
    phone: body.phone || '',
    detail: body.detail || '',
    amount: Number(body.amount || 0),
  })
  res.json({ lead })
}

export async function listPayments(req, res) {
  const { page, pageSize, q, sort, dir, offset } = listParams(req)
  const where = {}
  if (req.query.status) where.status = req.query.status
  if (req.query.from) where.createdAt = { ...(where.createdAt || {}), [Op.gte]: new Date(req.query.from) }
  if (req.query.to) {
    const end = new Date(req.query.to)
    end.setHours(23, 59, 59, 999)
    where.createdAt = { ...(where.createdAt || {}), [Op.lte]: end }
  }
  const search = like(q, ['reference', 'email'])
  const result = await db.Payment.findAndCountAll({
    where: search ? { ...where, ...search } : where,
    order: [[sort, dir]],
    limit: pageSize,
    offset,
  })
  const all = await db.Payment.findAll({ where: search ? { ...where, ...search } : where })
  const successful = all.filter((item) => item.status === 'success')
  res.json({
    rows: result.rows,
    total: result.count,
    page,
    pageSize,
    summary: {
      volume: successful.reduce((sum, item) => sum + Number(item.amount || 0), 0),
      success: successful.length,
      abandoned: all.filter((item) => item.status === 'abandoned').length,
      failed: all.filter((item) => item.status === 'failed').length,
    },
  })
}

export async function listLogs(req, res) {
  const { page, pageSize, q, sort, dir, offset } = listParams(req)
  const where = {}
  if (req.query.type) where.type = req.query.type
  if (req.query.severity) where.severity = req.query.severity
  const search = like(q, ['message', 'actor'])
  const result = await db.Log.findAndCountAll({
    where: search ? { ...where, ...search } : where,
    order: [[sort, dir]],
    limit: pageSize,
    offset,
  })
  res.json({
    rows: result.rows.map((item) => {
      const json = item.toJSON()
      return { ...json, at: json.createdAt }
    }),
    total: result.count,
    page,
    pageSize,
  })
}

export async function publicPackages(req, res) {
  const rows = await db.Package.findAll({ where: { active: true }, order: [['createdAt', 'DESC']] })
  res.json({ packages: rows.map(mapPackage) })
}

export async function listPackages(req, res) {
  const { page, pageSize, q, sort, dir, offset } = listParams(req)
  const where = {}
  if (req.query.active === 'true') where.active = true
  if (req.query.active === 'false') where.active = false
  if (req.query.tier) where.tier = req.query.tier
  const search = like(q, ['title', 'location', 'description'])
  const result = await db.Package.findAndCountAll({
    where: search ? { ...where, ...search } : where,
    order: [[sort, dir]],
    limit: pageSize,
    offset,
  })
  res.json({ rows: result.rows.map(mapPackage), total: result.count, page, pageSize })
}

export async function savePackage(req, res) {
  const body = req.body || {}
  const nights = Number(body.nights || 10)
  const payload = {
    title: body.title,
    location: body.location,
    tier: body.tier || 'economy',
    price: Number(body.price || 0),
    duration: body.duration || `${nights} nights`,
    nights,
    flightsIncluded: body.flightsIncluded !== false,
    includes: JSON.stringify(body.includes || []),
    hotelInfo: body.hotelInfo || '',
    description: body.description || '',
    image: body.image || '',
    active: body.active !== false,
    recommended: Boolean(body.recommended),
    origins: JSON.stringify(body.origins || ['LOS', 'ABV', 'KAN', 'PHC']),
    makkahNights: Number(body.makkahNights || 0),
    madinahNights: Number(body.madinahNights || 0),
    stars: body.tier === 'premium' ? 5 : body.tier === 'luxury' ? 4 : 3,
  }
  let pack
  if (body.id) {
    pack = await db.Package.findByPk(body.id)
    if (!pack) return res.status(404).json({ msg: 'Package not found' })
    await pack.update(payload)
  } else {
    pack = await db.Package.create({ id: nid('pkg'), ...payload })
  }
  res.json({ package: mapPackage(pack) })
}

export async function deletePackage(req, res) {
  const pack = await db.Package.findByPk(req.params.id)
  if (!pack) return res.status(404).json({ msg: 'Package not found' })
  await pack.destroy()
  res.json({ ok: true })
}

export async function listEnquiries(req, res) {
  const { page, pageSize, q, sort, dir, offset } = listParams(req)
  const where = {}
  if (req.query.status) where.status = req.query.status
  const search = like(q, ['name', 'email', 'phone', 'packageName', 'message'])
  const result = await db.Enquiry.findAndCountAll({
    where: search ? { ...where, ...search } : where,
    order: [[sort, dir]],
    limit: pageSize,
    offset,
  })
  res.json({ rows: result.rows, total: result.count, page, pageSize })
}

export async function createEnquiry(req, res) {
  const body = req.body || {}
  const enquiry = await db.Enquiry.create({
    id: nid('eq'),
    name: body.name,
    email: body.email,
    phone: body.phone || '',
    travellers: Number(body.travellers || 1),
    packageId: body.packageId || '',
    packageName: body.packageName || '',
    message: body.message || '',
    visaUploaded: Boolean(body.visaUploaded),
    status: 'pending',
  })
  await writeLog('admin', 'info', `Umrah enquiry from ${body.email}.`, body.email)
  res.json({ enquiry })
}

export async function updateEnquiry(req, res) {
  const enquiry = await db.Enquiry.findByPk(req.params.id)
  if (!enquiry) return res.status(404).json({ msg: 'Enquiry not found' })
  await enquiry.update({ status: req.body.status || enquiry.status })
  await writeLog('admin', 'info', `Enquiry ${enquiry.id} marked ${enquiry.status}.`, actorEmail(req))
  res.json({ enquiry: await enquiry.reload() })
}

export async function publicPromo(req, res) {
  const popup = await getSetting('popup', {
    enabled: false,
    title: '',
    message: '',
    code: '',
    buttonText: 'Continue',
    buttonLink: '/',
    dismissHours: 24,
    maxPerDay: 2,
    delaySeconds: 4,
  })
  const banners = await db.Banner.findAll({ where: { visible: true }, order: [['order', 'ASC']] })
  res.json({ popup, banners })
}

export async function getPopup(req, res) {
  const popup = await getSetting('popup', {
    enabled: false,
    title: '',
    message: '',
    code: '',
    buttonText: 'Continue',
    buttonLink: '/',
    dismissHours: 24,
    maxPerDay: 2,
    delaySeconds: 4,
  })
  res.json({ popup })
}

export async function savePopup(req, res) {
  const popup = await putSetting('popup', req.body)
  res.json({ popup })
}

export async function listBanners(req, res) {
  const banners = await db.Banner.findAll({ order: [['order', 'ASC']] })
  res.json({ banners })
}

export async function saveBanner(req, res) {
  const body = req.body || {}
  const payload = {
    title: body.title,
    image: body.image,
    link: body.link || '/',
    visible: body.visible !== false,
    order: Number(body.order || 1),
  }
  let banner
  if (body.id) {
    banner = await db.Banner.findByPk(body.id)
    if (!banner) return res.status(404).json({ msg: 'Banner not found' })
    await banner.update(payload)
  } else {
    banner = await db.Banner.create({ id: nid('bn'), ...payload })
  }
  res.json({ banner })
}

export async function deleteBanner(req, res) {
  const banner = await db.Banner.findByPk(req.params.id)
  if (!banner) return res.status(404).json({ msg: 'Banner not found' })
  await banner.destroy()
  res.json({ ok: true })
}

export async function listPushes(req, res) {
  const { page, pageSize, offset } = listParams(req)
  const result = await db.Push.findAndCountAll({ order: [['createdAt', 'DESC']], limit: pageSize, offset })
  const users = await db.User.count()
  res.json({
    rows: result.rows.map((item) => {
      const json = item.toJSON()
      return { ...json, at: json.createdAt }
    }),
    total: result.count,
    page,
    pageSize,
    devices: { reachable: users, promo: users },
  })
}

export async function sendPush(req, res) {
  const body = req.body || {}
  if (!body.title || !body.message) return res.status(400).json({ msg: 'Title and message are required' })
  const users = await db.User.count()
  let matched = users
  if (body.audience === 'user') {
    matched = body.userEmail ? await db.User.count({ where: { email: body.userEmail } }) : 0
  }
  const push = await db.Push.create({
    id: nid('ps'),
    title: body.title,
    message: body.message,
    screen: body.screen || '',
    audience: body.audience || 'all',
    userEmail: body.userEmail || '',
    matched,
  })
  await writeLog('admin', 'info', `Push “${body.title}” sent to ${matched} devices.`, actorEmail(req))
  res.json({ push })
}

export async function getCommission(req, res) {
  const commission = await getSetting('commission', { enabled: false, flightsPercent: 0 })
  res.json({ commission })
}

export async function saveCommission(req, res) {
  const commission = await putSetting('commission', {
    enabled: Boolean(req.body.enabled),
    flightsPercent: Number(req.body.flightsPercent || 0),
  })
  res.json({ commission })
}
