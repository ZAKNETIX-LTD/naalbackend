require('dotenv').config()

import express from 'express'
import passport from 'passport'
import bodyParser from 'body-parser'
import cors from 'cors'
import models from './models'
import { seedDesk } from './seed'

const app = express()

app.use(bodyParser.json({ limit: '8mb' }))
app.use(cors())
app.use(express.static(__dirname + '/public'))

const port = process.env.PORT || 34567

app.use(passport.initialize())
require('./config/passport')(passport)

app.get('/', (req, res) => res.send('NAALL API'))
app.get('/api/health', (req, res) => res.json({ ok: true, service: 'naal-backend' }))

require('./routes/auth.js')(app)
require('./routes/public.js')(app)
require('./routes/amadeus.js')(app)
require('./routes/admin.js')(app)
require('./routes/user.js')(app)

models.sequelize.sync({ alter: true }).then(() => {
  seedDesk()
    .then(() => console.log('Desk ready'))
    .catch((err) => console.error('Seed failed', err))
})

const server = app.listen(port, '0.0.0.0', () => {
  const listenPort = server.address().port
  console.log('App listening at http://0.0.0.0:%s (LAN reachable)', listenPort)
})
