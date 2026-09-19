'use strict';

var _auth = require('../controllers/auth');

var _auth2 = require('../middleware/auth');

module.exports = function (app) {
  app.post('/api/auth/login', _auth.login);
  app.post('/api/auth/register', _auth.register);
  app.get('/api/auth/me', _auth2.requireAuth, _auth.me);
};
//# sourceMappingURL=auth.js.map