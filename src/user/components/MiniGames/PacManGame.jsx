import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Play,
  RotateCcw,
} from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'

// 21 cols x 9 rows large-object widescreen rectangular maze
// # = wall, . = pellet, o = power pellet, ' ' = empty/ghost house/tunnel
const BASE_MAZE = [
  '#####################',
  '#o....#.......#....o#',
  '#.##..#.#####.#..##.#',
  '#...................#',
  '  .#.##.#   #.##.#.  ',
  '#....#..#####..#....#',
  '#......... .........#',
  '#o.#..#..###..#..#.o#',
  '#####################',
]

const COLS = BASE_MAZE[0].length
const ROWS = BASE_MAZE.length

const DIRS = {
  up: { x: 0, y: -1, angle: -Math.PI / 2 },
  down: { x: 0, y: 1, angle: Math.PI / 2 },
  left: { x: -1, y: 0, angle: Math.PI },
  right: { x: 1, y: 0, angle: 0 },
}

const GHOST_COLORS = ['#ff4b3e', '#22d3ee', '#ff5da2']

function createInitialState() {
  const grid = BASE_MAZE.map((row) => row.split(''))
  let pellets = 0
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (grid[r][c] === '.' || grid[r][c] === 'o') pellets++
    }
  }
  return {
    grid,
    pellets,
    score: 0,
    lives: 3,
    frightened: 0,
    tick: 0,
    pac: { x: 10, y: 6, dir: 'left', nextDir: 'left' },
    ghosts: [
      { x: 9, y: 4, dir: 'up', color: GHOST_COLORS[0], homeX: 9, homeY: 4 },
      { x: 10, y: 4, dir: 'up', color: GHOST_COLORS[1], homeX: 10, homeY: 4 },
      { x: 11, y: 4, dir: 'up', color: GHOST_COLORS[2], homeX: 11, homeY: 4 },
    ],
  }
}

function isWalkable(grid, x, y) {
  if (y < 0 || y >= ROWS) return false
  const wx = (x + COLS) % COLS
  return grid[y][wx] !== '#'
}

export default function PacManGame() {
  const stageRef = useRef(null)
  const canvasRef = useRef(null)
  const touchStartRef = useRef(null)
  const gameRef = useRef(createInitialState())
  const statusRef = useRef('idle') // idle | playing | won | over

  const [status, setStatus] = useState('idle')
  const [hud, setHud] = useState({
    score: 0,
    lives: 3,
    pellets: gameRef.current.pellets,
  })

  const syncHud = useCallback(() => {
    const g = gameRef.current
    setHud({ score: g.score, lives: g.lives, pellets: g.pellets })
  }, [])

  const draw = useCallback(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!ctx || !canvas.width || !canvas.height) return
    const g = gameRef.current

    const w = canvas.width
    const h = canvas.height
    const cellW = w / COLS
    const cellH = h / ROWS
    const unit = Math.min(cellW, cellH)

    ctx.fillStyle = '#04060d'
    ctx.fillRect(0, 0, w, h)

    // Draw maze walls and pellets filling 100% of the stage inside borders
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const ch = g.grid[r][c]
        const px = c * cellW
        const py = r * cellH
        if (ch === '#') {
          const pad = Math.max(2, Math.round(unit * 0.05))
          ctx.fillStyle = '#141c44'
          ctx.fillRect(px + pad, py + pad, cellW - pad * 2, cellH - pad * 2)
          ctx.strokeStyle = '#8b5cf6'
          ctx.lineWidth = Math.max(2, Math.round(unit * 0.06))
          ctx.strokeRect(
            px + pad * 2,
            py + pad * 2,
            cellW - pad * 4,
            cellH - pad * 4,
          )
        } else if (ch === '.') {
          const dotSize = Math.max(6, Math.round(unit * 0.22))
          ctx.fillStyle = '#f4f3ea'
          ctx.fillRect(
            Math.round(px + cellW / 2 - dotSize / 2),
            Math.round(py + cellH / 2 - dotSize / 2),
            dotSize,
            dotSize,
          )
        } else if (ch === 'o') {
          const pSize = Math.max(12, Math.round(unit * 0.42))
          const blink = Math.floor(g.tick / 2) % 2 === 0
          ctx.fillStyle = blink ? '#ffd447' : '#ffab0a'
          ctx.fillRect(
            Math.round(px + cellW / 2 - pSize / 2),
            Math.round(py + cellH / 2 - pSize / 2),
            pSize,
            pSize,
          )
        }
      }
    }

    // Draw Pac-Man
    const pacCx = g.pac.x * cellW + cellW / 2
    const pacCy = g.pac.y * cellH + cellH / 2
    const mouthOpen = g.tick % 2 === 0 ? 0.25 * Math.PI : 0.06 * Math.PI
    const baseAngle = DIRS[g.pac.dir].angle

    ctx.fillStyle = '#ffd447'
    ctx.beginPath()
    ctx.moveTo(pacCx, pacCy)
    ctx.arc(
      pacCx,
      pacCy,
      unit * 0.44,
      baseAngle + mouthOpen,
      baseAngle + Math.PI * 2 - mouthOpen,
    )
    ctx.closePath()
    ctx.fill()

    // Draw Ghosts
    for (const ghost of g.ghosts) {
      const size = Math.round(unit * 0.84)
      const gx = Math.round(ghost.x * cellW + (cellW - size) / 2)
      const gy = Math.round(ghost.y * cellH + (cellH - size) / 2)
      const scared = g.frightened > 0
      const flash = scared && g.frightened < 12 && g.tick % 2 === 0
      ctx.fillStyle = scared ? (flash ? '#f4f3ea' : '#3478f6') : ghost.color

      const skirtH = Math.max(4, Math.round(size * 0.14))
      const notchW = Math.max(4, Math.round(size * 0.22))
      ctx.fillRect(gx + notchW / 2, gy, size - notchW, size - skirtH)
      ctx.fillRect(gx, gy + skirtH, size, size - skirtH * 2)
      ctx.fillRect(gx, gy + size - skirtH, notchW, skirtH)
      ctx.fillRect(
        gx + Math.round(size / 2 - notchW / 2),
        gy + size - skirtH,
        notchW,
        skirtH,
      )
      ctx.fillRect(gx + size - notchW, gy + size - skirtH, notchW, skirtH)

      // Pixel eyes
      const eyeW = Math.max(4, Math.round(size * 0.22))
      const eyeY = gy + Math.round(size * 0.24)
      const pupilW = Math.max(2, Math.round(eyeW * 0.5))
      ctx.fillStyle = '#f4f3ea'
      ctx.fillRect(gx + Math.round(size * 0.18), eyeY, eyeW, eyeW)
      ctx.fillRect(gx + size - Math.round(size * 0.18) - eyeW, eyeY, eyeW, eyeW)
      ctx.fillStyle = scared ? '#ffd447' : '#04060d'
      ctx.fillRect(
        gx + Math.round(size * 0.18 + (eyeW - pupilW) / 2),
        eyeY + Math.round((eyeW - pupilW) / 2),
        pupilW,
        pupilW,
      )
      ctx.fillRect(
        gx + size - Math.round(size * 0.18) - eyeW + Math.round((eyeW - pupilW) / 2),
        eyeY + Math.round((eyeW - pupilW) / 2),
        pupilW,
        pupilW,
      )
    }
  }, [])

  // Keep canvas internal dimensions synced cleanly to the stage inside its borders
  useEffect(() => {
    const stage = stageRef.current
    const canvas = canvasRef.current
    if (!stage || !canvas) return

    const syncSize = () => {
      canvas.width = Math.max(300, stage.clientWidth)
      canvas.height = Math.max(200, stage.clientHeight)
      draw()
    }

    syncSize()
    const observer = new ResizeObserver(syncSize)
    observer.observe(stage)
    return () => observer.disconnect()
  }, [draw])

  const resetAndStart = useCallback(() => {
    gameRef.current = createInitialState()
    statusRef.current = 'playing'
    setStatus('playing')
    syncHud()
    draw()
  }, [draw, syncHud])

  const setDirection = useCallback((dir) => {
    if (statusRef.current !== 'playing') return
    gameRef.current.pac.nextDir = dir
  }, [])

  useEffect(() => {
    const onKeyDown = (e) => {
      if (statusRef.current !== 'playing') return
      const keyMap = {
        ArrowUp: 'up',
        w: 'up',
        W: 'up',
        ArrowDown: 'down',
        s: 'down',
        S: 'down',
        ArrowLeft: 'left',
        a: 'left',
        A: 'left',
        ArrowRight: 'right',
        d: 'right',
        D: 'right',
      }
      const next = keyMap[e.key]
      if (next) {
        e.preventDefault()
        gameRef.current.pac.nextDir = next
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  useEffect(() => {
    if (status !== 'playing') return

    const timer = setInterval(() => {
      const g = gameRef.current
      g.tick += 1
      if (g.frightened > 0) g.frightened -= 1

      // Move Pac-Man
      const nextVec = DIRS[g.pac.nextDir]
      if (isWalkable(g.grid, g.pac.x + nextVec.x, g.pac.y + nextVec.y)) {
        g.pac.dir = g.pac.nextDir
      }
      const curVec = DIRS[g.pac.dir]
      if (isWalkable(g.grid, g.pac.x + curVec.x, g.pac.y + curVec.y)) {
        g.pac.x = (g.pac.x + curVec.x + COLS) % COLS
        g.pac.y += curVec.y
      }

      // Eat pellet
      const cell = g.grid[g.pac.y][g.pac.x]
      if (cell === '.' || cell === 'o') {
        g.grid[g.pac.y][g.pac.x] = ' '
        g.pellets -= 1
        g.score += cell === 'o' ? 50 : 10
        if (cell === 'o') g.frightened = 36
        if (g.pellets <= 0) {
          statusRef.current = 'won'
          setStatus('won')
          syncHud()
          draw()
          return
        }
      }

      const handleCollision = () => {
        for (const ghost of g.ghosts) {
          if (ghost.x === g.pac.x && ghost.y === g.pac.y) {
            if (g.frightened > 0) {
              g.score += 100
              ghost.x = ghost.homeX
              ghost.y = ghost.homeY
            } else {
              g.lives -= 1
              if (g.lives <= 0) {
                statusRef.current = 'over'
                setStatus('over')
              } else {
                g.pac = { x: 10, y: 6, dir: 'left', nextDir: 'left' }
                g.ghosts.forEach((gh) => {
                  gh.x = gh.homeX
                  gh.y = gh.homeY
                })
              }
              return true
            }
          }
        }
        return false
      }

      if (!handleCollision()) {
        if (g.frightened === 0 || g.tick % 2 === 0) {
          for (const ghost of g.ghosts) {
            const choices = Object.entries(DIRS).filter(([, vec]) =>
              isWalkable(g.grid, ghost.x + vec.x, ghost.y + vec.y),
            )
            const opposite = {
              up: 'down',
              down: 'up',
              left: 'right',
              right: 'left',
            }[ghost.dir]
            const nonReverse = choices.filter(([d]) => d !== opposite)
            const pool = nonReverse.length ? nonReverse : choices
            if (pool.length) {
              let chosen = pool[Math.floor(Math.random() * pool.length)]
              if (g.frightened === 0 && Math.random() < 0.55) {
                chosen = pool.reduce((best, item) => {
                  const bx = ghost.x + best[1].x - g.pac.x
                  const by = ghost.y + best[1].y - g.pac.y
                  const ix = ghost.x + item[1].x - g.pac.x
                  const iy = ghost.y + item[1].y - g.pac.y
                  return ix * ix + iy * iy < bx * bx + by * by ? item : best
                })
              }
              ghost.dir = chosen[0]
              ghost.x = (ghost.x + chosen[1].x + COLS) % COLS
              ghost.y += chosen[1].y
            }
          }
        }
        handleCollision()
      }

      syncHud()
      draw()
    }, 155)

    return () => clearInterval(timer)
  }, [status, draw, syncHud])

  return (
    <div className="arcade-wide">
      <div className="wrap center" style={{ marginBottom: '.8rem' }}>
        <div className="scoreboard pixel" role="status">
          <span>SCORE: {String(hud.score).padStart(4, '0')}</span>
          <span style={{ color: 'var(--yellow)' }}>
            LIVES: {'♥'.repeat(Math.max(0, hud.lives))}
          </span>
          <span style={{ color: 'var(--green)' }}>LEFT: {hud.pellets}</span>
        </div>
      </div>

      <div
        ref={stageRef}
        className="pacman-stage pacman-stage-wide"
        onTouchStart={(e) => {
          if (statusRef.current !== 'playing') return
          const t = e.touches[0]
          if (t) touchStartRef.current = { x: t.clientX, y: t.clientY }
        }}
        onTouchEnd={(e) => {
          if (statusRef.current !== 'playing' || !touchStartRef.current) return
          const t = e.changedTouches[0]
          if (!t) return
          const dx = t.clientX - touchStartRef.current.x
          const dy = t.clientY - touchStartRef.current.y
          touchStartRef.current = null
          if (Math.abs(dx) < 18 && Math.abs(dy) < 18) return
          if (Math.abs(dx) > Math.abs(dy)) {
            setDirection(dx > 0 ? 'right' : 'left')
          } else {
            setDirection(dy > 0 ? 'down' : 'up')
          }
        }}
      >
        <canvas ref={canvasRef} className="pacman-canvas pacman-canvas-wide" />
        {status !== 'playing' && (
          <div className="arcade-overlay">
            <p
              className="pixel"
              style={{ color: 'var(--yellow)', fontSize: '1.3rem' }}
            >
              {status === 'won'
                ? 'STAGE CLEAR!'
                : status === 'over'
                  ? 'GAME OVER'
                  : 'PAC-DISHA'}
            </p>
            <p style={{ margin: '0 0 1rem', color: 'var(--muted)' }}>
              {status === 'idle'
                ? 'Use Arrow Keys / WASD or the D-Pad below to eat every pellet.'
                : `Final Score: ${hud.score}`}
            </p>
            <button
              type="button"
              className="btn btn-yellow"
              onClick={resetAndStart}
            >
              {status === 'idle' ? (
                <>
                  <Play size={16} aria-hidden="true" /> INSERT COIN / START
                </>
              ) : (
                <>
                  <RotateCcw size={16} aria-hidden="true" /> PLAY AGAIN
                </>
              )}
            </button>
          </div>
        )}
      </div>

      <div className="dpad-wrap">
        <div className="dpad" aria-label="Pac-Man controls">
          <button
            type="button"
            className="btn btn-ghost btn-sm dpad-up"
            onClick={() => setDirection('up')}
            aria-label="Move up"
          >
            <ArrowUp size={16} />
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm dpad-left"
            onClick={() => setDirection('left')}
            aria-label="Move left"
          >
            <ArrowLeft size={16} />
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm dpad-down"
            onClick={() => setDirection('down')}
            aria-label="Move down"
          >
            <ArrowDown size={16} />
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm dpad-right"
            onClick={() => setDirection('right')}
            aria-label="Move right"
          >
            <ArrowRight size={16} />
          </button>
        </div>
        {status === 'playing' && (
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={resetAndStart}
          >
            <RotateCcw size={14} aria-hidden="true" /> Restart
          </button>
        )}
      </div>
    </div>
  )
}
