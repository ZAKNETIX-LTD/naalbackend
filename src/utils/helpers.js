import jwt from 'jsonwebtoken'
import Sequelize from 'sequelize'

export const Op = Sequelize.Op

export function nid(prefix) {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`
}

export function jwtSecret() {
  return process.env.JWT_SECRET || 'naall-desk-secret'
}

export function signUser(user) {
  const payload = { id: user.id, email: user.email, role: user.role }
  return jwt.sign(payload, jwtSecret(), { expiresIn: '7d' })
}

export function displayName(user) {
  const name = `${user.firstname || ''} ${user.lastname || ''}`.trim()
  return name || user.username || user.email
}

export function parseJson(value, fallback) {
  if (value == null || value === '') return fallback
  if (typeof value !== 'string') return value
  try {
    return JSON.parse(value)
  } catch (err) {
    return fallback
  }
}

export function listParams(req, defaultSort = 'createdAt') {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1)
  const pageSize = Math.min(100, Math.max(5, parseInt(req.query.pageSize, 10) || 10))
  const q = String(req.query.q || '').trim()
  const sort = String(req.query.sort || defaultSort).replace(/[^a-zA-Z0-9_]/g, '') || defaultSort
  const dir = req.query.dir === 'asc' ? 'ASC' : 'DESC'
  return { page, pageSize, q, sort, dir, offset: (page - 1) * pageSize }
}

export function like(q, fields) {
  if (!q) return undefined
  return {
    [Op.or]: fields.map((field) => ({ [field]: { [Op.like]: `%${q}%` } })),
  }
}

export function publicUser(user) {
  return {
    id: String(user.id),
    name: displayName(user),
    firstName: user.firstname || '',
    lastName: user.lastname || '',
    email: user.email,
    phone: user.phone || '',
    role: user.role === 'admin' ? 'admin' : 'user',
  }
}

export function mapBooking(row) {
  const json = row.toJSON ? row.toJSON() : row
  const fareTotal = Number(json.fareTotal || json.amount || 0)
  const amountPaid = Number(json.amountPaid || 0)
  return {
    ...json,
    ticketNumbers: parseJson(json.ticketNumbers, []),
    passengers: parseJson(json.passengers, []),
    itinerary: parseJson(json.itinerary, []),
    holdAndFly: Boolean(json.holdAndFly),
    fareTotal,
    amountPaid,
    balanceDue: Number(json.balanceDue > 0 ? json.balanceDue : Math.max(0, fareTotal - amountPaid)),
    refundStatus: json.refundStatus || 'none',
    lastSyncedAt: json.lastSyncedAt || json.updatedAt,
    createdAt: json.createdAt,
  }
}

export function mapPackage(row) {
  const json = row.toJSON ? row.toJSON() : row
  return {
    ...json,
    includes: parseJson(json.includes, []),
    origins: parseJson(json.origins, ['LOS', 'ABV', 'KAN', 'PHC']),
    flightsIncluded: Boolean(json.flightsIncluded),
    active: Boolean(json.active),
    recommended: Boolean(json.recommended),
  }
}
