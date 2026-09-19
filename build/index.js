'use strict';

var _express = require('express');

var _express2 = _interopRequireDefault(_express);

var _passport = require('passport');

var _passport2 = _interopRequireDefault(_passport);

var _bodyParser = require('body-parser');

var _bodyParser2 = _interopRequireDefault(_bodyParser);

var _cors = require('cors');

var _cors2 = _interopRequireDefault(_cors);

var _models = require('./models');

var _models2 = _interopRequireDefault(_models);

var _seed = require('./seed');

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

var app = (0, _express2.default)();

app.use(_bodyParser2.default.json({ limit: '8mb' }));
app.use((0, _cors2.default)());
app.use(_express2.default.static(__dirname + '/public'));

var port = process.env.PORT || 34567;

app.use(_passport2.default.initialize());
require('./config/passport')(_passport2.default);

app.get('/', function (req, res) {
  return res.send('NAALL API');
});
app.get('/api/health', function (req, res) {
  return res.json({ ok: true, service: 'naal-backend' });
});

require('./routes/auth.js')(app);
require('./routes/public.js')(app);
require('./routes/admin.js')(app);
require('./routes/user.js')(app);

_models2.default.sequelize.sync({ alter: true }).then(function () {
  (0, _seed.seedDesk)().then(function () {
    return console.log('Desk ready');
  }).catch(function (err) {
    return console.error('Seed failed', err);
  });
});

var server = app.listen(port, function () {
  var host = server.address().address;
  var listenPort = server.address().port;
  console.log('App listening at http://%s:%s', host, listenPort);
});
//# sourceMappingURL=index.js.map