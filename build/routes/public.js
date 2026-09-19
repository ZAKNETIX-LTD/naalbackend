'use strict';

var _desk = require('../controllers/desk');

module.exports = function (app) {
  app.get('/api/packages', _desk.publicPackages);
  app.get('/api/promo', _desk.publicPromo);
  app.get('/api/bookings/lookup', _desk.lookupBooking);
  app.post('/api/visitors', _desk.createVisitor);
  app.post('/api/enquiries', _desk.createEnquiry);
  app.post('/api/bookings', _desk.createBooking);
  app.post('/api/leads', _desk.createLead);
};
//# sourceMappingURL=public.js.map