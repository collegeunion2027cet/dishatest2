import { CATEGORIES, db } from '../db.js'
import { findEventByIdOrSlug, readJsonBody, sendError, sendJson } from '../httpUtils.js'

function escapeCsvCell(value) {
  const str = String(value ?? '')
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}

function getEventRegistrations(eventId) {
  return db
    .prepare(
      `
      SELECT
        reg.id AS registration_id,
        reg.created_at AS registered_at,
        u.id AS user_id,
        u.name,
        u.email,
        u.mobile,
        u.department
      FROM registrations reg
      JOIN users u ON u.id = reg.user_id
      WHERE reg.event_id = ?
      ORDER BY reg.created_at ASC, reg.id ASC
    `,
    )
    .all(eventId)
}

function getEventResults(eventId) {
  return db
    .prepare(
      `
      SELECT
        res.position,
        res.points,
        res.announced_at,
        u.id AS user_id,
        u.name,
        u.email,
        u.department
      FROM results res
      JOIN users u ON u.id = res.user_id
      WHERE res.event_id = ?
      ORDER BY res.position ASC
    `,
    )
    .all(eventId)
}

export async function handleAdminRoutes(req, res, pathname) {
  if (pathname === '/api/admin/events' && req.method === 'GET') {
    const events = db
      .prepare(
        `
        SELECT
          e.*,
          (SELECT COUNT(*) FROM registrations reg WHERE reg.event_id = e.id) AS registration_count,
          (SELECT COUNT(*) FROM results res WHERE res.event_id = e.id) AS results_count
        FROM events e
        ORDER BY e.id ASC
      `,
      )
      .all()

    return sendJson(res, 200, {
      categories: CATEGORIES,
      events: events.map((ev) => ({
        id: ev.id,
        slug: ev.slug,
        title: ev.title,
        category: ev.category,
        image_url: ev.image_url,
        venue: ev.venue,
        event_date: ev.event_date,
        participation_type: ev.participation_type,
        registration_count: ev.registration_count,
        results_announced: ev.results_count > 0,
        results_count: ev.results_count,
      })),
    })
  }

  const csvMatch = pathname.match(/^\/api\/admin\/events\/([^/]+)\/registrations\.csv$/)
  if (csvMatch && req.method === 'GET') {
    const event = findEventByIdOrSlug(csvMatch[1])
    if (!event) return sendError(res, 404, 'Event not found.')

    const registrations = getEventRegistrations(event.id)
    const header = ['Sl No', 'Name', 'Email', 'Mobile', 'Department', 'Registered At']
    const lines = [header.map(escapeCsvCell).join(',')]

    registrations.forEach((row, index) => {
      lines.push(
        [
          index + 1,
          row.name,
          row.email,
          row.mobile,
          row.department,
          row.registered_at,
        ]
          .map(escapeCsvCell)
          .join(','),
      )
    })

    const csvContent = lines.join('\r\n') + '\r\n'
    res.writeHead(200, {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${event.slug}-registrations.csv"`,
      'Cache-Control': 'no-store',
    })
    res.end(csvContent)
    return true
  }

  const resultsMatch = pathname.match(/^\/api\/admin\/events\/([^/]+)\/results$/)
  if (resultsMatch && req.method === 'POST') {
    const event = findEventByIdOrSlug(resultsMatch[1])
    if (!event) return sendError(res, 404, 'Event not found.')

    let body
    try {
      body = await readJsonBody(req)
    } catch (err) {
      return sendError(res, 400, err.message)
    }

    const placements = [
      { position: 1, userId: body.firstUserId ? Number(body.firstUserId) : null, points: event.points_first },
      { position: 2, userId: body.secondUserId ? Number(body.secondUserId) : null, points: event.points_second },
      { position: 3, userId: body.thirdUserId ? Number(body.thirdUserId) : null, points: event.points_third },
    ].filter((p) => p.userId !== null && !Number.isNaN(p.userId))

    if (placements.length === 0) {
      return sendError(res, 400, 'Select at least a 1st place winner to announce results.')
    }

    const firstSelected = placements.some((p) => p.position === 1)
    if (!firstSelected) {
      return sendError(res, 400, '1st place winner must be selected.')
    }

    const uniqueUserIds = new Set(placements.map((p) => p.userId))
    if (uniqueUserIds.size !== placements.length) {
      return sendError(res, 400, 'The same student cannot hold multiple positions in one event.')
    }

    for (const p of placements) {
      const reg = db
        .prepare('SELECT id FROM registrations WHERE event_id = ? AND user_id = ?')
        .get(event.id, p.userId)
      if (!reg) {
        return sendError(
          res,
          400,
          'All selected winners must be registered participants of this event.',
        )
      }
    }

    db.exec('BEGIN')
    try {
      db.prepare('DELETE FROM results WHERE event_id = ?').run(event.id)
      const insert = db.prepare(
        'INSERT INTO results (event_id, position, user_id, points) VALUES (?, ?, ?, ?)',
      )
      for (const p of placements) {
        insert.run(event.id, p.position, p.userId, p.points)
      }
      db.exec('COMMIT')
    } catch (err) {
      db.exec('ROLLBACK')
      throw err
    }

    return sendJson(res, 200, {
      ok: true,
      results: getEventResults(event.id),
    })
  }

  if (resultsMatch && req.method === 'DELETE') {
    const event = findEventByIdOrSlug(resultsMatch[1])
    if (!event) return sendError(res, 404, 'Event not found.')

    db.prepare('DELETE FROM results WHERE event_id = ?').run(event.id)
    return sendJson(res, 200, { ok: true, results: [] })
  }

  const detailMatch = pathname.match(/^\/api\/admin\/events\/([^/]+)$/)
  if (detailMatch && req.method === 'GET') {
    const event = findEventByIdOrSlug(detailMatch[1])
    if (!event) return sendError(res, 404, 'Event not found.')

    const registrations = getEventRegistrations(event.id)
    const results = getEventResults(event.id)

    return sendJson(res, 200, {
      event: {
        id: event.id,
        slug: event.slug,
        title: event.title,
        category: event.category,
        image_url: event.image_url,
        summary: event.summary,
        venue: event.venue,
        event_date: event.event_date,
        participation_type: event.participation_type,
        points: {
          first: event.points_first,
          second: event.points_second,
          third: event.points_third,
        },
      },
      registrations,
      results,
    })
  }

  return false
}
