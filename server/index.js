import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { sendError, sendJson } from './httpUtils.js'
import { handleAdminRoutes } from './routes/admin.js'
import { handleAuthRoutes } from './routes/auth.js'
import { handleEventRoutes } from './routes/events.js'
import { handleLeaderboardRoutes } from './routes/leaderboard.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DIST_DIR = path.resolve(__dirname, '..', 'dist')

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.json': 'application/json; charset=utf-8',
  '.ico': 'image/x-icon',
}

function serveStaticFile(res, filePath) {
  const ext = path.extname(filePath).toLowerCase()
  const contentType = MIME_TYPES[ext] || 'application/octet-stream'
  const stream = fs.createReadStream(filePath)
  res.writeHead(200, { 'Content-Type': contentType })
  stream.pipe(res)
  stream.on('error', () => {
    if (!res.headersSent) sendError(res, 500, 'Failed to read file')
  })
}

async function routeRequest(req, res) {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`)
  const pathname = url.pathname

  if (pathname === '/api/health' && req.method === 'GET') {
    return sendJson(res, 200, { ok: true, service: 'disha-27-backend' })
  }

  if (pathname.startsWith('/api/')) {
    const handled =
      (await handleAuthRoutes(req, res, pathname)) !== false ||
      (await handleEventRoutes(req, res, pathname)) !== false ||
      (await handleLeaderboardRoutes(req, res, pathname)) !== false ||
      (await handleAdminRoutes(req, res, pathname)) !== false

    if (!handled && !res.writableEnded) {
      return sendError(res, 404, 'API route not found.')
    }
    return
  }

  // Production static serving from dist/ if built
  if (fs.existsSync(DIST_DIR)) {
    const safePath = path.normalize(pathname).replace(/^(\.\.[/\\])+/, '')
    const candidate = path.join(DIST_DIR, safePath)
    if (
      safePath !== '/' &&
      safePath !== '\\' &&
      candidate.startsWith(DIST_DIR) &&
      fs.existsSync(candidate) &&
      fs.statSync(candidate).isFile()
    ) {
      return serveStaticFile(res, candidate)
    }

    if (pathname === '/admin' || pathname.startsWith('/admin/')) {
      const adminHtml = path.join(DIST_DIR, 'admin.html')
      if (fs.existsSync(adminHtml)) return serveStaticFile(res, adminHtml)
    }

    const indexHtml = path.join(DIST_DIR, 'index.html')
    if (fs.existsSync(indexHtml)) return serveStaticFile(res, indexHtml)
  }

  return sendError(
    res,
    404,
    'Frontend build not found. Run Vite dev server or npm run build.',
  )
}

export function createAppServer() {
  return http.createServer((req, res) => {
    routeRequest(req, res).catch((err) => {
      console.error('[server error]', err)
      if (!res.headersSent) {
        sendError(res, 500, 'Internal server error.')
      } else if (!res.writableEnded) {
        res.end()
      }
    })
  })
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)

if (isDirectRun) {
  const PORT = Number(process.env.PORT || 3001)
  const server = createAppServer()
  server.listen(PORT, () => {
    console.log(`Disha '27 backend listening on http://localhost:${PORT}`)
  })
}
