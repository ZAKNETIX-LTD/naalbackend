'use strict';

var _passportJwt = require('passport-jwt');

var _models = require('../models');

var _models2 = _interopRequireDefault(_models);

var _helpers = require('../utils/helpers');

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

var Users = _models2.default.User;

var opts = {
  jwtFromRequest: _passportJwt.ExtractJwt.fromAuthHeaderAsBearerToken(),
  secretOrKey: (0, _helpers.jwtSecret)()
};

module.exports = function (passport) {
  passport.use(new _passportJwt.Strategy(opts, function (jwt_payload, done) {
    Users.findByPk(jwt_payload.id).then(function (user) {
      if (user) return done(null, user);
      return done(null, false);
    }).catch(function (err) {
      return done(err, false);
    });
  }));
};
//# sourceMappingURL=passport.js.map