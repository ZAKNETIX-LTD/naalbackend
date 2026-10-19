import {
  completePaidBooking,
  createBooking,
  createEnquiry,
  createLead,
  createVisitor,
  initializePayment,
  lookupBooking,
  paymentConfig,
  publicPackages,
  publicPromo,
} from '../controllers/desk'

module.exports = (app) => {
  app.get('/api/packages', publicPackages)
  app.get('/api/promo', publicPromo)
  app.get('/api/payments/config', paymentConfig)
  app.post('/api/payments/initialize', initializePayment)
  app.get('/api/bookings/lookup', lookupBooking)
  app.post('/api/visitors', createVisitor)
  app.post('/api/enquiries', createEnquiry)
  app.post('/api/bookings', createBooking)
  app.post('/api/bookings/complete', completePaidBooking)
  app.post('/api/leads', createLead)
}
