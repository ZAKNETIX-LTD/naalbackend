import passport from 'passport'

export function requireAuth(req, res, next) {
  passport.authenticate('jwt', { session: false }, (err, user) => {
    if (err) return res.status(500).json({ msg: 'Auth error' })
    const account = Array.isArray(user) ? user[0] : user
    if (!account) return res.status(401).json({ msg: 'Please sign in' })
    req.account = account.dataValues ? account : account
    next()
  })(req, res, next)
}

export function requireAdmin(req, res, next) {
  requireAuth(req, res, () => {
    const role = req.account.role || (req.account.dataValues && req.account.dataValues.role)
    if (role !== 'admin') return res.status(403).json({ msg: 'Admin only' })
    next()
  })
}

export function actorEmail(req) {
  const account = req.account
  if (!account) return 'system'
  return account.email || (account.dataValues && account.dataValues.email) || 'desk'
}
