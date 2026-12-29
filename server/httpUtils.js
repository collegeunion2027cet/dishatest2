import { db } from './db.js'

export function sendJson(res, statusCode, data, headers = {}) {
  const body = JSON.stringify(data)
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...headers,
  })
  res.end(body)
}

export function sendError(res, statusCode, message) {
  sendJson(res, statusCode, { error: message })
}

export function readJsonBody(req, maxBytes = 1024 * 64) {
  return new Promise((resolve, reject) => {
    let size = 0
    const chunks = []

    req.on('data', (chunk) => {
      size += chunk.length
      if (size > maxBytes) {
        reject(new Error('Payload too large'))
        req.destroy()
        return
      }
      chunks.push(chunk)
    })

    req.on('end', () => {
      if (chunks.length === 0) {
        resolve({})
        return
      }
      try {
        const raw = Buffer.concat(chunks).toString('utf8')
        resolve(JSON.parse(raw))
      } catch {
        reject(new Error('Invalid JSON body'))
      }
    })

    req.on('error', (err) => reject(err))
  })
}

export function findEventByIdOrSlug(identifier) {
  const raw = decodeURIComponent(String(identifier || '')).trim()
  if (!raw) return null
  if (/^\d+$/.test(raw)) {
    return db.prepare('SELECT * FROM events WHERE id = ?').get(Number(raw))
  }
  return db.prepare('SELECT * FROM events WHERE slug = ?').get(raw)
}
