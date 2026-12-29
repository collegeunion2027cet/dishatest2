import {
  buildClearSessionCookie,
  buildSessionCookie,
  createSessionToken,
  getAuthenticatedUser,
  hashPassword,
  verifyPassword,
} from '../auth.js'
import { db } from '../db.js'
import { readJsonBody, sendError, sendJson } from '../httpUtils.js'

function getUserProfilePayload(user) {
  const pointsRow = db
    .prepare('SELECT COALESCE(SUM(points), 0) AS total_points FROM results WHERE user_id = ?')
    .get(user.id)

  const registrations = db
    .prepare(
      `
      SELECT
        r.id AS registration_id,
        r.created_at AS registered_at,
        e.id AS event_id,
        e.slug,
        e.title,
        e.category,
        e.venue,
        e.event_date,
        res.position AS result_position,
        res.points AS result_points
      FROM registrations r
      JOIN events e ON e.id = r.event_id
      LEFT JOIN results res ON res.event_id = e.id AND res.user_id = r.user_id
      WHERE r.user_id = ?
      ORDER BY r.created_at DESC
    `,
    )
    .all(user.id)

  return {
    user: {
      ...user,
      total_points: pointsRow?.total_points ?? 0,
    },
    registrations,
  }
}

export async function handleAuthRoutes(req, res, pathname) {
  if (pathname === '/api/auth/signup' && req.method === 'POST') {
    let body
    try {
      body = await readJsonBody(req)
    } catch (err) {
      return sendError(res, 400, err.message)
    }

    const name = String(body.name || '').trim()
    const email = String(body.email || '').trim().toLowerCase()
    const mobile = String(body.mobile || '').trim()
    const department = String(body.department || '').trim().toUpperCase()
    const password = String(body.password || '')

    if (name.length < 2) {
      return sendError(res, 400, 'Please enter your full name.')
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return sendError(res, 400, 'Please enter a valid email address.')
    }
    if (!/^[+\d\s-]{8,15}$/.test(mobile)) {
      return sendError(res, 400, 'Please enter a valid mobile number.')
    }
    if (!department) {
      return sendError(res, 400, 'Please select your department.')
    }
    if (password.length < 6) {
      return sendError(res, 400, 'Password must be at least 6 characters.')
    }

    const existing = db
      .prepare('SELECT id FROM users WHERE email = ?')
      .get(email)
    if (existing) {
      return sendError(res, 409, 'An account with this email already exists.')
    }

    const passwordHash = hashPassword(password)
    const info = db
      .prepare(
        'INSERT INTO users (name, email, mobile, department, password_hash) VALUES (?, ?, ?, ?, ?)',
      )
      .run(name, email, mobile, department, passwordHash)

    const user = db
      .prepare(
        'SELECT id, name, email, mobile, department, created_at FROM users WHERE id = ?',
      )
      .get(info.lastInsertRowid)

    const token = createSessionToken(user.id)
    return sendJson(
      res,
      201,
      getUserProfilePayload(user),
      { 'Set-Cookie': buildSessionCookie(token) },
    )
  }

  if (pathname === '/api/auth/login' && req.method === 'POST') {
    let body
    try {
      body = await readJsonBody(req)
    } catch (err) {
      return sendError(res, 400, err.message)
    }

    const email = String(body.email || '').trim().toLowerCase()
    const password = String(body.password || '')

    if (!email || !password) {
      return sendError(res, 400, 'Email and password are required.')
    }

    const row = db
      .prepare('SELECT * FROM users WHERE email = ?')
      .get(email)

    if (!row || !verifyPassword(password, row.password_hash)) {
      return sendError(res, 401, 'Invalid email or password.')
    }

    const user = {
      id: row.id,
      name: row.name,
      email: row.email,
      mobile: row.mobile,
      department: row.department,
      created_at: row.created_at,
    }

    const token = createSessionToken(user.id)
    return sendJson(
      res,
      200,
      getUserProfilePayload(user),
      { 'Set-Cookie': buildSessionCookie(token) },
    )
  }

  if (pathname === '/api/auth/logout' && req.method === 'POST') {
    return sendJson(
      res,
      200,
      { ok: true },
      { 'Set-Cookie': buildClearSessionCookie() },
    )
  }

  if (pathname === '/api/auth/me' && req.method === 'GET') {
    const user = getAuthenticatedUser(req)
    if (!user) {
      return sendJson(res, 200, { user: null, registrations: [] })
    }
    return sendJson(res, 200, getUserProfilePayload(user))
  }

  return false
}
