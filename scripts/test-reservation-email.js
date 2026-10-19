/* eslint-disable no-console */
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') })

// Prefer compiled build if present; else run via babel-node.
var send
try {
  send = require('../build/services/emailService').sendReservationEmail
} catch (e) {
  send = require('../src/services/emailService').sendReservationEmail
}

var to = process.argv[2] || process.env.SMTP_USER
console.log('Sending test reservation email to', to)

send({
  reference: 'NLTESTWEB1',
  email: to,
  customerName: 'Local Web Test',
  phone: '08000000000',
  route: 'Lagos → Abuja',
  origin: 'LOS',
  destination: 'ABV',
  departDate: '2026-11-01',
  returnDate: '',
  cabin: 'economy',
  currency: 'NGN',
  fareTotal: 150000,
  amountPaid: 150000,
  balanceDue: 0,
  holdAndFly: false,
  airline: 'Air Peace',
  paymentStatus: 'paid',
  status: 'confirmed',
  passengers: [{ firstName: 'Local', lastName: 'Test', type: 'adult' }],
  itinerary: [
    {
      direction: 'outbound',
      from: 'LOS',
      to: 'ABV',
      fromCity: 'Lagos',
      toCity: 'Abuja',
      departAt: '2026-11-01T08:00:00',
      arriveAt: '2026-11-01T09:30:00',
      airlineName: 'Air Peace',
      flightNumber: 'P47123',
    },
  ],
})
  .then(function (result) {
    console.log('EMAIL_OK', result)
    process.exit(0)
  })
  .catch(function (err) {
    console.error('EMAIL_FAIL', err && err.stack ? err.stack : err)
    process.exit(1)
  })
