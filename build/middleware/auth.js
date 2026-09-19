'use strict';

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.requireAuth = requireAuth;
exports.requireAdmin = requireAdmin;
exports.actorEmail = actorEmail;

var _passport = require('passport');

var _passport2 = _interopRequireDefault(_passport);

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

function requireAuth(req, res, next) {
  _passport2.default.authenticate('jwt', { session: false }, function (err, user) {
    if (err) return res.status(500).json({ msg: 'Auth error' });
    var account = Array.isArray(user) ? user[0] : user;
    if (!account) return res.status(401).json({ msg: 'Please sign in' });
    req.account = account.dataValues ? account : account;
    next();
  })(req, res, next);
}

function requireAdmin(req, res, next) {
  requireAuth(req, res, function () {
    var role = req.account.role || req.account.dataValues && req.account.dataValues.role;
    if (role !== 'admin') return res.status(403).json({ msg: 'Admin only' });
    next();
  });
}

function actorEmail(req) {
  var account = req.account;
  if (!account) return 'system';
  return account.email || account.dataValues && account.dataValues.email || 'desk';
}
//# sourceMappingURL=auth.js.map