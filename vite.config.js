import path from 'node:path'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

function adminWindowRoutingPlugin() {
  const rewriteAdmin = (req, _res, next) => {
    const rawUrl = req.url || '/'
    const urlPath = rawUrl.split('?')[0]
    if (
      (urlPath === '/admin' || urlPath.startsWith('/admin/')) &&
      !path.extname(urlPath)
    ) {
      req.url = '/admin.html'
    }
    next()
  }

  return {
    name: 'disha-admin-window-routing',
    configureServer(server) {
      server.middlewares.use(rewriteAdmin)
    },
    configurePreviewServer(server) {
      server.middlewares.use(rewriteAdmin)
    },
  }
}

export default defineConfig({
  plugins: [react(), adminWindowRoutingPlugin()],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
  build: {
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, 'index.html'),
        admin: path.resolve(__dirname, 'admin.html'),
      },
    },
  },
})
