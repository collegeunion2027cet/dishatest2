import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Gamepad2,
  Play,
  RotateCcw,
} from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'

const COLS = 22
const ROWS = 13
const CELL = 22
const W = COLS * CELL
const H = ROWS * CELL

const DIR_VECTORS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
}

const OPPOSITE = {
  up: 'down',
  down: 'up',
  left: 'right',
  right: 'left',
}

function randomFood(snake) {
  const occupied = new Set(snake.map((p) => `${p.x},${p.y}`))
  const free = []
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      if (!occupied.has(`${x},${y}`)) free.push({ x, y })
    }
  }
  return free[Math.floor(Math.random() * free.length)] || { x: 10, y: 6 }
}

function createInitialState() {
  const snake = [
    { x: 10, y: 6 },
    { x: 9, y: 6 },
    { x: 8, y: 6 },
  ]
  return {
    snake,
    dir: 'right',
    nextDir: 'right',
    food: randomFood(snake),
    score: 0,
  }
}

export default function PixelSnakeGame() {
  const canvasRef = useRef(null)
  const gameRef = useRef(createInitialState())
  const [phase, setPhase] = useState('idle') // idle | playing | over
  const [score, setScore] = useState(0)
  const [best, setBest] = useState(0)

  const startGame = useCallback(() => {
    const fresh = createInitialState()
    gameRef.current = fresh
    setScore(0)
    setPhase('playing')
  }, [])

  const queueDir = useCallback(
    (dir) => {
      if (phase !== 'playing') return
      const cur = gameRef.current.dir
      if (OPPOSITE[cur] === dir) return
      gameRef.current.nextDir = dir
    },
    [phase],
  )

  useEffect(() => {
    const onKeyDown = (e) => {
      if (phase !== 'playing') return
      const k = e.key.toLowerCase()
      let dir = null
      if (k === 'arrowup' || k === 'w') dir = 'up'
      else if (k === 'arrowdown' || k === 's') dir = 'down'
      else if (k === 'arrowleft' || k === 'a') dir = 'left'
      else if (k === 'arrowright' || k === 'd') dir = 'right'
      if (dir) {
        e.preventDefault()
        queueDir(dir)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [phase, queueDir])

  const draw = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const g = gameRef.current

    ctx.fillStyle = '#04060d'
    ctx.fillRect(0, 0, W, H)

    // Subtle pixel grid
    ctx.strokeStyle = 'rgba(199, 201, 232, 0.06)'
    ctx.lineWidth = 1
    for (let x = 0; x <= W; x += CELL) {
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, H)
      ctx.stroke()
    }
    for (let y = 0; y <= H; y += CELL) {
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(W, y)
      ctx.stroke()
    }

    // Food coin
    const fx = g.food.x * CELL + CELL / 2
    const fy = g.food.y * CELL + CELL / 2
    ctx.fillStyle = '#ffd447'
    ctx.fillRect(fx - 7, fy - 7, 14, 14)
    ctx.fillStyle = '#ffab0a'
    ctx.fillRect(fx - 3, fy - 4, 6, 8)

    // Snake segments
    g.snake.forEach((seg, idx) => {
      const px = seg.x * CELL + 2
      const py = seg.y * CELL + 2
      ctx.fillStyle = idx === 0 ? '#22d3ee' : idx % 2 ? '#a3e635' : '#65a30d'
      ctx.fillRect(px, py, CELL - 4, CELL - 4)
      if (idx === 0) {
        ctx.fillStyle = '#04060d'
        ctx.fillRect(px + 4, py + 4, 3, 3)
        ctx.fillRect(px + CELL - 11, py + 4, 3, 3)
      }
    })
  }, [])

  useEffect(() => {
    draw()
    if (phase !== 'playing') return undefined

    const timer = setInterval(() => {
      const g = gameRef.current
      g.dir = g.nextDir
      const v = DIR_VECTORS[g.dir]
      const head = {
        x: (g.snake[0].x + v.x + COLS) % COLS,
        y: (g.snake[0].y + v.y + ROWS) % ROWS,
      }

      const hitSelf = g.snake.some((p) => p.x === head.x && p.y === head.y)
      if (hitSelf) {
        setBest((b) => Math.max(b, g.score))
        setPhase('over')
        draw()
        return
      }

      const ate = head.x === g.food.x && head.y === g.food.y
      g.snake.unshift(head)
      if (ate) {
        g.score += 10
        g.food = randomFood(g.snake)
        setScore(g.score)
      } else {
        g.snake.pop()
      }
      draw()
    }, 115)

    return () => clearInterval(timer)
  }, [phase, draw])

  return (
    <div className="arcade-box panel">
      <div className="scoreboard pixel" style={{ borderColor: '#c7c9e8' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '.4rem' }}>
          <Gamepad2 size={15} aria-hidden="true" /> PIXEL SNAKE
        </span>
        <span style={{ color: 'var(--yellow)' }}>SCORE: {score}</span>
        <span style={{ color: 'var(--green)' }}>BEST: {Math.max(best, score)}</span>
      </div>

      <div className="rhythm-stage">
        <canvas
          ref={canvasRef}
          width={W}
          height={H}
          className="rhythm-canvas"
          aria-label="Pixel Snake arcade game"
        />
        {phase !== 'playing' && (
          <div className="arcade-overlay">
            <p className="pixel" style={{ fontSize: '1.05rem', color: '#22d3ee', marginBottom: '.55rem' }}>
              {phase === 'idle' ? 'ARCADE SNAKE' : 'GAME OVER!'}
            </p>
            <p style={{ marginBottom: '1rem', color: '#d7dbf0' }}>
              {phase === 'idle'
                ? 'Use Arrow keys, WASD, or D-Pad below to collect gold coins!'
                : `Final Score: ${score}`}
            </p>
            <button type="button" className="btn btn-yellow" onClick={startGame}>
              {phase === 'idle' ? <Play size={16} aria-hidden="true" /> : <RotateCcw size={16} aria-hidden="true" />}
              {phase === 'idle' ? 'Start Game' : 'Play Again'}
            </button>
          </div>
        )}
      </div>

      <div className="dpad-wrap">
        <div className="dpad" role="group" aria-label="Snake controls">
          <button type="button" className="btn btn-sm dpad-up" onClick={() => queueDir('up')} aria-label="Up">
            <ArrowUp size={16} />
          </button>
          <button type="button" className="btn btn-sm dpad-left" onClick={() => queueDir('left')} aria-label="Left">
            <ArrowLeft size={16} />
          </button>
          <button type="button" className="btn btn-sm dpad-down" onClick={() => queueDir('down')} aria-label="Down">
            <ArrowDown size={16} />
          </button>
          <button type="button" className="btn btn-sm dpad-right" onClick={() => queueDir('right')} aria-label="Right">
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  )
}
