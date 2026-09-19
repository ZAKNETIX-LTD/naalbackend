'use strict';

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.seedDesk = undefined;

var _extends = Object.assign || function (target) { for (var i = 1; i < arguments.length; i++) { var source = arguments[i]; for (var key in source) { if (Object.prototype.hasOwnProperty.call(source, key)) { target[key] = source[key]; } } } return target; };

var seedDesk = exports.seedDesk = function () {
  var _ref = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee() {
    var email, password, existing, hash, popup, commission, packCount, packages;
    return regeneratorRuntime.wrap(function _callee$(_context) {
      while (1) {
        switch (_context.prev = _context.next) {
          case 0:
            email = (process.env.ADMIN_EMAIL || 'admin@naall.ng').toLowerCase();
            password = process.env.ADMIN_PASSWORD || 'NaallDesk!26';
            _context.next = 4;
            return _models2.default.User.findOne({ where: { email: email } });

          case 4:
            existing = _context.sent;

            if (existing) {
              _context.next = 14;
              break;
            }

            _context.next = 8;
            return _bcryptjs2.default.hash(password, 10);

          case 8:
            hash = _context.sent;
            _context.next = 11;
            return _models2.default.User.create({
              firstname: 'Desk',
              lastname: 'Admin',
              username: 'admin',
              email: email,
              password: hash,
              role: 'admin'
            });

          case 11:
            console.log('Seeded admin ' + email);
            _context.next = 17;
            break;

          case 14:
            if (!(existing.role !== 'admin')) {
              _context.next = 17;
              break;
            }

            _context.next = 17;
            return existing.update({ role: 'admin' });

          case 17:
            _context.next = 19;
            return _models2.default.Setting.findByPk('popup');

          case 19:
            popup = _context.sent;

            if (popup) {
              _context.next = 23;
              break;
            }

            _context.next = 23;
            return _models2.default.Setting.create({
              key: 'popup',
              value: JSON.stringify({
                enabled: false,
                title: '',
                message: '',
                code: '',
                buttonText: 'Continue',
                buttonLink: '/',
                dismissHours: 24,
                maxPerDay: 2,
                delaySeconds: 4
              })
            });

          case 23:
            _context.next = 25;
            return _models2.default.Setting.findByPk('commission');

          case 25:
            commission = _context.sent;

            if (commission) {
              _context.next = 29;
              break;
            }

            _context.next = 29;
            return _models2.default.Setting.create({
              key: 'commission',
              value: JSON.stringify({ enabled: false, flightsPercent: 0, hotelsPercent: 0 })
            });

          case 29:
            _context.next = 31;
            return _models2.default.Package.count();

          case 31:
            packCount = _context.sent;

            if (!(packCount === 0)) {
              _context.next = 37;
              break;
            }

            packages = [{
              id: 'haram-walk-7',
              title: 'Haram walk',
              location: 'Lagos · Makkah · Madinah',
              tier: 'economy',
              price: 2480000,
              duration: '7 nights',
              nights: 7,
              includes: ['Return flights', 'Umrah visa help', 'Hotel near Haram', 'Jeddah / Madinah transfers'],
              hotelInfo: '3-star walking distance in Makkah, 3-star Madinah.',
              description: 'Makkah and Madinah, walking distance in Makkah',
              image: '/images/destinations/makkah.jpg',
              recommended: false,
              makkahNights: 4,
              madinahNights: 3,
              stars: 3
            }, {
              id: 'near-haram-10',
              title: 'Near Haram',
              location: 'Lagos · Makkah · Madinah',
              tier: 'luxury',
              price: 3285000,
              duration: '10 nights',
              nights: 10,
              includes: ['Return flights', 'Umrah visa help', '4-star Makkah & Madinah', 'Ziyarah in both cities'],
              hotelInfo: '4-star hotels near the Haramain.',
              description: 'A quieter 10-night desk pick',
              image: '/images/destinations/makkah.jpg',
              recommended: true,
              makkahNights: 6,
              madinahNights: 4,
              stars: 4
            }, {
              id: 'gold-haram-14',
              title: 'Gold Haram',
              location: 'Abuja · Makkah · Madinah',
              tier: 'premium',
              price: 4890000,
              duration: '14 nights',
              nights: 14,
              includes: ['Return flights', 'Umrah visa help', '5-star hotels', 'Private transfers'],
              hotelInfo: '5-star Makkah and Madinah, closer to the Haramain.',
              description: 'Two weeks, closer to the Haramain',
              image: '/images/destinations/madinah.jpg',
              recommended: true,
              makkahNights: 8,
              madinahNights: 6,
              stars: 5
            }, {
              id: 'extended-21',
              title: 'Extended stay',
              location: 'Kano · Makkah · Madinah',
              tier: 'luxury',
              price: 5620000,
              duration: '21 nights',
              nights: 21,
              includes: ['Return flights', 'Umrah visa help', '4-star hotels', 'Ground transfers'],
              hotelInfo: '4-star split stay, 12 nights Makkah / 9 Madinah.',
              description: 'Three weeks between the two cities',
              image: '/images/destinations/madinah.jpg',
              recommended: false,
              makkahNights: 12,
              madinahNights: 9,
              stars: 4
            }];
            _context.next = 36;
            return _models2.default.Package.bulkCreate(packages.map(function (item) {
              return _extends({}, item, {
                flightsIncluded: true,
                active: true,
                origins: JSON.stringify(['LOS', 'ABV', 'KAN', 'PHC']),
                includes: JSON.stringify(item.includes)
              });
            }));

          case 36:
            console.log('Seeded Umrah catalogue');

          case 37:
          case 'end':
            return _context.stop();
        }
      }
    }, _callee, this);
  }));

  return function seedDesk() {
    return _ref.apply(this, arguments);
  };
}();

var _bcryptjs = require('bcryptjs');

var _bcryptjs2 = _interopRequireDefault(_bcryptjs);

var _models = require('./models');

var _models2 = _interopRequireDefault(_models);

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

function _asyncToGenerator(fn) { return function () { var gen = fn.apply(this, arguments); return new Promise(function (resolve, reject) { function step(key, arg) { try { var info = gen[key](arg); var value = info.value; } catch (error) { reject(error); return; } if (info.done) { resolve(value); } else { return Promise.resolve(value).then(function (value) { step("next", value); }, function (err) { step("throw", err); }); } } return step("next"); }); }; }
//# sourceMappingURL=seed.js.map