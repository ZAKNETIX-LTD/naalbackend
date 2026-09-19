'use strict';

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.Op = undefined;

var _extends = Object.assign || function (target) { for (var i = 1; i < arguments.length; i++) { var source = arguments[i]; for (var key in source) { if (Object.prototype.hasOwnProperty.call(source, key)) { target[key] = source[key]; } } } return target; };

exports.nid = nid;
exports.jwtSecret = jwtSecret;
exports.signUser = signUser;
exports.displayName = displayName;
exports.parseJson = parseJson;
exports.listParams = listParams;
exports.like = like;
exports.publicUser = publicUser;
exports.mapBooking = mapBooking;
exports.mapPackage = mapPackage;

var _jsonwebtoken = require('jsonwebtoken');

var _jsonwebtoken2 = _interopRequireDefault(_jsonwebtoken);

var _sequelize = require('sequelize');

var _sequelize2 = _interopRequireDefault(_sequelize);

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

function _defineProperty(obj, key, value) { if (key in obj) { Object.defineProperty(obj, key, { value: value, enumerable: true, configurable: true, writable: true }); } else { obj[key] = value; } return obj; }

var Op = exports.Op = _sequelize2.default.Op;

function nid(prefix) {
  return prefix + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function jwtSecret() {
  return process.env.JWT_SECRET || 'naall-desk-secret';
}

function signUser(user) {
  var payload = { id: user.id, email: user.email, role: user.role };
  return _jsonwebtoken2.default.sign(payload, jwtSecret(), { expiresIn: '7d' });
}

function displayName(user) {
  var name = ((user.firstname || '') + ' ' + (user.lastname || '')).trim();
  return name || user.username || user.email;
}

function parseJson(value, fallback) {
  if (value == null || value === '') return fallback;
  if (typeof value !== 'string') return value;
  try {
    return JSON.parse(value);
  } catch (err) {
    return fallback;
  }
}

function listParams(req) {
  var defaultSort = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : 'createdAt';

  var page = Math.max(1, parseInt(req.query.page, 10) || 1);
  var pageSize = Math.min(100, Math.max(5, parseInt(req.query.pageSize, 10) || 10));
  var q = String(req.query.q || '').trim();
  var sort = String(req.query.sort || defaultSort).replace(/[^a-zA-Z0-9_]/g, '') || defaultSort;
  var dir = req.query.dir === 'asc' ? 'ASC' : 'DESC';
  return { page: page, pageSize: pageSize, q: q, sort: sort, dir: dir, offset: (page - 1) * pageSize };
}

function like(q, fields) {
  if (!q) return undefined;
  return _defineProperty({}, Op.or, fields.map(function (field) {
    return _defineProperty({}, field, _defineProperty({}, Op.like, '%' + q + '%'));
  }));
}

function publicUser(user) {
  return {
    id: String(user.id),
    name: displayName(user),
    email: user.email,
    role: user.role === 'admin' ? 'admin' : 'user'
  };
}

function mapBooking(row) {
  var json = row.toJSON ? row.toJSON() : row;
  var fareTotal = Number(json.fareTotal || json.amount || 0);
  var amountPaid = Number(json.amountPaid || 0);
  return _extends({}, json, {
    ticketNumbers: parseJson(json.ticketNumbers, []),
    passengers: parseJson(json.passengers, []),
    holdAndFly: Boolean(json.holdAndFly),
    fareTotal: fareTotal,
    amountPaid: amountPaid,
    balanceDue: Number(json.balanceDue > 0 ? json.balanceDue : Math.max(0, fareTotal - amountPaid)),
    refundStatus: json.refundStatus || 'none',
    lastSyncedAt: json.lastSyncedAt || json.updatedAt,
    createdAt: json.createdAt
  });
}

function mapPackage(row) {
  var json = row.toJSON ? row.toJSON() : row;
  return _extends({}, json, {
    includes: parseJson(json.includes, []),
    origins: parseJson(json.origins, ['LOS', 'ABV', 'KAN', 'PHC']),
    flightsIncluded: Boolean(json.flightsIncluded),
    active: Boolean(json.active),
    recommended: Boolean(json.recommended)
  });
}
//# sourceMappingURL=helpers.js.map