import { Strategy as JwtStrategy, ExtractJwt } from 'passport-jwt'
import models from '../models'
import { jwtSecret } from '../utils/helpers'

const Users = models.User

const opts = {
  jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
  secretOrKey: jwtSecret(),
}

module.exports = (passport) => {
  passport.use(
    new JwtStrategy(opts, (jwt_payload, done) => {
      Users.findByPk(jwt_payload.id)
        .then((user) => {
          if (user) return done(null, user)
          return done(null, false)
        })
        .catch((err) => done(err, false))
    }),
  )
}
