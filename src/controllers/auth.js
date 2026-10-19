import bcrypt from 'bcryptjs'
import db from '../models'
import { displayName, nid, publicUser, signUser } from '../utils/helpers'

const User = db.User
const Log = db.Log

function splitName(name) {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
  return { firstname: parts[0] || 'Guest', lastname: parts.slice(1).join(' ') || 'User' }
}

function readCredentials(req) {
  const email = String(req.body.email || '')
    .trim()
    .toLowerCase()
  const password = String(req.body.password || '')
  const confirmPassword = String(req.body.confirmPassword || req.body.passwordConfirm || '')
  const firstName = String(req.body.firstName || req.body.firstname || '').trim()
  const lastName = String(req.body.lastName || req.body.lastname || '').trim()
  const phone = String(req.body.phone || '')
    .trim()
    .replace(/\s+/g, ' ')
  const name = String(req.body.name || '').trim() || [firstName, lastName].filter(Boolean).join(' ')
  return { email, password, confirmPassword, firstName, lastName, phone, name }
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
    const { email, password, confirmPassword, firstName, lastName, phone, name } = readCredentials(req)

    let firstname = firstName
    let lastname = lastName
    if (!firstname && !lastname) {
      const split = splitName(name)
      firstname = split.firstname
      lastname = split.lastname
      if (!name) return res.status(400).json({ msg: 'First name and last name are required' })
    } else {
      if (!firstname) return res.status(400).json({ msg: 'First name is required' })
      if (!lastname) return res.status(400).json({ msg: 'Last name is required' })
    }

    if (!email || !password) {
      return res.status(400).json({ msg: 'Email and password are required' })
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ msg: 'Enter a valid email address' })
    }
    if (password.length < 8) {
      return res.status(400).json({ msg: 'Password must be at least 8 characters' })
    }
    if (confirmPassword && confirmPassword !== password) {
      return res.status(400).json({ msg: 'Passwords do not match' })
    }
    if (phone && phone.replace(/\D/g, '').length < 10) {
      return res.status(400).json({ msg: 'Enter a valid phone number' })
    }

    const existing = await User.findOne({ where: { email } })
    if (existing) return res.status(400).json({ msg: 'An account already exists for that email. Sign in instead.' })

    const hash = await bcrypt.hash(password, 10)
    const user = await User.create({
      firstname,
      lastname,
      username: email.split('@')[0],
      email,
      phone: phone || null,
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

/**
 * Play Store / web account deletion.
 * - With password: deletes the user immediately (non-admin).
 * - requestOnly: queues a desk enquiry for verified follow-up within 30 days.
 */
export async function deleteAccount(req, res) {
  try {
    const email = String(req.body.email || '')
      .trim()
      .toLowerCase()
    const password = String(req.body.password || '')
    const reason = String(req.body.reason || '').trim()
    const requestOnly = Boolean(req.body.requestOnly)

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ msg: 'Enter a valid account email' })
    }

    const user = await User.findOne({ where: { email } })

    if (requestOnly) {
      await db.Enquiry.create({
        id: nid('enq'),
        name: user ? displayName(user) : email,
        email,
        phone: (user && user.phone) || '',
        travellers: 1,
        packageId: '',
        packageName: 'Account deletion',
        message: reason
          ? `Account deletion request.\n\n${reason}`
          : 'Account deletion request from Play Store / website form.',
        visaUploaded: false,
        status: 'pending',
      })
      await Log.create({
        id: nid('lg'),
        type: 'admin',
        severity: 'info',
        message: `Account deletion requested for ${email}.`,
        actor: email,
      })
      return res.json({
        ok: true,
        mode: 'request',
        msg: 'Deletion request received. We will complete it within 30 days.',
      })
    }

    if (!password) return res.status(400).json({ msg: 'Password is required to delete now' })
    if (!user) return res.status(404).json({ msg: 'No account for that email.' })
    if (user.role === 'admin') {
      return res.status(403).json({ msg: 'Admin accounts cannot be deleted from this form.' })
    }

    const ok = await bcrypt.compare(password, user.password)
    if (!ok) return res.status(400).json({ msg: 'Password is not correct' })

    const userId = user.id
    await user.destroy()
    await Log.create({
      id: nid('lg'),
      type: 'admin',
      severity: 'info',
      message: `Account ${email} (id ${userId}) deleted via web form.${reason ? ` Reason: ${reason}` : ''}`,
      actor: email,
    })

    return res.json({
      ok: true,
      mode: 'deleted',
      msg: 'Your account has been deleted.',
    })
  } catch (err) {
    return res.status(500).json({ msg: err.message || 'Could not delete account' })
  }
}
