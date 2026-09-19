'use strict';

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.saveCommission = exports.getCommission = exports.sendPush = exports.listPushes = exports.deleteBanner = exports.saveBanner = exports.listBanners = exports.savePopup = exports.getPopup = exports.publicPromo = exports.updateEnquiry = exports.createEnquiry = exports.listEnquiries = exports.deletePackage = exports.savePackage = exports.listPackages = exports.publicPackages = exports.listLogs = exports.listPayments = exports.createLead = exports.updateLead = exports.listLeads = exports.createVisitor = exports.listVisitors = exports.getUser = exports.listUsers = exports.salesReport = exports.listRefunds = exports.departures = exports.workQueue = exports.addBookingRemark = exports.refundBooking = exports.payBooking = exports.updateBooking = exports.resendBooking = exports.syncBooking = exports.cancelBooking = exports.issueBooking = exports.createBooking = exports.lookupBooking = exports.getBooking = exports.listBookings = exports.overview = undefined;

var _extends = Object.assign || function (target) { for (var i = 1; i < arguments.length; i++) { var source = arguments[i]; for (var key in source) { if (Object.prototype.hasOwnProperty.call(source, key)) { target[key] = source[key]; } } } return target; };

var _slicedToArray = function () { function sliceIterator(arr, i) { var _arr = []; var _n = true; var _d = false; var _e = undefined; try { for (var _i = arr[Symbol.iterator](), _s; !(_n = (_s = _i.next()).done); _n = true) { _arr.push(_s.value); if (i && _arr.length === i) break; } } catch (err) { _d = true; _e = err; } finally { try { if (!_n && _i["return"]) _i["return"](); } finally { if (_d) throw _e; } } return _arr; } return function (arr, i) { if (Array.isArray(arr)) { return arr; } else if (Symbol.iterator in Object(arr)) { return sliceIterator(arr, i); } else { throw new TypeError("Invalid attempt to destructure non-iterable instance"); } }; }();

var writeLog = function () {
  var _ref = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee(type, severity, message, actor) {
    return regeneratorRuntime.wrap(function _callee$(_context) {
      while (1) {
        switch (_context.prev = _context.next) {
          case 0:
            _context.next = 2;
            return _models2.default.Log.create({ id: (0, _helpers.nid)('lg'), type: type, severity: severity, message: message, actor: actor });

          case 2:
          case 'end':
            return _context.stop();
        }
      }
    }, _callee, this);
  }));

  return function writeLog(_x, _x2, _x3, _x4) {
    return _ref.apply(this, arguments);
  };
}();

var addRemark = function () {
  var _ref2 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee2(bookingId, kind, message, actor) {
    return regeneratorRuntime.wrap(function _callee2$(_context2) {
      while (1) {
        switch (_context2.prev = _context2.next) {
          case 0:
            _context2.next = 2;
            return _models2.default.Remark.create({
              id: (0, _helpers.nid)('rm'),
              bookingId: bookingId,
              kind: kind,
              message: message,
              actor: actor || 'desk'
            });

          case 2:
          case 'end':
            return _context2.stop();
        }
      }
    }, _callee2, this);
  }));

  return function addRemark(_x5, _x6, _x7, _x8) {
    return _ref2.apply(this, arguments);
  };
}();

var getSetting = function () {
  var _ref3 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee3(key, fallback) {
    var item;
    return regeneratorRuntime.wrap(function _callee3$(_context3) {
      while (1) {
        switch (_context3.prev = _context3.next) {
          case 0:
            _context3.next = 2;
            return _models2.default.Setting.findByPk(key);

          case 2:
            item = _context3.sent;

            if (item) {
              _context3.next = 5;
              break;
            }

            return _context3.abrupt('return', fallback);

          case 5:
            return _context3.abrupt('return', (0, _helpers.parseJson)(item.value, fallback));

          case 6:
          case 'end':
            return _context3.stop();
        }
      }
    }, _callee3, this);
  }));

  return function getSetting(_x9, _x10) {
    return _ref3.apply(this, arguments);
  };
}();

var putSetting = function () {
  var _ref4 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee4(key, value) {
    var payload, existing;
    return regeneratorRuntime.wrap(function _callee4$(_context4) {
      while (1) {
        switch (_context4.prev = _context4.next) {
          case 0:
            payload = JSON.stringify(value);
            _context4.next = 3;
            return _models2.default.Setting.findByPk(key);

          case 3:
            existing = _context4.sent;

            if (!existing) {
              _context4.next = 9;
              break;
            }

            _context4.next = 7;
            return existing.update({ value: payload });

          case 7:
            _context4.next = 11;
            break;

          case 9:
            _context4.next = 11;
            return _models2.default.Setting.create({ key: key, value: payload });

          case 11:
            return _context4.abrupt('return', value);

          case 12:
          case 'end':
            return _context4.stop();
        }
      }
    }, _callee4, this);
  }));

  return function putSetting(_x11, _x12) {
    return _ref4.apply(this, arguments);
  };
}();

var overview = exports.overview = function () {
  var _ref5 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee5(req, res) {
    var bookings, users, leads, confirmed, failed, revenue, unpaid, mapped, queue, queueTotal, days, _loop, i, routeMap, routes;

    return regeneratorRuntime.wrap(function _callee5$(_context5) {
      while (1) {
        switch (_context5.prev = _context5.next) {
          case 0:
            _context5.prev = 0;
            _context5.next = 3;
            return _models2.default.Booking.findAll();

          case 3:
            bookings = _context5.sent;
            _context5.next = 6;
            return _models2.default.User.count();

          case 6:
            users = _context5.sent;
            _context5.next = 9;
            return _models2.default.Lead.findAll({ order: [['createdAt', 'DESC']], limit: 8 });

          case 9:
            leads = _context5.sent;
            confirmed = bookings.filter(function (item) {
              return item.status === 'confirmed' || item.status === 'ticketed';
            });
            failed = bookings.filter(function (item) {
              return item.status === 'failed';
            });
            revenue = confirmed.filter(function (item) {
              return item.paymentStatus === 'paid';
            }).reduce(function (sum, item) {
              return sum + Number(item.amount || 0);
            }, 0);
            _context5.next = 15;
            return _models2.default.Lead.count({
              where: { stage: _defineProperty({}, Op.in, ['started', 'payment', 'unpaid']) }
            });

          case 15:
            unpaid = _context5.sent;
            mapped = bookings.map(_helpers.mapBooking);
            queue = { unpaid: 0, unticketed: 0, refund: 0, departing: 0, failed: 0, balance: 0 };

            mapped.forEach(function (item) {
              var reason = queueReason(item);
              if (reason && queue[reason] != null) queue[reason] += 1;
            });
            queueTotal = Object.keys(queue).reduce(function (sum, key) {
              return sum + queue[key];
            }, 0);
            days = [];

            _loop = function _loop(i) {
              var date = new Date();
              date.setHours(0, 0, 0, 0);
              date.setDate(date.getDate() - i);
              var key = date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0') + '-' + String(date.getDate()).padStart(2, '0');
              var count = bookings.filter(function (item) {
                var created = new Date(item.createdAt);
                var createdKey = created.getFullYear() + '-' + String(created.getMonth() + 1).padStart(2, '0') + '-' + String(created.getDate()).padStart(2, '0');
                return createdKey === key;
              }).length;
              days.push({
                label: date.toLocaleDateString('en-NG', { weekday: 'short' }),
                key: key,
                count: count
              });
            };

            for (i = 6; i >= 0; i -= 1) {
              _loop(i);
            }

            routeMap = {};

            bookings.forEach(function (item) {
              if (!item.route) return;
              routeMap[item.route] = (routeMap[item.route] || 0) + 1;
            });
            routes = Object.entries(routeMap).map(function (_ref6) {
              var _ref7 = _slicedToArray(_ref6, 2),
                  route = _ref7[0],
                  count = _ref7[1];

              return { route: route, count: count };
            }).sort(function (a, b) {
              return b.count - a.count;
            }).slice(0, 6);


            res.json({
              totals: {
                bookings: bookings.length,
                confirmed: confirmed.length,
                failed: failed.length,
                revenue: revenue,
                users: users,
                unpaid: unpaid,
                queue: queueTotal
              },
              queue: queue,
              activity: days,
              routes: routes,
              unpaidLeads: leads.filter(function (item) {
                return ['started', 'payment', 'unpaid'].includes(item.stage);
              }).slice(0, 6)
            });
            _context5.next = 32;
            break;

          case 29:
            _context5.prev = 29;
            _context5.t0 = _context5['catch'](0);

            res.status(500).json({ msg: _context5.t0.message });

          case 32:
          case 'end':
            return _context5.stop();
        }
      }
    }, _callee5, this, [[0, 29]]);
  }));

  return function overview(_x13, _x14) {
    return _ref5.apply(this, arguments);
  };
}();

var listBookings = exports.listBookings = function () {
  var _ref8 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee6(req, res) {
    var _listParams, page, pageSize, q, sort, dir, offset, where, end, search, result;

    return regeneratorRuntime.wrap(function _callee6$(_context6) {
      while (1) {
        switch (_context6.prev = _context6.next) {
          case 0:
            _context6.prev = 0;
            _listParams = (0, _helpers.listParams)(req), page = _listParams.page, pageSize = _listParams.pageSize, q = _listParams.q, sort = _listParams.sort, dir = _listParams.dir, offset = _listParams.offset;
            where = {};

            if (req.query.status) where.status = req.query.status;
            if (req.query.paymentStatus) where.paymentStatus = req.query.paymentStatus;
            if (req.query.airline) where.airline = _defineProperty({}, Op.like, '%' + req.query.airline + '%');
            if (req.query.refundStatus) where.refundStatus = req.query.refundStatus;
            if (req.query.holdAndFly === 'true') where.holdAndFly = true;
            if (req.query.from) where.createdAt = _extends({}, where.createdAt || {}, _defineProperty({}, Op.gte, new Date(req.query.from)));
            if (req.query.to) {
              end = new Date(req.query.to);

              end.setHours(23, 59, 59, 999);
              where.createdAt = _extends({}, where.createdAt || {}, _defineProperty({}, Op.lte, end));
            }
            search = (0, _helpers.like)(q, ['reference', 'pnr', 'customerName', 'email', 'route', 'airline', 'ticketNumbers']);
            _context6.next = 13;
            return _models2.default.Booking.findAndCountAll({
              where: search ? _extends({}, where, search) : where,
              order: [[sort, dir]],
              limit: pageSize,
              offset: offset
            });

          case 13:
            result = _context6.sent;

            res.json({ rows: result.rows.map(_helpers.mapBooking), total: result.count, page: page, pageSize: pageSize });
            _context6.next = 20;
            break;

          case 17:
            _context6.prev = 17;
            _context6.t0 = _context6['catch'](0);

            res.status(500).json({ msg: _context6.t0.message });

          case 20:
          case 'end':
            return _context6.stop();
        }
      }
    }, _callee6, this, [[0, 17]]);
  }));

  return function listBookings(_x15, _x16) {
    return _ref8.apply(this, arguments);
  };
}();

var getBooking = exports.getBooking = function () {
  var _ref9 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee7(req, res) {
    var booking, remarks;
    return regeneratorRuntime.wrap(function _callee7$(_context7) {
      while (1) {
        switch (_context7.prev = _context7.next) {
          case 0:
            _context7.next = 2;
            return _models2.default.Booking.findByPk(req.params.id);

          case 2:
            booking = _context7.sent;

            if (booking) {
              _context7.next = 5;
              break;
            }

            return _context7.abrupt('return', res.status(404).json({ msg: 'Booking not found' }));

          case 5:
            _context7.next = 7;
            return _models2.default.Remark.findAll({
              where: { bookingId: booking.id },
              order: [['createdAt', 'DESC']]
            });

          case 7:
            remarks = _context7.sent;

            res.json({ booking: (0, _helpers.mapBooking)(booking), remarks: remarks });

          case 9:
          case 'end':
            return _context7.stop();
        }
      }
    }, _callee7, this);
  }));

  return function getBooking(_x17, _x18) {
    return _ref9.apply(this, arguments);
  };
}();

var lookupBooking = exports.lookupBooking = function () {
  var _ref10 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee8(req, res) {
    var reference, firstName, booking, mapped, inName, inPax;
    return regeneratorRuntime.wrap(function _callee8$(_context8) {
      while (1) {
        switch (_context8.prev = _context8.next) {
          case 0:
            _context8.prev = 0;
            reference = String(req.query.reference || '').trim();
            firstName = String(req.query.firstName || '').trim().toLowerCase();

            if (reference) {
              _context8.next = 5;
              break;
            }

            return _context8.abrupt('return', res.status(400).json({ msg: 'Reference required' }));

          case 5:
            _context8.next = 7;
            return _models2.default.Booking.findOne({
              where: _defineProperty({}, Op.or, [{ reference: reference }, { pnr: reference }])
            });

          case 7:
            booking = _context8.sent;

            if (booking) {
              _context8.next = 10;
              break;
            }

            return _context8.abrupt('return', res.status(404).json({ msg: 'No booking matched that reference.' }));

          case 10:
            mapped = (0, _helpers.mapBooking)(booking);

            if (!firstName) {
              _context8.next = 16;
              break;
            }

            inName = String(mapped.customerName || '').toLowerCase().includes(firstName);
            inPax = (mapped.passengers || []).some(function (person) {
              return String(person.firstName || '').toLowerCase().includes(firstName);
            });

            if (!(!inName && !inPax)) {
              _context8.next = 16;
              break;
            }

            return _context8.abrupt('return', res.status(404).json({ msg: 'No booking matched that name.' }));

          case 16:
            res.json({ booking: mapped });
            _context8.next = 22;
            break;

          case 19:
            _context8.prev = 19;
            _context8.t0 = _context8['catch'](0);

            res.status(500).json({ msg: _context8.t0.message });

          case 22:
          case 'end':
            return _context8.stop();
        }
      }
    }, _callee8, this, [[0, 19]]);
  }));

  return function lookupBooking(_x19, _x20) {
    return _ref10.apply(this, arguments);
  };
}();

var createBooking = exports.createBooking = function () {
  var _ref11 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee9(req, res) {
    var body, fareTotal, amountPaid, holdAndFly, booking;
    return regeneratorRuntime.wrap(function _callee9$(_context9) {
      while (1) {
        switch (_context9.prev = _context9.next) {
          case 0:
            _context9.prev = 0;
            body = req.body || {};
            fareTotal = Number(body.fareTotal || body.amount || 0);
            amountPaid = Number(body.amountPaid || 0);
            holdAndFly = Boolean(body.holdAndFly);
            _context9.next = 7;
            return _models2.default.Booking.create({
              id: (0, _helpers.nid)('bk'),
              reference: body.reference,
              pnr: body.pnr || '',
              kind: 'flight',
              status: body.status || 'confirmed',
              paymentStatus: body.paymentStatus || 'unpaid',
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
              orderId: body.orderId || '',
              ticketNumbers: JSON.stringify(body.ticketNumbers || []),
              passengers: JSON.stringify(body.passengers || []),
              notes: body.notes || '',
              lastSyncedAt: new Date(),
              holdAndFly: holdAndFly,
              fareTotal: fareTotal,
              amountPaid: amountPaid,
              balanceDue: Math.max(0, fareTotal - amountPaid),
              refundStatus: 'none'
            });

          case 7:
            booking = _context9.sent;
            _context9.next = 10;
            return writeLog('booking', 'info', 'Booking ' + booking.reference + ' created.', body.email || 'site');

          case 10:
            _context9.next = 12;
            return addRemark(booking.id, 'system', holdAndFly ? 'Hold & Fly booking created from the website.' : 'Booking created from the website.', body.email || 'site');

          case 12:
            if (!body.email) {
              _context9.next = 15;
              break;
            }

            _context9.next = 15;
            return _models2.default.Lead.create({
              id: (0, _helpers.nid)('ld'),
              stage: 'unpaid',
              name: body.customerName,
              email: body.email,
              phone: body.phone || '',
              detail: body.route || booking.reference,
              amount: Number(body.amount || 0)
            });

          case 15:
            res.json({ booking: (0, _helpers.mapBooking)(booking) });
            _context9.next = 21;
            break;

          case 18:
            _context9.prev = 18;
            _context9.t0 = _context9['catch'](0);

            res.status(500).json({ msg: _context9.t0.message });

          case 21:
          case 'end':
            return _context9.stop();
        }
      }
    }, _callee9, this, [[0, 18]]);
  }));

  return function createBooking(_x21, _x22) {
    return _ref11.apply(this, arguments);
  };
}();

var issueBooking = exports.issueBooking = function () {
  var _ref12 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee10(req, res) {
    var booking, automatic, tickets, actor;
    return regeneratorRuntime.wrap(function _callee10$(_context10) {
      while (1) {
        switch (_context10.prev = _context10.next) {
          case 0:
            _context10.next = 2;
            return _models2.default.Booking.findByPk(req.params.id);

          case 2:
            booking = _context10.sent;

            if (booking) {
              _context10.next = 5;
              break;
            }

            return _context10.abrupt('return', res.status(404).json({ msg: 'Booking not found' }));

          case 5:
            automatic = Boolean(req.body.automatic);
            tickets = (req.body.tickets || []).map(function (item) {
              return String(item).trim();
            }).filter(Boolean);

            if (!(automatic && tickets.length === 0)) {
              _context10.next = 11;
              break;
            }

            _context10.next = 10;
            return writeLog('booking', 'warn', 'Automatic issuance blocked on ' + booking.reference + '.', (0, _auth.actorEmail)(req));

          case 10:
            return _context10.abrupt('return', res.status(400).json({
              msg: 'Automatic issuance is not live on this Amadeus desk. Enter ticket numbers manually.'
            }));

          case 11:
            if (!(tickets.length === 0)) {
              _context10.next = 13;
              break;
            }

            return _context10.abrupt('return', res.status(400).json({ msg: 'Enter at least one ticket number.' }));

          case 13:
            _context10.next = 15;
            return booking.update({
              ticketNumbers: JSON.stringify(tickets),
              status: 'ticketed',
              lastSyncedAt: new Date()
            });

          case 15:
            actor = (0, _auth.actorEmail)(req);
            _context10.next = 18;
            return addRemark(booking.id, 'ticket', 'Ticketed: ' + tickets.join(', '), actor);

          case 18:
            _context10.next = 20;
            return writeLog('booking', 'info', 'Ticketed ' + booking.reference + ': ' + tickets.join(', ') + (req.body.emailPassenger ? ' · emailed' : '') + '.', (0, _auth.actorEmail)(req));

          case 20:
            _context10.t0 = res;
            _context10.t1 = _helpers.mapBooking;
            _context10.next = 24;
            return booking.reload();

          case 24:
            _context10.t2 = _context10.sent;
            _context10.t3 = (0, _context10.t1)(_context10.t2);
            _context10.t4 = {
              booking: _context10.t3
            };

            _context10.t0.json.call(_context10.t0, _context10.t4);

          case 28:
          case 'end':
            return _context10.stop();
        }
      }
    }, _callee10, this);
  }));

  return function issueBooking(_x23, _x24) {
    return _ref12.apply(this, arguments);
  };
}();

var cancelBooking = exports.cancelBooking = function () {
  var _ref13 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee11(req, res) {
    var booking, actor;
    return regeneratorRuntime.wrap(function _callee11$(_context11) {
      while (1) {
        switch (_context11.prev = _context11.next) {
          case 0:
            _context11.next = 2;
            return _models2.default.Booking.findByPk(req.params.id);

          case 2:
            booking = _context11.sent;

            if (booking) {
              _context11.next = 5;
              break;
            }

            return _context11.abrupt('return', res.status(404).json({ msg: 'Booking not found' }));

          case 5:
            _context11.next = 7;
            return booking.update({ status: 'cancelled', lastSyncedAt: new Date() });

          case 7:
            actor = (0, _auth.actorEmail)(req);
            _context11.next = 10;
            return addRemark(booking.id, 'system', req.body.gds ? 'Cancelled on GDS and NAALL records.' : 'Cancelled on NAALL records only.', actor);

          case 10:
            _context11.next = 12;
            return writeLog('booking', 'warn', 'Cancelled ' + booking.reference + (req.body.gds ? ' (GDS + NAALL)' : ' (records only)') + '.', (0, _auth.actorEmail)(req));

          case 12:
            _context11.t0 = res;
            _context11.t1 = _helpers.mapBooking;
            _context11.next = 16;
            return booking.reload();

          case 16:
            _context11.t2 = _context11.sent;
            _context11.t3 = (0, _context11.t1)(_context11.t2);
            _context11.t4 = {
              booking: _context11.t3
            };

            _context11.t0.json.call(_context11.t0, _context11.t4);

          case 20:
          case 'end':
            return _context11.stop();
        }
      }
    }, _callee11, this);
  }));

  return function cancelBooking(_x25, _x26) {
    return _ref13.apply(this, arguments);
  };
}();

var syncBooking = exports.syncBooking = function () {
  var _ref14 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee12(req, res) {
    var booking;
    return regeneratorRuntime.wrap(function _callee12$(_context12) {
      while (1) {
        switch (_context12.prev = _context12.next) {
          case 0:
            _context12.next = 2;
            return _models2.default.Booking.findByPk(req.params.id);

          case 2:
            booking = _context12.sent;

            if (booking) {
              _context12.next = 5;
              break;
            }

            return _context12.abrupt('return', res.status(404).json({ msg: 'Booking not found' }));

          case 5:
            _context12.next = 7;
            return booking.update({ lastSyncedAt: new Date() });

          case 7:
            _context12.next = 9;
            return writeLog('booking', 'info', 'Synced ' + booking.reference + '.', (0, _auth.actorEmail)(req));

          case 9:
            _context12.t0 = res;
            _context12.t1 = _helpers.mapBooking;
            _context12.next = 13;
            return booking.reload();

          case 13:
            _context12.t2 = _context12.sent;
            _context12.t3 = (0, _context12.t1)(_context12.t2);
            _context12.t4 = {
              booking: _context12.t3
            };

            _context12.t0.json.call(_context12.t0, _context12.t4);

          case 17:
          case 'end':
            return _context12.stop();
        }
      }
    }, _callee12, this);
  }));

  return function syncBooking(_x27, _x28) {
    return _ref14.apply(this, arguments);
  };
}();

var resendBooking = exports.resendBooking = function () {
  var _ref15 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee13(req, res) {
    var booking;
    return regeneratorRuntime.wrap(function _callee13$(_context13) {
      while (1) {
        switch (_context13.prev = _context13.next) {
          case 0:
            _context13.next = 2;
            return _models2.default.Booking.findByPk(req.params.id);

          case 2:
            booking = _context13.sent;

            if (booking) {
              _context13.next = 5;
              break;
            }

            return _context13.abrupt('return', res.status(404).json({ msg: 'Booking not found' }));

          case 5:
            _context13.next = 7;
            return writeLog('booking', 'info', 'Resent email for ' + booking.reference + ' to ' + booking.email + '.', (0, _auth.actorEmail)(req));

          case 7:
            res.json({ ok: true, msg: 'Email queued to ' + booking.email + '.' });

          case 8:
          case 'end':
            return _context13.stop();
        }
      }
    }, _callee13, this);
  }));

  return function resendBooking(_x29, _x30) {
    return _ref15.apply(this, arguments);
  };
}();

var updateBooking = exports.updateBooking = function () {
  var _ref16 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee14(req, res) {
    var booking, body, patch, actor;
    return regeneratorRuntime.wrap(function _callee14$(_context14) {
      while (1) {
        switch (_context14.prev = _context14.next) {
          case 0:
            _context14.next = 2;
            return _models2.default.Booking.findByPk(req.params.id);

          case 2:
            booking = _context14.sent;

            if (booking) {
              _context14.next = 5;
              break;
            }

            return _context14.abrupt('return', res.status(404).json({ msg: 'Booking not found' }));

          case 5:
            body = req.body || {};
            patch = {};

            if (body.pnr != null) patch.pnr = String(body.pnr).trim();
            if (body.notes != null) patch.notes = String(body.notes);
            if (body.orderId != null) patch.orderId = String(body.orderId).trim();
            if (body.airline != null) patch.airline = String(body.airline).trim();
            _context14.next = 13;
            return booking.update(patch);

          case 13:
            actor = (0, _auth.actorEmail)(req);

            if (!patch.pnr) {
              _context14.next = 17;
              break;
            }

            _context14.next = 17;
            return addRemark(booking.id, 'remark', 'PNR set to ' + patch.pnr + '.', actor);

          case 17:
            _context14.next = 19;
            return writeLog('booking', 'info', 'Updated locator/notes on ' + booking.reference + '.', actor);

          case 19:
            _context14.t0 = res;
            _context14.t1 = _helpers.mapBooking;
            _context14.next = 23;
            return booking.reload();

          case 23:
            _context14.t2 = _context14.sent;
            _context14.t3 = (0, _context14.t1)(_context14.t2);
            _context14.t4 = {
              booking: _context14.t3
            };

            _context14.t0.json.call(_context14.t0, _context14.t4);

          case 27:
          case 'end':
            return _context14.stop();
        }
      }
    }, _callee14, this);
  }));

  return function updateBooking(_x31, _x32) {
    return _ref16.apply(this, arguments);
  };
}();

var payBooking = exports.payBooking = function () {
  var _ref17 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee15(req, res) {
    var booking, amount, method, reference, fareTotal, amountPaid, balanceDue, actor;
    return regeneratorRuntime.wrap(function _callee15$(_context15) {
      while (1) {
        switch (_context15.prev = _context15.next) {
          case 0:
            _context15.next = 2;
            return _models2.default.Booking.findByPk(req.params.id);

          case 2:
            booking = _context15.sent;

            if (booking) {
              _context15.next = 5;
              break;
            }

            return _context15.abrupt('return', res.status(404).json({ msg: 'Booking not found' }));

          case 5:
            amount = Number(req.body.amount || 0);

            if (!(amount <= 0)) {
              _context15.next = 8;
              break;
            }

            return _context15.abrupt('return', res.status(400).json({ msg: 'Enter a payment amount.' }));

          case 8:
            method = String(req.body.method || 'bank');
            reference = String(req.body.reference || '').trim();
            fareTotal = Number(booking.fareTotal || booking.amount || 0);
            amountPaid = Number(booking.amountPaid || 0) + amount;
            balanceDue = Math.max(0, fareTotal - amountPaid);
            _context15.next = 15;
            return booking.update({
              amountPaid: amountPaid,
              balanceDue: balanceDue,
              paymentStatus: balanceDue === 0 ? 'paid' : 'unpaid',
              paymentRef: reference || booking.paymentRef,
              paidAt: balanceDue === 0 ? new Date() : booking.paidAt,
              lastSyncedAt: new Date()
            });

          case 15:
            _context15.next = 17;
            return _models2.default.Payment.create({
              id: (0, _helpers.nid)('py'),
              reference: reference || booking.reference,
              status: 'success',
              amount: amount,
              email: booking.email,
              bookingId: booking.id
            });

          case 17:
            actor = (0, _auth.actorEmail)(req);
            _context15.next = 20;
            return addRemark(booking.id, 'payment', 'Received ' + amount + ' via ' + method + (reference ? ' (' + reference + ')' : '') + '.', actor);

          case 20:
            _context15.next = 22;
            return writeLog('payment', 'info', 'Payment on ' + booking.reference + ': ' + amount + ' ' + method + '.', actor);

          case 22:
            _context15.t0 = res;
            _context15.t1 = _helpers.mapBooking;
            _context15.next = 26;
            return booking.reload();

          case 26:
            _context15.t2 = _context15.sent;
            _context15.t3 = (0, _context15.t1)(_context15.t2);
            _context15.t4 = {
              booking: _context15.t3
            };

            _context15.t0.json.call(_context15.t0, _context15.t4);

          case 30:
          case 'end':
            return _context15.stop();
        }
      }
    }, _callee15, this);
  }));

  return function payBooking(_x33, _x34) {
    return _ref17.apply(this, arguments);
  };
}();

var refundBooking = exports.refundBooking = function () {
  var _ref18 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee16(req, res) {
    var booking, action, map, refundStatus, actor;
    return regeneratorRuntime.wrap(function _callee16$(_context16) {
      while (1) {
        switch (_context16.prev = _context16.next) {
          case 0:
            _context16.next = 2;
            return _models2.default.Booking.findByPk(req.params.id);

          case 2:
            booking = _context16.sent;

            if (booking) {
              _context16.next = 5;
              break;
            }

            return _context16.abrupt('return', res.status(404).json({ msg: 'Booking not found' }));

          case 5:
            action = String(req.body.action || 'request');
            map = { request: 'requested', refund: 'refunded', void: 'voided' };
            refundStatus = map[action];

            if (refundStatus) {
              _context16.next = 10;
              break;
            }

            return _context16.abrupt('return', res.status(400).json({ msg: 'Use request, refund, or void.' }));

          case 10:
            _context16.next = 12;
            return booking.update({
              refundStatus: refundStatus,
              status: action === 'request' ? booking.status : 'cancelled',
              lastSyncedAt: new Date()
            });

          case 12:
            actor = (0, _auth.actorEmail)(req);
            _context16.next = 15;
            return addRemark(booking.id, 'refund', ('Refund ' + refundStatus + '. ' + (req.body.note || '')).trim(), actor);

          case 15:
            _context16.next = 17;
            return writeLog('booking', 'warn', booking.reference + ' refund ' + refundStatus + '.', actor);

          case 17:
            _context16.t0 = res;
            _context16.t1 = _helpers.mapBooking;
            _context16.next = 21;
            return booking.reload();

          case 21:
            _context16.t2 = _context16.sent;
            _context16.t3 = (0, _context16.t1)(_context16.t2);
            _context16.t4 = {
              booking: _context16.t3
            };

            _context16.t0.json.call(_context16.t0, _context16.t4);

          case 25:
          case 'end':
            return _context16.stop();
        }
      }
    }, _callee16, this);
  }));

  return function refundBooking(_x35, _x36) {
    return _ref18.apply(this, arguments);
  };
}();

var addBookingRemark = exports.addBookingRemark = function () {
  var _ref19 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee17(req, res) {
    var booking, message, actor, remarks;
    return regeneratorRuntime.wrap(function _callee17$(_context17) {
      while (1) {
        switch (_context17.prev = _context17.next) {
          case 0:
            _context17.next = 2;
            return _models2.default.Booking.findByPk(req.params.id);

          case 2:
            booking = _context17.sent;

            if (booking) {
              _context17.next = 5;
              break;
            }

            return _context17.abrupt('return', res.status(404).json({ msg: 'Booking not found' }));

          case 5:
            message = String(req.body.message || '').trim();

            if (message) {
              _context17.next = 8;
              break;
            }

            return _context17.abrupt('return', res.status(400).json({ msg: 'Enter a remark.' }));

          case 8:
            actor = (0, _auth.actorEmail)(req);
            _context17.next = 11;
            return addRemark(booking.id, 'remark', message, actor);

          case 11:
            _context17.next = 13;
            return _models2.default.Remark.findAll({
              where: { bookingId: booking.id },
              order: [['createdAt', 'DESC']]
            });

          case 13:
            remarks = _context17.sent;

            res.json({ remarks: remarks });

          case 15:
          case 'end':
            return _context17.stop();
        }
      }
    }, _callee17, this);
  }));

  return function addBookingRemark(_x37, _x38) {
    return _ref19.apply(this, arguments);
  };
}();

var workQueue = exports.workQueue = function () {
  var _ref20 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee18(req, res) {
    var reason, rows, queued, counts, filtered;
    return regeneratorRuntime.wrap(function _callee18$(_context18) {
      while (1) {
        switch (_context18.prev = _context18.next) {
          case 0:
            _context18.prev = 0;
            reason = String(req.query.reason || '');
            _context18.next = 4;
            return _models2.default.Booking.findAll({ order: [['createdAt', 'DESC']] });

          case 4:
            _context18.t0 = _helpers.mapBooking;
            rows = _context18.sent.map(_context18.t0);
            queued = rows.map(function (item) {
              var itemReason = queueReason(item);
              if (!itemReason) return null;
              return Object.assign({}, item, { reason: itemReason });
            }).filter(Boolean);
            counts = { unpaid: 0, unticketed: 0, refund: 0, departing: 0, failed: 0, balance: 0 };

            queued.forEach(function (item) {
              if (counts[item.reason] != null) counts[item.reason] += 1;
            });
            filtered = reason ? queued.filter(function (item) {
              return item.reason === reason;
            }) : queued;

            res.json({ rows: filtered, total: filtered.length, counts: counts });
            _context18.next = 16;
            break;

          case 13:
            _context18.prev = 13;
            _context18.t1 = _context18['catch'](0);

            res.status(500).json({ msg: _context18.t1.message });

          case 16:
          case 'end':
            return _context18.stop();
        }
      }
    }, _callee18, this, [[0, 13]]);
  }));

  return function workQueue(_x39, _x40) {
    return _ref20.apply(this, arguments);
  };
}();

var departures = exports.departures = function () {
  var _ref21 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee19(req, res) {
    var _departDate, start, end, _listParams2, page, pageSize, q, offset, where, search, result;

    return regeneratorRuntime.wrap(function _callee19$(_context19) {
      while (1) {
        switch (_context19.prev = _context19.next) {
          case 0:
            _context19.prev = 0;
            start = req.query.from || ymd(new Date());
            end = req.query.to || ymd(addDays(new Date(), 7));
            _listParams2 = (0, _helpers.listParams)(req, 'departDate'), page = _listParams2.page, pageSize = _listParams2.pageSize, q = _listParams2.q, offset = _listParams2.offset;
            where = {
              departDate: (_departDate = {}, _defineProperty(_departDate, Op.gte, start), _defineProperty(_departDate, Op.lte, end), _departDate),
              status: _defineProperty({}, Op.ne, 'cancelled')
            };
            search = (0, _helpers.like)(q, ['reference', 'pnr', 'customerName', 'email', 'route', 'airline']);
            _context19.next = 8;
            return _models2.default.Booking.findAndCountAll({
              where: search ? _extends({}, where, search) : where,
              order: [['departDate', 'ASC']],
              limit: pageSize,
              offset: offset
            });

          case 8:
            result = _context19.sent;

            res.json({
              rows: result.rows.map(_helpers.mapBooking),
              total: result.count,
              page: page,
              pageSize: pageSize,
              from: start,
              to: end
            });
            _context19.next = 15;
            break;

          case 12:
            _context19.prev = 12;
            _context19.t0 = _context19['catch'](0);

            res.status(500).json({ msg: _context19.t0.message });

          case 15:
          case 'end':
            return _context19.stop();
        }
      }
    }, _callee19, this, [[0, 12]]);
  }));

  return function departures(_x41, _x42) {
    return _ref21.apply(this, arguments);
  };
}();

var listRefunds = exports.listRefunds = function () {
  var _ref22 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee20(req, res) {
    var _listParams3, page, pageSize, q, sort, dir, offset, where, search, result;

    return regeneratorRuntime.wrap(function _callee20$(_context20) {
      while (1) {
        switch (_context20.prev = _context20.next) {
          case 0:
            _context20.prev = 0;
            _listParams3 = (0, _helpers.listParams)(req), page = _listParams3.page, pageSize = _listParams3.pageSize, q = _listParams3.q, sort = _listParams3.sort, dir = _listParams3.dir, offset = _listParams3.offset;
            where = {
              refundStatus: req.query.status ? req.query.status : _defineProperty({}, Op.ne, 'none')
            };
            search = (0, _helpers.like)(q, ['reference', 'pnr', 'customerName', 'email', 'route']);
            _context20.next = 6;
            return _models2.default.Booking.findAndCountAll({
              where: search ? _extends({}, where, search) : where,
              order: [[sort, dir]],
              limit: pageSize,
              offset: offset
            });

          case 6:
            result = _context20.sent;

            res.json({ rows: result.rows.map(_helpers.mapBooking), total: result.count, page: page, pageSize: pageSize });
            _context20.next = 13;
            break;

          case 10:
            _context20.prev = 10;
            _context20.t0 = _context20['catch'](0);

            res.status(500).json({ msg: _context20.t0.message });

          case 13:
          case 'end':
            return _context20.stop();
        }
      }
    }, _callee20, this, [[0, 10]]);
  }));

  return function listRefunds(_x43, _x44) {
    return _ref22.apply(this, arguments);
  };
}();

var salesReport = exports.salesReport = function () {
  var _ref24 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee21(req, res) {
    var _createdAt, start, end, bookings, paid, ticketed, cancelled, revenue, unpaidAmount, byDayMap, byRoute, byAirline, byStatus;

    return regeneratorRuntime.wrap(function _callee21$(_context21) {
      while (1) {
        switch (_context21.prev = _context21.next) {
          case 0:
            _context21.prev = 0;
            start = req.query.from ? new Date(req.query.from) : addDays(new Date(), -30);

            start.setHours(0, 0, 0, 0);
            end = req.query.to ? new Date(req.query.to) : new Date();

            end.setHours(23, 59, 59, 999);
            _context21.next = 7;
            return _models2.default.Booking.findAll({
              where: { createdAt: (_createdAt = {}, _defineProperty(_createdAt, Op.gte, start), _defineProperty(_createdAt, Op.lte, end), _createdAt) }
            });

          case 7:
            _context21.t0 = _helpers.mapBooking;
            bookings = _context21.sent.map(_context21.t0);
            paid = bookings.filter(function (item) {
              return item.paymentStatus === 'paid';
            });
            ticketed = bookings.filter(function (item) {
              return item.status === 'ticketed';
            });
            cancelled = bookings.filter(function (item) {
              return item.status === 'cancelled';
            });
            revenue = paid.reduce(function (sum, item) {
              return sum + Number(item.amountPaid || item.amount || 0);
            }, 0);
            unpaidAmount = bookings.filter(function (item) {
              return item.status !== 'cancelled';
            }).reduce(function (sum, item) {
              return sum + Number(item.balanceDue || 0);
            }, 0);
            byDayMap = {};
            byRoute = {};
            byAirline = {};
            byStatus = {};

            bookings.forEach(function (item) {
              var day = ymd(new Date(item.createdAt));
              byDayMap[day] = (byDayMap[day] || 0) + 1;
              if (item.route) byRoute[item.route] = (byRoute[item.route] || 0) + 1;
              var airline = item.airline || 'Unknown';
              byAirline[airline] = (byAirline[airline] || 0) + 1;
              byStatus[item.status] = (byStatus[item.status] || 0) + 1;
            });

            res.json({
              from: ymd(start),
              to: ymd(end),
              totals: {
                bookings: bookings.length,
                ticketed: ticketed.length,
                cancelled: cancelled.length,
                paid: paid.length,
                revenue: revenue,
                unpaidAmount: unpaidAmount,
                averageFare: bookings.length ? Math.round(revenue / Math.max(paid.length, 1)) : 0
              },
              byDay: Object.keys(byDayMap).sort().map(function (key) {
                return { label: key, count: byDayMap[key] };
              }),
              routes: Object.entries(byRoute).map(function (_ref25) {
                var _ref26 = _slicedToArray(_ref25, 2),
                    route = _ref26[0],
                    count = _ref26[1];

                return { route: route, count: count };
              }).sort(function (a, b) {
                return b.count - a.count;
              }).slice(0, 8),
              airlines: Object.entries(byAirline).map(function (_ref27) {
                var _ref28 = _slicedToArray(_ref27, 2),
                    key = _ref28[0],
                    count = _ref28[1];

                return { key: key, count: count };
              }).sort(function (a, b) {
                return b.count - a.count;
              }).slice(0, 8),
              statuses: Object.entries(byStatus).map(function (_ref29) {
                var _ref30 = _slicedToArray(_ref29, 2),
                    key = _ref30[0],
                    count = _ref30[1];

                return { key: key, count: count };
              })
            });
            _context21.next = 25;
            break;

          case 22:
            _context21.prev = 22;
            _context21.t1 = _context21['catch'](0);

            res.status(500).json({ msg: _context21.t1.message });

          case 25:
          case 'end':
            return _context21.stop();
        }
      }
    }, _callee21, this, [[0, 22]]);
  }));

  return function salesReport(_x45, _x46) {
    return _ref24.apply(this, arguments);
  };
}();

var listUsers = exports.listUsers = function () {
  var _ref31 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee22(req, res) {
    var _listParams4, page, pageSize, q, sort, dir, offset, where, search, result, emails, bookings, counts;

    return regeneratorRuntime.wrap(function _callee22$(_context22) {
      while (1) {
        switch (_context22.prev = _context22.next) {
          case 0:
            _context22.prev = 0;
            _listParams4 = (0, _helpers.listParams)(req, 'createdAt'), page = _listParams4.page, pageSize = _listParams4.pageSize, q = _listParams4.q, sort = _listParams4.sort, dir = _listParams4.dir, offset = _listParams4.offset;
            where = {};

            if (req.query.role) where.role = req.query.role;
            if (req.query.joined) where.createdAt = _defineProperty({}, Op.gte, new Date(req.query.joined));
            search = (0, _helpers.like)(q, ['firstname', 'lastname', 'email', 'username']);
            _context22.next = 8;
            return _models2.default.User.findAndCountAll({
              where: search ? _extends({}, where, search) : where,
              order: [[sort === 'name' ? 'firstname' : sort, dir]],
              limit: pageSize,
              offset: offset,
              attributes: { exclude: ['password'] }
            });

          case 8:
            result = _context22.sent;
            emails = result.rows.map(function (item) {
              return item.email;
            });

            if (!emails.length) {
              _context22.next = 16;
              break;
            }

            _context22.next = 13;
            return _models2.default.Booking.findAll({ where: { email: _defineProperty({}, Op.in, emails) }, attributes: ['email'] });

          case 13:
            _context22.t0 = _context22.sent;
            _context22.next = 17;
            break;

          case 16:
            _context22.t0 = [];

          case 17:
            bookings = _context22.t0;
            counts = bookings.reduce(function (acc, item) {
              acc[item.email] = (acc[item.email] || 0) + 1;
              return acc;
            }, {});

            res.json({
              rows: result.rows.map(function (item) {
                return {
                  id: String(item.id),
                  name: (0, _helpers.displayName)(item),
                  email: item.email,
                  role: item.role,
                  phone: item.phone || '',
                  joinedAt: item.createdAt,
                  bookingCount: counts[item.email] || 0
                };
              }),
              total: result.count,
              page: page,
              pageSize: pageSize
            });
            _context22.next = 25;
            break;

          case 22:
            _context22.prev = 22;
            _context22.t1 = _context22['catch'](0);

            res.status(500).json({ msg: _context22.t1.message });

          case 25:
          case 'end':
            return _context22.stop();
        }
      }
    }, _callee22, this, [[0, 22]]);
  }));

  return function listUsers(_x47, _x48) {
    return _ref31.apply(this, arguments);
  };
}();

var getUser = exports.getUser = function () {
  var _ref32 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee23(req, res) {
    var user, bookings;
    return regeneratorRuntime.wrap(function _callee23$(_context23) {
      while (1) {
        switch (_context23.prev = _context23.next) {
          case 0:
            _context23.next = 2;
            return _models2.default.User.findByPk(req.params.id, { attributes: { exclude: ['password'] } });

          case 2:
            user = _context23.sent;

            if (user) {
              _context23.next = 5;
              break;
            }

            return _context23.abrupt('return', res.status(404).json({ msg: 'User not found' }));

          case 5:
            _context23.next = 7;
            return _models2.default.Booking.findAll({
              where: { email: user.email },
              order: [['createdAt', 'DESC']]
            });

          case 7:
            bookings = _context23.sent;

            res.json({
              user: {
                id: String(user.id),
                name: (0, _helpers.displayName)(user),
                email: user.email,
                role: user.role,
                phone: user.phone || '',
                joinedAt: user.createdAt
              },
              bookings: bookings.map(_helpers.mapBooking)
            });

          case 9:
          case 'end':
            return _context23.stop();
        }
      }
    }, _callee23, this);
  }));

  return function getUser(_x49, _x50) {
    return _ref32.apply(this, arguments);
  };
}();

var listVisitors = exports.listVisitors = function () {
  var _ref33 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee24(req, res) {
    var _listParams5, page, pageSize, q, sort, dir, offset, where, search, result, all, sectors, channels;

    return regeneratorRuntime.wrap(function _callee24$(_context24) {
      while (1) {
        switch (_context24.prev = _context24.next) {
          case 0:
            _context24.prev = 0;
            _listParams5 = (0, _helpers.listParams)(req, 'at'), page = _listParams5.page, pageSize = _listParams5.pageSize, q = _listParams5.q, sort = _listParams5.sort, dir = _listParams5.dir, offset = _listParams5.offset;
            where = {};

            if (req.query.channel) where.channel = req.query.channel;
            if (req.query.sector) where.sector = req.query.sector;
            if (req.query.identity === 'guest') where.identity = 'guest';
            if (req.query.identity === 'contact') where.identity = _defineProperty({}, Op.ne, 'guest');
            if (req.query.period === 'day') where.at = _defineProperty({}, Op.gte, new Date(Date.now() - 86400000));
            if (req.query.period === 'week') where.at = _defineProperty({}, Op.gte, new Date(Date.now() - 7 * 86400000));
            if (req.query.period === 'month') where.at = _defineProperty({}, Op.gte, new Date(Date.now() - 30 * 86400000));
            search = (0, _helpers.like)(q, ['page', 'name', 'email', 'country']);
            _context24.next = 13;
            return _models2.default.Visitor.findAndCountAll({
              where: search ? _extends({}, where, search) : where,
              order: [[sort === 'createdAt' ? 'at' : sort, dir]],
              limit: pageSize,
              offset: offset
            });

          case 13:
            result = _context24.sent;
            _context24.next = 16;
            return _models2.default.Visitor.findAll({ where: search ? _extends({}, where, search) : where, attributes: ['channel', 'sector', 'identity', 'email', 'id'] });

          case 16:
            all = _context24.sent;
            sectors = {};
            channels = { web: 0, ios: 0, android: 0 };

            all.forEach(function (item) {
              sectors[item.sector] = (sectors[item.sector] || 0) + 1;
              channels[item.channel] = (channels[item.channel] || 0) + 1;
            });
            res.json({
              rows: result.rows,
              total: result.count,
              page: page,
              pageSize: pageSize,
              summary: {
                visits: all.length,
                web: channels.web || 0,
                mobile: (channels.ios || 0) + (channels.android || 0),
                withInfo: all.filter(function (item) {
                  return item.identity !== 'guest';
                }).length,
                unique: new Set(all.map(function (item) {
                  return item.email || item.id;
                })).size,
                sectors: Object.entries(sectors).map(function (_ref34) {
                  var _ref35 = _slicedToArray(_ref34, 2),
                      key = _ref35[0],
                      count = _ref35[1];

                  return { key: key, count: count };
                }),
                channels: Object.entries(channels).map(function (_ref36) {
                  var _ref37 = _slicedToArray(_ref36, 2),
                      key = _ref37[0],
                      count = _ref37[1];

                  return { key: key, count: count };
                })
              }
            });
            _context24.next = 26;
            break;

          case 23:
            _context24.prev = 23;
            _context24.t0 = _context24['catch'](0);

            res.status(500).json({ msg: _context24.t0.message });

          case 26:
          case 'end':
            return _context24.stop();
        }
      }
    }, _callee24, this, [[0, 23]]);
  }));

  return function listVisitors(_x51, _x52) {
    return _ref33.apply(this, arguments);
  };
}();

var createVisitor = exports.createVisitor = function () {
  var _ref38 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee25(req, res) {
    var body, visitor;
    return regeneratorRuntime.wrap(function _callee25$(_context25) {
      while (1) {
        switch (_context25.prev = _context25.next) {
          case 0:
            body = req.body || {};
            _context25.next = 3;
            return _models2.default.Visitor.create({
              id: (0, _helpers.nid)('v'),
              at: new Date(),
              channel: body.channel || 'web',
              sector: body.sector || 'site',
              page: body.page || '/',
              identity: body.identity || 'guest',
              name: body.name || '',
              email: body.email || '',
              country: body.country || ''
            });

          case 3:
            visitor = _context25.sent;

            res.json({ visitor: visitor });

          case 5:
          case 'end':
            return _context25.stop();
        }
      }
    }, _callee25, this);
  }));

  return function createVisitor(_x53, _x54) {
    return _ref38.apply(this, arguments);
  };
}();

var listLeads = exports.listLeads = function () {
  var _ref39 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee26(req, res) {
    var _listParams6, page, pageSize, q, sort, dir, offset, where, search, result;

    return regeneratorRuntime.wrap(function _callee26$(_context26) {
      while (1) {
        switch (_context26.prev = _context26.next) {
          case 0:
            _listParams6 = (0, _helpers.listParams)(req), page = _listParams6.page, pageSize = _listParams6.pageSize, q = _listParams6.q, sort = _listParams6.sort, dir = _listParams6.dir, offset = _listParams6.offset;
            where = {};

            if (req.query.stage) where.stage = req.query.stage;
            search = (0, _helpers.like)(q, ['name', 'email', 'phone', 'detail']);
            _context26.next = 6;
            return _models2.default.Lead.findAndCountAll({
              where: search ? _extends({}, where, search) : where,
              order: [[sort, dir]],
              limit: pageSize,
              offset: offset
            });

          case 6:
            result = _context26.sent;

            res.json({ rows: result.rows, total: result.count, page: page, pageSize: pageSize });

          case 8:
          case 'end':
            return _context26.stop();
        }
      }
    }, _callee26, this);
  }));

  return function listLeads(_x55, _x56) {
    return _ref39.apply(this, arguments);
  };
}();

var updateLead = exports.updateLead = function () {
  var _ref40 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee27(req, res) {
    var lead;
    return regeneratorRuntime.wrap(function _callee27$(_context27) {
      while (1) {
        switch (_context27.prev = _context27.next) {
          case 0:
            _context27.next = 2;
            return _models2.default.Lead.findByPk(req.params.id);

          case 2:
            lead = _context27.sent;

            if (lead) {
              _context27.next = 5;
              break;
            }

            return _context27.abrupt('return', res.status(404).json({ msg: 'Lead not found' }));

          case 5:
            _context27.next = 7;
            return lead.update({ stage: req.body.stage || lead.stage });

          case 7:
            _context27.next = 9;
            return writeLog('admin', 'info', 'Lead ' + lead.email + ' marked ' + req.body.stage + '.', (0, _auth.actorEmail)(req));

          case 9:
            _context27.t0 = res;
            _context27.next = 12;
            return lead.reload();

          case 12:
            _context27.t1 = _context27.sent;
            _context27.t2 = {
              lead: _context27.t1
            };

            _context27.t0.json.call(_context27.t0, _context27.t2);

          case 15:
          case 'end':
            return _context27.stop();
        }
      }
    }, _callee27, this);
  }));

  return function updateLead(_x57, _x58) {
    return _ref40.apply(this, arguments);
  };
}();

var createLead = exports.createLead = function () {
  var _ref41 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee28(req, res) {
    var body, lead;
    return regeneratorRuntime.wrap(function _callee28$(_context28) {
      while (1) {
        switch (_context28.prev = _context28.next) {
          case 0:
            body = req.body || {};
            _context28.next = 3;
            return _models2.default.Lead.create({
              id: (0, _helpers.nid)('ld'),
              stage: body.stage || 'started',
              name: body.name || 'Guest',
              email: body.email || '',
              phone: body.phone || '',
              detail: body.detail || '',
              amount: Number(body.amount || 0)
            });

          case 3:
            lead = _context28.sent;

            res.json({ lead: lead });

          case 5:
          case 'end':
            return _context28.stop();
        }
      }
    }, _callee28, this);
  }));

  return function createLead(_x59, _x60) {
    return _ref41.apply(this, arguments);
  };
}();

var listPayments = exports.listPayments = function () {
  var _ref42 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee29(req, res) {
    var _listParams7, page, pageSize, q, sort, dir, offset, where, end, search, result, all, successful;

    return regeneratorRuntime.wrap(function _callee29$(_context29) {
      while (1) {
        switch (_context29.prev = _context29.next) {
          case 0:
            _listParams7 = (0, _helpers.listParams)(req), page = _listParams7.page, pageSize = _listParams7.pageSize, q = _listParams7.q, sort = _listParams7.sort, dir = _listParams7.dir, offset = _listParams7.offset;
            where = {};

            if (req.query.status) where.status = req.query.status;
            if (req.query.from) where.createdAt = _extends({}, where.createdAt || {}, _defineProperty({}, Op.gte, new Date(req.query.from)));
            if (req.query.to) {
              end = new Date(req.query.to);

              end.setHours(23, 59, 59, 999);
              where.createdAt = _extends({}, where.createdAt || {}, _defineProperty({}, Op.lte, end));
            }
            search = (0, _helpers.like)(q, ['reference', 'email']);
            _context29.next = 8;
            return _models2.default.Payment.findAndCountAll({
              where: search ? _extends({}, where, search) : where,
              order: [[sort, dir]],
              limit: pageSize,
              offset: offset
            });

          case 8:
            result = _context29.sent;
            _context29.next = 11;
            return _models2.default.Payment.findAll({ where: search ? _extends({}, where, search) : where });

          case 11:
            all = _context29.sent;
            successful = all.filter(function (item) {
              return item.status === 'success';
            });

            res.json({
              rows: result.rows,
              total: result.count,
              page: page,
              pageSize: pageSize,
              summary: {
                volume: successful.reduce(function (sum, item) {
                  return sum + Number(item.amount || 0);
                }, 0),
                success: successful.length,
                abandoned: all.filter(function (item) {
                  return item.status === 'abandoned';
                }).length,
                failed: all.filter(function (item) {
                  return item.status === 'failed';
                }).length
              }
            });

          case 14:
          case 'end':
            return _context29.stop();
        }
      }
    }, _callee29, this);
  }));

  return function listPayments(_x61, _x62) {
    return _ref42.apply(this, arguments);
  };
}();

var listLogs = exports.listLogs = function () {
  var _ref43 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee30(req, res) {
    var _listParams8, page, pageSize, q, sort, dir, offset, where, search, result;

    return regeneratorRuntime.wrap(function _callee30$(_context30) {
      while (1) {
        switch (_context30.prev = _context30.next) {
          case 0:
            _listParams8 = (0, _helpers.listParams)(req), page = _listParams8.page, pageSize = _listParams8.pageSize, q = _listParams8.q, sort = _listParams8.sort, dir = _listParams8.dir, offset = _listParams8.offset;
            where = {};

            if (req.query.type) where.type = req.query.type;
            if (req.query.severity) where.severity = req.query.severity;
            search = (0, _helpers.like)(q, ['message', 'actor']);
            _context30.next = 7;
            return _models2.default.Log.findAndCountAll({
              where: search ? _extends({}, where, search) : where,
              order: [[sort, dir]],
              limit: pageSize,
              offset: offset
            });

          case 7:
            result = _context30.sent;

            res.json({
              rows: result.rows.map(function (item) {
                var json = item.toJSON();
                return _extends({}, json, { at: json.createdAt });
              }),
              total: result.count,
              page: page,
              pageSize: pageSize
            });

          case 9:
          case 'end':
            return _context30.stop();
        }
      }
    }, _callee30, this);
  }));

  return function listLogs(_x63, _x64) {
    return _ref43.apply(this, arguments);
  };
}();

var publicPackages = exports.publicPackages = function () {
  var _ref44 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee31(req, res) {
    var rows;
    return regeneratorRuntime.wrap(function _callee31$(_context31) {
      while (1) {
        switch (_context31.prev = _context31.next) {
          case 0:
            _context31.next = 2;
            return _models2.default.Package.findAll({ where: { active: true }, order: [['createdAt', 'DESC']] });

          case 2:
            rows = _context31.sent;

            res.json({ packages: rows.map(_helpers.mapPackage) });

          case 4:
          case 'end':
            return _context31.stop();
        }
      }
    }, _callee31, this);
  }));

  return function publicPackages(_x65, _x66) {
    return _ref44.apply(this, arguments);
  };
}();

var listPackages = exports.listPackages = function () {
  var _ref45 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee32(req, res) {
    var _listParams9, page, pageSize, q, sort, dir, offset, where, search, result;

    return regeneratorRuntime.wrap(function _callee32$(_context32) {
      while (1) {
        switch (_context32.prev = _context32.next) {
          case 0:
            _listParams9 = (0, _helpers.listParams)(req), page = _listParams9.page, pageSize = _listParams9.pageSize, q = _listParams9.q, sort = _listParams9.sort, dir = _listParams9.dir, offset = _listParams9.offset;
            where = {};

            if (req.query.active === 'true') where.active = true;
            if (req.query.active === 'false') where.active = false;
            if (req.query.tier) where.tier = req.query.tier;
            search = (0, _helpers.like)(q, ['title', 'location', 'description']);
            _context32.next = 8;
            return _models2.default.Package.findAndCountAll({
              where: search ? _extends({}, where, search) : where,
              order: [[sort, dir]],
              limit: pageSize,
              offset: offset
            });

          case 8:
            result = _context32.sent;

            res.json({ rows: result.rows.map(_helpers.mapPackage), total: result.count, page: page, pageSize: pageSize });

          case 10:
          case 'end':
            return _context32.stop();
        }
      }
    }, _callee32, this);
  }));

  return function listPackages(_x67, _x68) {
    return _ref45.apply(this, arguments);
  };
}();

var savePackage = exports.savePackage = function () {
  var _ref46 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee33(req, res) {
    var body, nights, payload, pack;
    return regeneratorRuntime.wrap(function _callee33$(_context33) {
      while (1) {
        switch (_context33.prev = _context33.next) {
          case 0:
            body = req.body || {};
            nights = Number(body.nights || 10);
            payload = {
              title: body.title,
              location: body.location,
              tier: body.tier || 'economy',
              price: Number(body.price || 0),
              duration: body.duration || nights + ' nights',
              nights: nights,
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
              stars: body.tier === 'premium' ? 5 : body.tier === 'luxury' ? 4 : 3
            };
            pack = void 0;

            if (!body.id) {
              _context33.next = 14;
              break;
            }

            _context33.next = 7;
            return _models2.default.Package.findByPk(body.id);

          case 7:
            pack = _context33.sent;

            if (pack) {
              _context33.next = 10;
              break;
            }

            return _context33.abrupt('return', res.status(404).json({ msg: 'Package not found' }));

          case 10:
            _context33.next = 12;
            return pack.update(payload);

          case 12:
            _context33.next = 17;
            break;

          case 14:
            _context33.next = 16;
            return _models2.default.Package.create(_extends({ id: (0, _helpers.nid)('pkg') }, payload));

          case 16:
            pack = _context33.sent;

          case 17:
            res.json({ package: (0, _helpers.mapPackage)(pack) });

          case 18:
          case 'end':
            return _context33.stop();
        }
      }
    }, _callee33, this);
  }));

  return function savePackage(_x69, _x70) {
    return _ref46.apply(this, arguments);
  };
}();

var deletePackage = exports.deletePackage = function () {
  var _ref47 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee34(req, res) {
    var pack;
    return regeneratorRuntime.wrap(function _callee34$(_context34) {
      while (1) {
        switch (_context34.prev = _context34.next) {
          case 0:
            _context34.next = 2;
            return _models2.default.Package.findByPk(req.params.id);

          case 2:
            pack = _context34.sent;

            if (pack) {
              _context34.next = 5;
              break;
            }

            return _context34.abrupt('return', res.status(404).json({ msg: 'Package not found' }));

          case 5:
            _context34.next = 7;
            return pack.destroy();

          case 7:
            res.json({ ok: true });

          case 8:
          case 'end':
            return _context34.stop();
        }
      }
    }, _callee34, this);
  }));

  return function deletePackage(_x71, _x72) {
    return _ref47.apply(this, arguments);
  };
}();

var listEnquiries = exports.listEnquiries = function () {
  var _ref48 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee35(req, res) {
    var _listParams10, page, pageSize, q, sort, dir, offset, where, search, result;

    return regeneratorRuntime.wrap(function _callee35$(_context35) {
      while (1) {
        switch (_context35.prev = _context35.next) {
          case 0:
            _listParams10 = (0, _helpers.listParams)(req), page = _listParams10.page, pageSize = _listParams10.pageSize, q = _listParams10.q, sort = _listParams10.sort, dir = _listParams10.dir, offset = _listParams10.offset;
            where = {};

            if (req.query.status) where.status = req.query.status;
            search = (0, _helpers.like)(q, ['name', 'email', 'phone', 'packageName', 'message']);
            _context35.next = 6;
            return _models2.default.Enquiry.findAndCountAll({
              where: search ? _extends({}, where, search) : where,
              order: [[sort, dir]],
              limit: pageSize,
              offset: offset
            });

          case 6:
            result = _context35.sent;

            res.json({ rows: result.rows, total: result.count, page: page, pageSize: pageSize });

          case 8:
          case 'end':
            return _context35.stop();
        }
      }
    }, _callee35, this);
  }));

  return function listEnquiries(_x73, _x74) {
    return _ref48.apply(this, arguments);
  };
}();

var createEnquiry = exports.createEnquiry = function () {
  var _ref49 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee36(req, res) {
    var body, enquiry;
    return regeneratorRuntime.wrap(function _callee36$(_context36) {
      while (1) {
        switch (_context36.prev = _context36.next) {
          case 0:
            body = req.body || {};
            _context36.next = 3;
            return _models2.default.Enquiry.create({
              id: (0, _helpers.nid)('eq'),
              name: body.name,
              email: body.email,
              phone: body.phone || '',
              travellers: Number(body.travellers || 1),
              packageId: body.packageId || '',
              packageName: body.packageName || '',
              message: body.message || '',
              visaUploaded: Boolean(body.visaUploaded),
              status: 'pending'
            });

          case 3:
            enquiry = _context36.sent;
            _context36.next = 6;
            return writeLog('admin', 'info', 'Umrah enquiry from ' + body.email + '.', body.email);

          case 6:
            res.json({ enquiry: enquiry });

          case 7:
          case 'end':
            return _context36.stop();
        }
      }
    }, _callee36, this);
  }));

  return function createEnquiry(_x75, _x76) {
    return _ref49.apply(this, arguments);
  };
}();

var updateEnquiry = exports.updateEnquiry = function () {
  var _ref50 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee37(req, res) {
    var enquiry;
    return regeneratorRuntime.wrap(function _callee37$(_context37) {
      while (1) {
        switch (_context37.prev = _context37.next) {
          case 0:
            _context37.next = 2;
            return _models2.default.Enquiry.findByPk(req.params.id);

          case 2:
            enquiry = _context37.sent;

            if (enquiry) {
              _context37.next = 5;
              break;
            }

            return _context37.abrupt('return', res.status(404).json({ msg: 'Enquiry not found' }));

          case 5:
            _context37.next = 7;
            return enquiry.update({ status: req.body.status || enquiry.status });

          case 7:
            _context37.next = 9;
            return writeLog('admin', 'info', 'Enquiry ' + enquiry.id + ' marked ' + enquiry.status + '.', (0, _auth.actorEmail)(req));

          case 9:
            _context37.t0 = res;
            _context37.next = 12;
            return enquiry.reload();

          case 12:
            _context37.t1 = _context37.sent;
            _context37.t2 = {
              enquiry: _context37.t1
            };

            _context37.t0.json.call(_context37.t0, _context37.t2);

          case 15:
          case 'end':
            return _context37.stop();
        }
      }
    }, _callee37, this);
  }));

  return function updateEnquiry(_x77, _x78) {
    return _ref50.apply(this, arguments);
  };
}();

var publicPromo = exports.publicPromo = function () {
  var _ref51 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee38(req, res) {
    var popup, banners;
    return regeneratorRuntime.wrap(function _callee38$(_context38) {
      while (1) {
        switch (_context38.prev = _context38.next) {
          case 0:
            _context38.next = 2;
            return getSetting('popup', {
              enabled: false,
              title: '',
              message: '',
              code: '',
              buttonText: 'Continue',
              buttonLink: '/',
              dismissHours: 24,
              maxPerDay: 2,
              delaySeconds: 4
            });

          case 2:
            popup = _context38.sent;
            _context38.next = 5;
            return _models2.default.Banner.findAll({ where: { visible: true }, order: [['order', 'ASC']] });

          case 5:
            banners = _context38.sent;

            res.json({ popup: popup, banners: banners });

          case 7:
          case 'end':
            return _context38.stop();
        }
      }
    }, _callee38, this);
  }));

  return function publicPromo(_x79, _x80) {
    return _ref51.apply(this, arguments);
  };
}();

var getPopup = exports.getPopup = function () {
  var _ref52 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee39(req, res) {
    var popup;
    return regeneratorRuntime.wrap(function _callee39$(_context39) {
      while (1) {
        switch (_context39.prev = _context39.next) {
          case 0:
            _context39.next = 2;
            return getSetting('popup', {
              enabled: false,
              title: '',
              message: '',
              code: '',
              buttonText: 'Continue',
              buttonLink: '/',
              dismissHours: 24,
              maxPerDay: 2,
              delaySeconds: 4
            });

          case 2:
            popup = _context39.sent;

            res.json({ popup: popup });

          case 4:
          case 'end':
            return _context39.stop();
        }
      }
    }, _callee39, this);
  }));

  return function getPopup(_x81, _x82) {
    return _ref52.apply(this, arguments);
  };
}();

var savePopup = exports.savePopup = function () {
  var _ref53 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee40(req, res) {
    var popup;
    return regeneratorRuntime.wrap(function _callee40$(_context40) {
      while (1) {
        switch (_context40.prev = _context40.next) {
          case 0:
            _context40.next = 2;
            return putSetting('popup', req.body);

          case 2:
            popup = _context40.sent;

            res.json({ popup: popup });

          case 4:
          case 'end':
            return _context40.stop();
        }
      }
    }, _callee40, this);
  }));

  return function savePopup(_x83, _x84) {
    return _ref53.apply(this, arguments);
  };
}();

var listBanners = exports.listBanners = function () {
  var _ref54 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee41(req, res) {
    var banners;
    return regeneratorRuntime.wrap(function _callee41$(_context41) {
      while (1) {
        switch (_context41.prev = _context41.next) {
          case 0:
            _context41.next = 2;
            return _models2.default.Banner.findAll({ order: [['order', 'ASC']] });

          case 2:
            banners = _context41.sent;

            res.json({ banners: banners });

          case 4:
          case 'end':
            return _context41.stop();
        }
      }
    }, _callee41, this);
  }));

  return function listBanners(_x85, _x86) {
    return _ref54.apply(this, arguments);
  };
}();

var saveBanner = exports.saveBanner = function () {
  var _ref55 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee42(req, res) {
    var body, payload, banner;
    return regeneratorRuntime.wrap(function _callee42$(_context42) {
      while (1) {
        switch (_context42.prev = _context42.next) {
          case 0:
            body = req.body || {};
            payload = {
              title: body.title,
              image: body.image,
              link: body.link || '/',
              visible: body.visible !== false,
              order: Number(body.order || 1)
            };
            banner = void 0;

            if (!body.id) {
              _context42.next = 13;
              break;
            }

            _context42.next = 6;
            return _models2.default.Banner.findByPk(body.id);

          case 6:
            banner = _context42.sent;

            if (banner) {
              _context42.next = 9;
              break;
            }

            return _context42.abrupt('return', res.status(404).json({ msg: 'Banner not found' }));

          case 9:
            _context42.next = 11;
            return banner.update(payload);

          case 11:
            _context42.next = 16;
            break;

          case 13:
            _context42.next = 15;
            return _models2.default.Banner.create(_extends({ id: (0, _helpers.nid)('bn') }, payload));

          case 15:
            banner = _context42.sent;

          case 16:
            res.json({ banner: banner });

          case 17:
          case 'end':
            return _context42.stop();
        }
      }
    }, _callee42, this);
  }));

  return function saveBanner(_x87, _x88) {
    return _ref55.apply(this, arguments);
  };
}();

var deleteBanner = exports.deleteBanner = function () {
  var _ref56 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee43(req, res) {
    var banner;
    return regeneratorRuntime.wrap(function _callee43$(_context43) {
      while (1) {
        switch (_context43.prev = _context43.next) {
          case 0:
            _context43.next = 2;
            return _models2.default.Banner.findByPk(req.params.id);

          case 2:
            banner = _context43.sent;

            if (banner) {
              _context43.next = 5;
              break;
            }

            return _context43.abrupt('return', res.status(404).json({ msg: 'Banner not found' }));

          case 5:
            _context43.next = 7;
            return banner.destroy();

          case 7:
            res.json({ ok: true });

          case 8:
          case 'end':
            return _context43.stop();
        }
      }
    }, _callee43, this);
  }));

  return function deleteBanner(_x89, _x90) {
    return _ref56.apply(this, arguments);
  };
}();

var listPushes = exports.listPushes = function () {
  var _ref57 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee44(req, res) {
    var _listParams11, page, pageSize, offset, result, users;

    return regeneratorRuntime.wrap(function _callee44$(_context44) {
      while (1) {
        switch (_context44.prev = _context44.next) {
          case 0:
            _listParams11 = (0, _helpers.listParams)(req), page = _listParams11.page, pageSize = _listParams11.pageSize, offset = _listParams11.offset;
            _context44.next = 3;
            return _models2.default.Push.findAndCountAll({ order: [['createdAt', 'DESC']], limit: pageSize, offset: offset });

          case 3:
            result = _context44.sent;
            _context44.next = 6;
            return _models2.default.User.count();

          case 6:
            users = _context44.sent;

            res.json({
              rows: result.rows.map(function (item) {
                var json = item.toJSON();
                return _extends({}, json, { at: json.createdAt });
              }),
              total: result.count,
              page: page,
              pageSize: pageSize,
              devices: { reachable: users, promo: users }
            });

          case 8:
          case 'end':
            return _context44.stop();
        }
      }
    }, _callee44, this);
  }));

  return function listPushes(_x91, _x92) {
    return _ref57.apply(this, arguments);
  };
}();

var sendPush = exports.sendPush = function () {
  var _ref58 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee45(req, res) {
    var body, users, matched, push;
    return regeneratorRuntime.wrap(function _callee45$(_context45) {
      while (1) {
        switch (_context45.prev = _context45.next) {
          case 0:
            body = req.body || {};

            if (!(!body.title || !body.message)) {
              _context45.next = 3;
              break;
            }

            return _context45.abrupt('return', res.status(400).json({ msg: 'Title and message are required' }));

          case 3:
            _context45.next = 5;
            return _models2.default.User.count();

          case 5:
            users = _context45.sent;
            matched = users;

            if (!(body.audience === 'user')) {
              _context45.next = 16;
              break;
            }

            if (!body.userEmail) {
              _context45.next = 14;
              break;
            }

            _context45.next = 11;
            return _models2.default.User.count({ where: { email: body.userEmail } });

          case 11:
            _context45.t0 = _context45.sent;
            _context45.next = 15;
            break;

          case 14:
            _context45.t0 = 0;

          case 15:
            matched = _context45.t0;

          case 16:
            _context45.next = 18;
            return _models2.default.Push.create({
              id: (0, _helpers.nid)('ps'),
              title: body.title,
              message: body.message,
              screen: body.screen || '',
              audience: body.audience || 'all',
              userEmail: body.userEmail || '',
              matched: matched
            });

          case 18:
            push = _context45.sent;
            _context45.next = 21;
            return writeLog('admin', 'info', 'Push \u201C' + body.title + '\u201D sent to ' + matched + ' devices.', (0, _auth.actorEmail)(req));

          case 21:
            res.json({ push: push });

          case 22:
          case 'end':
            return _context45.stop();
        }
      }
    }, _callee45, this);
  }));

  return function sendPush(_x93, _x94) {
    return _ref58.apply(this, arguments);
  };
}();

var getCommission = exports.getCommission = function () {
  var _ref59 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee46(req, res) {
    var commission;
    return regeneratorRuntime.wrap(function _callee46$(_context46) {
      while (1) {
        switch (_context46.prev = _context46.next) {
          case 0:
            _context46.next = 2;
            return getSetting('commission', { enabled: false, flightsPercent: 0 });

          case 2:
            commission = _context46.sent;

            res.json({ commission: commission });

          case 4:
          case 'end':
            return _context46.stop();
        }
      }
    }, _callee46, this);
  }));

  return function getCommission(_x95, _x96) {
    return _ref59.apply(this, arguments);
  };
}();

var saveCommission = exports.saveCommission = function () {
  var _ref60 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee47(req, res) {
    var commission;
    return regeneratorRuntime.wrap(function _callee47$(_context47) {
      while (1) {
        switch (_context47.prev = _context47.next) {
          case 0:
            _context47.next = 2;
            return putSetting('commission', {
              enabled: Boolean(req.body.enabled),
              flightsPercent: Number(req.body.flightsPercent || 0)
            });

          case 2:
            commission = _context47.sent;

            res.json({ commission: commission });

          case 4:
          case 'end':
            return _context47.stop();
        }
      }
    }, _callee47, this);
  }));

  return function saveCommission(_x97, _x98) {
    return _ref60.apply(this, arguments);
  };
}();

var _sequelize = require('sequelize');

var _sequelize2 = _interopRequireDefault(_sequelize);

var _models = require('../models');

var _models2 = _interopRequireDefault(_models);

var _auth = require('../middleware/auth');

var _helpers = require('../utils/helpers');

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

function _defineProperty(obj, key, value) { if (key in obj) { Object.defineProperty(obj, key, { value: value, enumerable: true, configurable: true, writable: true }); } else { obj[key] = value; } return obj; }

function _asyncToGenerator(fn) { return function () { var gen = fn.apply(this, arguments); return new Promise(function (resolve, reject) { function step(key, arg) { try { var info = gen[key](arg); var value = info.value; } catch (error) { reject(error); return; } if (info.done) { resolve(value); } else { return Promise.resolve(value).then(function (value) { step("next", value); }, function (err) { step("throw", err); }); } } return step("next"); }); }; }

var Op = _sequelize2.default.Op;

function ymd(date) {
  return date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0') + '-' + String(date.getDate()).padStart(2, '0');
}

function addDays(date, days) {
  var next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function queueReason(booking) {
  var today = ymd(new Date());
  var soon = ymd(addDays(new Date(), 3));
  var tickets = booking.ticketNumbers || [];
  if (booking.status === 'failed') return 'failed';
  if (booking.refundStatus === 'requested') return 'refund';
  if (booking.status !== 'cancelled' && booking.paymentStatus === 'unpaid') return 'unpaid';
  if (['confirmed', 'pending'].includes(booking.status) && tickets.length === 0) return 'unticketed';
  if (booking.holdAndFly && Number(booking.balanceDue) > 0 && booking.departDate && booking.departDate <= soon) {
    return 'balance';
  }
  if (booking.status !== 'cancelled' && tickets.length === 0 && booking.departDate && booking.departDate >= today && booking.departDate <= soon) {
    return 'departing';
  }
  return null;
}
//# sourceMappingURL=desk.js.map