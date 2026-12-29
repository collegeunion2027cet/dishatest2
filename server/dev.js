import { spawn } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const isWin = process.platform === 'win32'

const backend = spawn('node', ['server/index.js'], {
  cwd: rootDir,
  stdio: 'inherit',
  env: { ...process.env, PORT: process.env.PORT || '3001' },
})

const viteCmd = isWin ? 'npx.cmd' : 'npx'
const frontend = spawn(viteCmd, ['vite'], {
  cwd: rootDir,
  stdio: 'inherit',
  shell: isWin,
})

function shutdown(code = 0) {
  if (!backend.killed) backend.kill()
  if (!frontend.killed) frontend.kill()
  process.exit(code)
}

backend.on('exit', (code) => {
  if (code && code !== 0) shutdown(code)
})
frontend.on('exit', (code) => {
  shutdown(code ?? 0)
})

process.on('SIGINT', () => shutdown(0))
process.on('SIGTERM', () => shutdown(0))
