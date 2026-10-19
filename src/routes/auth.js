import { login, me, register, deleteAccount } from '../controllers/auth'
import { requireAuth } from '../middleware/auth'

module.exports = (app) => {
  app.post('/api/auth/login', login)
  app.post('/api/auth/register', register)
  app.get('/api/auth/me', requireAuth, me)
  app.post('/api/auth/delete-account', deleteAccount)
}
