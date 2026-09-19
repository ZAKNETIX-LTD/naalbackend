'use strict';

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.me = exports.register = exports.login = undefined;

var issueSession = function () {
  var _ref = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee(user) {
    var token;
    return regeneratorRuntime.wrap(function _callee$(_context) {
      while (1) {
        switch (_context.prev = _context.next) {
          case 0:
            token = (0, _helpers.signUser)(user);

            if (!(user.role === 'admin')) {
              _context.next = 4;
              break;
            }

            _context.next = 4;
            return Log.create({
              id: (0, _helpers.nid)('lg'),
              type: 'login',
              severity: 'info',
              message: (0, _helpers.displayName)(user) + ' signed in to Admin.',
              actor: user.email
            });

          case 4:
            return _context.abrupt('return', { token: token, user: (0, _helpers.publicUser)(user) });

          case 5:
          case 'end':
            return _context.stop();
        }
      }
    }, _callee, this);
  }));

  return function issueSession(_x) {
    return _ref.apply(this, arguments);
  };
}();

var login = exports.login = function () {
  var _ref2 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee2(req, res) {
    var _readCredentials, email, password, user, ok;

    return regeneratorRuntime.wrap(function _callee2$(_context2) {
      while (1) {
        switch (_context2.prev = _context2.next) {
          case 0:
            _context2.prev = 0;
            _readCredentials = readCredentials(req), email = _readCredentials.email, password = _readCredentials.password;

            if (!(!email || !password)) {
              _context2.next = 4;
              break;
            }

            return _context2.abrupt('return', res.status(400).json({ msg: 'Email and password are required' }));

          case 4:
            _context2.next = 6;
            return User.findOne({ where: { email: email } });

          case 6:
            user = _context2.sent;

            if (user) {
              _context2.next = 9;
              break;
            }

            return _context2.abrupt('return', res.status(404).json({ msg: 'No account for that email.' }));

          case 9:
            _context2.next = 11;
            return _bcryptjs2.default.compare(password, user.password);

          case 11:
            ok = _context2.sent;

            if (ok) {
              _context2.next = 14;
              break;
            }

            return _context2.abrupt('return', res.status(400).json({ msg: 'Password is not correct' }));

          case 14:
            _context2.t0 = res;
            _context2.next = 17;
            return issueSession(user);

          case 17:
            _context2.t1 = _context2.sent;
            return _context2.abrupt('return', _context2.t0.json.call(_context2.t0, _context2.t1));

          case 21:
            _context2.prev = 21;
            _context2.t2 = _context2['catch'](0);
            return _context2.abrupt('return', res.status(500).json({ msg: _context2.t2.message || 'Login failed' }));

          case 24:
          case 'end':
            return _context2.stop();
        }
      }
    }, _callee2, this, [[0, 21]]);
  }));

  return function login(_x2, _x3) {
    return _ref2.apply(this, arguments);
  };
}();

var register = exports.register = function () {
  var _ref3 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee3(req, res) {
    var _readCredentials2, email, password, name, existing, _splitName, firstname, lastname, hash, user;

    return regeneratorRuntime.wrap(function _callee3$(_context3) {
      while (1) {
        switch (_context3.prev = _context3.next) {
          case 0:
            _context3.prev = 0;
            _readCredentials2 = readCredentials(req), email = _readCredentials2.email, password = _readCredentials2.password, name = _readCredentials2.name;

            if (name) {
              _context3.next = 4;
              break;
            }

            return _context3.abrupt('return', res.status(400).json({ msg: 'Full name is required' }));

          case 4:
            if (!(!email || !password)) {
              _context3.next = 6;
              break;
            }

            return _context3.abrupt('return', res.status(400).json({ msg: 'Email and password are required' }));

          case 6:
            if (!(password.length < 6)) {
              _context3.next = 8;
              break;
            }

            return _context3.abrupt('return', res.status(400).json({ msg: 'Password must be at least 6 characters' }));

          case 8:
            _context3.next = 10;
            return User.findOne({ where: { email: email } });

          case 10:
            existing = _context3.sent;

            if (!existing) {
              _context3.next = 13;
              break;
            }

            return _context3.abrupt('return', res.status(400).json({ msg: 'An account already exists for that email. Sign in instead.' }));

          case 13:
            _splitName = splitName(name), firstname = _splitName.firstname, lastname = _splitName.lastname;
            _context3.next = 16;
            return _bcryptjs2.default.hash(password, 10);

          case 16:
            hash = _context3.sent;
            _context3.next = 19;
            return User.create({
              firstname: firstname,
              lastname: lastname,
              username: email.split('@')[0],
              email: email,
              password: hash,
              role: 'user'
            });

          case 19:
            user = _context3.sent;
            _context3.t0 = res;
            _context3.next = 23;
            return issueSession(user);

          case 23:
            _context3.t1 = _context3.sent;
            return _context3.abrupt('return', _context3.t0.json.call(_context3.t0, _context3.t1));

          case 27:
            _context3.prev = 27;
            _context3.t2 = _context3['catch'](0);
            return _context3.abrupt('return', res.status(500).json({ msg: _context3.t2.message || 'Could not create account' }));

          case 30:
          case 'end':
            return _context3.stop();
        }
      }
    }, _callee3, this, [[0, 27]]);
  }));

  return function register(_x4, _x5) {
    return _ref3.apply(this, arguments);
  };
}();

var me = exports.me = function () {
  var _ref4 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee4(req, res) {
    var user;
    return regeneratorRuntime.wrap(function _callee4$(_context4) {
      while (1) {
        switch (_context4.prev = _context4.next) {
          case 0:
            _context4.next = 2;
            return User.findByPk(req.account.id);

          case 2:
            user = _context4.sent;

            if (user) {
              _context4.next = 5;
              break;
            }

            return _context4.abrupt('return', res.status(401).json({ msg: 'Session expired' }));

          case 5:
            return _context4.abrupt('return', res.json({ user: (0, _helpers.publicUser)(user) }));

          case 6:
          case 'end':
            return _context4.stop();
        }
      }
    }, _callee4, this);
  }));

  return function me(_x6, _x7) {
    return _ref4.apply(this, arguments);
  };
}();

var _bcryptjs = require('bcryptjs');

var _bcryptjs2 = _interopRequireDefault(_bcryptjs);

var _models = require('../models');

var _models2 = _interopRequireDefault(_models);

var _helpers = require('../utils/helpers');

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

function _asyncToGenerator(fn) { return function () { var gen = fn.apply(this, arguments); return new Promise(function (resolve, reject) { function step(key, arg) { try { var info = gen[key](arg); var value = info.value; } catch (error) { reject(error); return; } if (info.done) { resolve(value); } else { return Promise.resolve(value).then(function (value) { step("next", value); }, function (err) { step("throw", err); }); } } return step("next"); }); }; }

var User = _models2.default.User;
var Log = _models2.default.Log;

function splitName(name) {
  var parts = String(name || '').trim().split(/\s+/);
  return { firstname: parts[0] || 'Guest', lastname: parts.slice(1).join(' ') || 'User' };
}

function readCredentials(req) {
  var email = String(req.body.email || '').trim().toLowerCase();
  var password = String(req.body.password || '');
  var name = String(req.body.name || '').trim();
  return { email: email, password: password, name: name };
}
//# sourceMappingURL=auth.js.map