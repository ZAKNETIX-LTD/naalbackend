/**
 * Amadeus + airport search — keys only from backend env (never the frontend).
 */
const amadeus = require('../services/amadeus/amadeus.cjs.js')
const travelpayouts = require('../services/amadeus/travelpayouts.cjs.js')
const fallback = require('../services/amadeus/fallback.cjs.js')

function amadeusConfig() {
  return amadeus.readAmadeusEnv(process.env)
}

function requireConfig(res) {
  const config = amadeusConfig()
  if (!config) {
    res.status(503).json({ error: 'Amadeus credentials are not configured on the server.' })
    return null
  }
  return config
}

function sendError(res, err) {
  const message = (err && err.message) || 'Amadeus request failed'
  const cause =
    err && err.cause && err.cause.message
      ? err.cause.message
      : err && err.cause && typeof err.cause === 'object' && err.cause.message
        ? String(err.cause.message)
        : ''
  res.status(502).json({ error: cause ? message + ': ' + cause : message })
}

export async function amadeusHealth(req, res) {
  try {
    const config = requireConfig(res)
    if (!config) return
    res.json(await amadeus.healthCheck(config))
  } catch (err) {
    sendError(res, err)
  }
}

export async function searchAirports(req, res) {
  try {
    const airports = await travelpayouts.searchPlaces(String(req.query.q || ''))
    res.json({ airports })
  } catch (err) {
    sendError(res, err)
  }
}

export async function searchFlights(req, res) {
  try {
    const config = requireConfig(res)
    if (!config) return
    const payload = amadeus.normalizeSearchPayload(req.body || {})
    try {
      const result = await amadeus.searchFlightOffers(config, payload)
      res.json(result)
    } catch (err) {
      const message = (err && err.message) || 'Amadeus search failed'
      if (config.fallbackMock && /Could not reach Amadeus/i.test(message)) {
        return res.json({
          offers: fallback.mockOffersFromSearch(payload),
          officeId: config.officeId,
          warning: fallback.amadeusUnreachableWarning,
        })
      }
      throw err
    }
  } catch (err) {
    sendError(res, err)
  }
}

export async function priceFlights(req, res) {
  try {
    const config = requireConfig(res)
    if (!config) return
    const body = req.body || {}
    const flightOffers =
      body.flightOffers || (body.flightOffer ? [body.flightOffer] : [])
    let include = ['detailed-fare-rules']
    if (Array.isArray(body.include)) include = body.include
    else if (typeof body.include === 'string') {
      include = body.include
        .split(',')
        .map(function (item) {
          return item.trim()
        })
        .filter(Boolean)
    }
    res.json(await amadeus.priceFlightOffers(config, flightOffers, include))
  } catch (err) {
    sendError(res, err)
  }
}

export async function nearbyDates(req, res) {
  try {
    const config = requireConfig(res)
    if (!config) return
    const payload = amadeus.normalizeSearchPayload(req.body || {})
    res.json(await amadeus.nearbyDateFares(config, payload))
  } catch (err) {
    sendError(res, err)
  }
}

export async function seatmaps(req, res) {
  try {
    const config = requireConfig(res)
    if (!config) return
    const body = req.body || {}
    const flightOffers = body.flightOffers || body.data || []
    res.json(await amadeus.seatmapsForOffers(config, flightOffers))
  } catch (err) {
    sendError(res, err)
  }
}

export async function hotelsList(req, res) {
  try {
    const config = requireConfig(res)
    if (!config) return
    res.json(await amadeus.hotelsByCity(config, String(req.query.cityCode || '')))
  } catch (err) {
    sendError(res, err)
  }
}

export async function hotelOffers(req, res) {
  try {
    const config = requireConfig(res)
    if (!config) return
    const body = req.body || {}
    if (!body.checkInDate || !body.checkOutDate) {
      return res.status(400).json({ error: 'checkInDate and checkOutDate are required.' })
    }
    res.json(
      await amadeus.hotelOffers(config, {
        hotelIds: body.hotelIds,
        cityCode: body.cityCode,
        checkInDate: body.checkInDate,
        checkOutDate: body.checkOutDate,
        adults: body.adults,
        currency: body.currency,
      }),
    )
  } catch (err) {
    sendError(res, err)
  }
}

export function bookingBlocked(req, res) {
  res.status(403).json({
    error:
      'Booking APIs are disabled. Set AMADEUS_BOOKING_ENABLED=true to create airline PNRs.',
  })
}

/** POST /api/amadeus/book — create flight order when AMADEUS_BOOKING_ENABLED=true */
export async function bookFlight(req, res) {
  try {
    if (!amadeus.isAmadeusBookingEnabled(process.env)) {
      return bookingBlocked(req, res)
    }
    const config = requireConfig(res)
    if (!config) return
    const body = req.body || {}
    const orderData = body.data && body.data.type === 'flight-order' ? body.data : body
    const result = await amadeus.createFlightOrder(config, orderData)
    if (!result.ok) {
      return res.status(result.status >= 400 ? result.status : 502).json(result.json)
    }
    res.json(result.json)
  } catch (err) {
    sendError(res, err)
  }
}
