/* eslint-disable no-console */
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') })

var buildItineraryPdf = require('../src/services/itineraryPdf').buildItineraryPdf

var sampleBooking = {
  reference: 'NLTESTPDF1',
  customerName: 'Local PDF Test',
  email: 'test@example.com',
  origin: 'LOS',
  destination: 'ABV',
  departDate: '2026-11-01',
  returnDate: '',
  cabin: 'economy',
  currency: 'NGN',
  fareTotal: 150000,
  amountPaid: 150000,
  balanceDue: 0,
  airline: 'Air Peace',
  passengers: [{ firstName: 'Local', lastName: 'Test', type: 'adult' }],
  itinerary: [
    {
      direction: 'outbound',
      from: 'LOS',
      to: 'ABV',
      departAt: '2026-11-01T08:00:00',
      arriveAt: '2026-11-01T09:30:00',
      airlineName: 'Air Peace',
      flightNumber: 'P47123',
      durationMinutes: 90,
      stops: 0,
    },
  ],
}

var TIMEOUT_MS = 10000
var timedOut = false
var timer = setTimeout(function () {
  timedOut = true
  console.error('PDF_FAIL timeout after ' + TIMEOUT_MS + 'ms (buildItineraryPdf hung)')
  process.exit(1)
}, TIMEOUT_MS)

console.log('Building itinerary PDF…')
var start = Date.now()

buildItineraryPdf(sampleBooking)
  .then(function (buf) {
    if (timedOut) return
    clearTimeout(timer)
    var ms = Date.now() - start
    console.log('EMAIL/PDF_OK bytes=' + buf.length + ' ms=' + ms)
    process.exit(0)
  })
  .catch(function (err) {
    if (timedOut) return
    clearTimeout(timer)
    console.error('PDF_FAIL', err && err.stack ? err.stack : err)
    process.exit(1)
  })
