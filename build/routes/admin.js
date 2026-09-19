'use strict';

var _auth = require('../middleware/auth');

var _desk = require('../controllers/desk');

var desk = _interopRequireWildcard(_desk);

function _interopRequireWildcard(obj) { if (obj && obj.__esModule) { return obj; } else { var newObj = {}; if (obj != null) { for (var key in obj) { if (Object.prototype.hasOwnProperty.call(obj, key)) newObj[key] = obj[key]; } } newObj.default = obj; return newObj; } }

module.exports = function (app) {
  app.get('/api/admin/overview', _auth.requireAdmin, desk.overview);
  app.get('/api/admin/queue', _auth.requireAdmin, desk.workQueue);
  app.get('/api/admin/departures', _auth.requireAdmin, desk.departures);
  app.get('/api/admin/refunds', _auth.requireAdmin, desk.listRefunds);
  app.get('/api/admin/reports', _auth.requireAdmin, desk.salesReport);
  app.get('/api/admin/bookings', _auth.requireAdmin, desk.listBookings);
  app.get('/api/admin/bookings/:id', _auth.requireAdmin, desk.getBooking);
  app.patch('/api/admin/bookings/:id', _auth.requireAdmin, desk.updateBooking);
  app.post('/api/admin/bookings/:id/issue', _auth.requireAdmin, desk.issueBooking);
  app.post('/api/admin/bookings/:id/cancel', _auth.requireAdmin, desk.cancelBooking);
  app.post('/api/admin/bookings/:id/sync', _auth.requireAdmin, desk.syncBooking);
  app.post('/api/admin/bookings/:id/resend', _auth.requireAdmin, desk.resendBooking);
  app.post('/api/admin/bookings/:id/pay', _auth.requireAdmin, desk.payBooking);
  app.post('/api/admin/bookings/:id/refund', _auth.requireAdmin, desk.refundBooking);
  app.post('/api/admin/bookings/:id/remarks', _auth.requireAdmin, desk.addBookingRemark);
  app.get('/api/admin/users', _auth.requireAdmin, desk.listUsers);
  app.get('/api/admin/users/:id', _auth.requireAdmin, desk.getUser);
  app.get('/api/admin/visitors', _auth.requireAdmin, desk.listVisitors);
  app.get('/api/admin/leads', _auth.requireAdmin, desk.listLeads);
  app.patch('/api/admin/leads/:id', _auth.requireAdmin, desk.updateLead);
  app.get('/api/admin/payments', _auth.requireAdmin, desk.listPayments);
  app.get('/api/admin/logs', _auth.requireAdmin, desk.listLogs);
  app.get('/api/admin/packages', _auth.requireAdmin, desk.listPackages);
  app.post('/api/admin/packages', _auth.requireAdmin, desk.savePackage);
  app.delete('/api/admin/packages/:id', _auth.requireAdmin, desk.deletePackage);
  app.get('/api/admin/enquiries', _auth.requireAdmin, desk.listEnquiries);
  app.patch('/api/admin/enquiries/:id', _auth.requireAdmin, desk.updateEnquiry);
  app.get('/api/admin/popup', _auth.requireAdmin, desk.getPopup);
  app.put('/api/admin/popup', _auth.requireAdmin, desk.savePopup);
  app.get('/api/admin/banners', _auth.requireAdmin, desk.listBanners);
  app.post('/api/admin/banners', _auth.requireAdmin, desk.saveBanner);
  app.delete('/api/admin/banners/:id', _auth.requireAdmin, desk.deleteBanner);
  app.get('/api/admin/push', _auth.requireAdmin, desk.listPushes);
  app.post('/api/admin/push', _auth.requireAdmin, desk.sendPush);
  app.get('/api/admin/commission', _auth.requireAdmin, desk.getCommission);
  app.put('/api/admin/commission', _auth.requireAdmin, desk.saveCommission);
};
//# sourceMappingURL=admin.js.map