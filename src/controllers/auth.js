import bcrypt from 'bcryptjs'
import db from '../models'
import { displayName, nid, publicUser, signUser } from '../utils/helpers'

const User = db.User
const Log = db.Log

function splitName(name) {
  const parts = String(name || '').trim().split(/\s+/)
  return { firstname: parts[0] || 'Guest', lastname: parts.slice(1).join(' ') || 'User' }
}

function readCredentials(req) {
  const email = String(req.body.email || '')
    .trim()
    .toLowerCase()
  const password = String(req.body.password || '')
  const name = String(req.body.name || '').trim()
  return { email, password, name }
}

async function issueSession(user) {
  const token = signUser(user)
  if (user.role === 'admin') {
    await Log.create({
      id: nid('lg'),
      type: 'login',
      severity: 'info',
      message: `${displayName(user)} signed in to Admin.`,
      actor: user.email,
    })
  }
  return { token, user: publicUser(user) }
}

export async function login(req, res) {
  try {
    const { email, password } = readCredentials(req)
    if (!email || !password) {
      return res.status(400).json({ msg: 'Email and password are required' })
    }

    const user = await User.findOne({ where: { email } })
    if (!user) return res.status(404).json({ msg: 'No account for that email.' })
    const ok = await bcrypt.compare(password, user.password)
    if (!ok) return res.status(400).json({ msg: 'Password is not correct' })
    return res.json(await issueSession(user))
  } catch (err) {
    return res.status(500).json({ msg: err.message || 'Login failed' })
  }
}

export async function register(req, res) {
  try {
    const { email, password, name } = readCredentials(req)
    if (!name) return res.status(400).json({ msg: 'Full name is required' })
    if (!email || !password) {
      return res.status(400).json({ msg: 'Email and password are required' })
    }
    if (password.length < 6) {
      return res.status(400).json({ msg: 'Password must be at least 6 characters' })
    }

    const existing = await User.findOne({ where: { email } })
    if (existing) return res.status(400).json({ msg: 'An account already exists for that email. Sign in instead.' })

    const { firstname, lastname } = splitName(name)
    const hash = await bcrypt.hash(password, 10)
    const user = await User.create({
      firstname,
      lastname,
      username: email.split('@')[0],
      email,
      password: hash,
      role: 'user',
    })
    return res.json(await issueSession(user))
  } catch (err) {
    return res.status(500).json({ msg: err.message || 'Could not create account' })
  }
}

export async function me(req, res) {
  const user = await User.findByPk(req.account.id)
  if (!user) return res.status(401).json({ msg: 'Session expired' })
  return res.json({ user: publicUser(user) })
}
