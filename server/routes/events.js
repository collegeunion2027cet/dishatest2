import { getAuthenticatedUser } from '../auth.js'
import { CATEGORIES, db } from '../db.js'
import { findEventByIdOrSlug, sendError, sendJson } from '../httpUtils.js'

function getResultsForEvent(eventId) {
  return db
    .prepare(
      `
      SELECT
        r.position,
        r.points,
        r.announced_at,
        u.id AS user_id,
        u.name,
        u.department
      FROM results r
      JOIN users u ON u.id = r.user_id
      WHERE r.event_id = ?
      ORDER BY r.position ASC
    `,
    )
    .all(eventId)
}

function serializeEvent(row, registeredIds = new Set(), resultsMap = new Map()) {
  const results = resultsMap.get(row.id) || []
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    category: row.category,
    image_url: row.image_url,
    summary: row.summary,
    description: row.description,
    rules: JSON.parse(row.rules_json),
    venue: row.venue,
    event_date: row.event_date,
    participation_type: row.participation_type,
    points: {
      first: row.points_first,
      second: row.points_second,
      third: row.points_third,
    },
    is_registered: registeredIds.has(row.id),
    results,
  }
}

export async function handleEventRoutes(req, res, pathname) {
  if (pathname === '/api/events' && req.method === 'GET') {
    const user = getAuthenticatedUser(req)
    const rows = db.prepare('SELECT * FROM events ORDER BY id ASC').all()

    const registeredIds = new Set()
    if (user) {
      const regRows = db
        .prepare('SELECT event_id FROM registrations WHERE user_id = ?')
        .all(user.id)
      for (const r of regRows) registeredIds.add(r.event_id)
    }

    const allResults = db
      .prepare(
        `
        SELECT
          r.event_id,
          r.position,
          r.points,
          r.announced_at,
          u.id AS user_id,
          u.name,
          u.department
        FROM results r
        JOIN users u ON u.id = r.user_id
        ORDER BY r.event_id ASC, r.position ASC
      `,
      )
      .all()

    const resultsMap = new Map()
    for (const r of allResults) {
      if (!resultsMap.has(r.event_id)) resultsMap.set(r.event_id, [])
      resultsMap.get(r.event_id).push({
        position: r.position,
        points: r.points,
        announced_at: r.announced_at,
        user_id: r.user_id,
        name: r.name,
        department: r.department,
      })
    }

    const events = rows.map((row) => serializeEvent(row, registeredIds, resultsMap))
    return sendJson(res, 200, { categories: CATEGORIES, events })
  }

  const detailMatch = pathname.match(/^\/api\/events\/([^/]+)$/)
  if (detailMatch && req.method === 'GET') {
    const event = findEventByIdOrSlug(detailMatch[1])
    if (!event) return sendError(res, 404, 'Event not found.')

    const user = getAuthenticatedUser(req)
    const registeredIds = new Set()
    let registrationRecord = null

    if (user) {
      registrationRecord = db
        .prepare(
          'SELECT id, created_at FROM registrations WHERE event_id = ? AND user_id = ?',
        )
        .get(event.id, user.id)
      if (registrationRecord) registeredIds.add(event.id)
    }

    const resultsMap = new Map([[event.id, getResultsForEvent(event.id)]])
    const countRow = db
      .prepare('SELECT COUNT(*) AS count FROM registrations WHERE event_id = ?')
      .get(event.id)

    return sendJson(res, 200, {
      event: {
        ...serializeEvent(event, registeredIds, resultsMap),
        registration_count: countRow?.count ?? 0,
        registered_at: registrationRecord?.created_at || null,
      },
    })
  }

  const registerMatch = pathname.match(/^\/api\/events\/([^/]+)\/register$/)
  if (registerMatch && req.method === 'POST') {
    const user = getAuthenticatedUser(req)
    if (!user) {
      return sendError(res, 401, 'Please login to register for an event.')
    }

    const event = findEventByIdOrSlug(registerMatch[1])
    if (!event) return sendError(res, 404, 'Event not found.')

    const existing = db
      .prepare('SELECT id, created_at FROM registrations WHERE event_id = ? AND user_id = ?')
      .get(event.id, user.id)

    if (existing) {
      return sendJson(res, 200, {
        ok: true,
        already_registered: true,
        registered_at: existing.created_at,
      })
    }

    db.prepare('INSERT INTO registrations (event_id, user_id) VALUES (?, ?)').run(
      event.id,
      user.id,
    )

    const inserted = db
      .prepare('SELECT created_at FROM registrations WHERE event_id = ? AND user_id = ?')
      .get(event.id, user.id)

    return sendJson(res, 201, {
      ok: true,
      already_registered: false,
      registered_at: inserted?.created_at || null,
    })
  }

  if (registerMatch && req.method === 'DELETE') {
    const user = getAuthenticatedUser(req)
    if (!user) {
      return sendError(res, 401, 'Authentication required.')
    }

    const event = findEventByIdOrSlug(registerMatch[1])
    if (!event) return sendError(res, 404, 'Event not found.')

    const hasResult = db
      .prepare('SELECT id FROM results WHERE event_id = ? AND user_id = ?')
      .get(event.id, user.id)
    if (hasResult) {
      return sendError(
        res,
        400,
        'Cannot cancel registration after winning results are announced.',
      )
    }

    db.prepare('DELETE FROM registrations WHERE event_id = ? AND user_id = ?').run(
      event.id,
      user.id,
    )

    return sendJson(res, 200, { ok: true })
  }

  return false
}
