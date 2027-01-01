import { useEffect, useRef, useState } from 'react'

const H = 100
const BEAT = 60000 / 112
const ROUNDS = 16

const MOVES = {
  left: { key: 'ArrowLeft', label: 'Moonwalk left', icon: '←' },
  right: { key: 'ArrowRight', label: 'Moonwalk right', icon: '→' },
  toe: { key: 'ArrowUp', label: 'Toe stand', icon: '↑' },
  kick: { key: 'ArrowDown', label: 'Kick', icon: '↓' },
  spin: { key: ' ', label: 'Spin', icon: '⟳' },
}

const MJ_PALETTE = {
  k: '#09090e', // jet black fedora, jacket, slacks, loafers
  g: '#526573', // slate shine on fedora brim, sleeve, shoes
  f: '#eab975', // warm skin tone
  w: '#f8fafc', // crisp white shirt, glove, socks
}

// Exact 30x50 pixel grid of Michael Jackson upper body (rows 0..38) + legs (39..49)
const MJ_UPPER = [
  '............kkkkk.............',
  '...........kkggggkkk..........',
  '..........kkkkkggkkkk.........',
  '......kkkkkkkkkkkkkkkk........',
  '....kkkkkkkkkkkkkgkkkgk.......',
  '...kkkkkkkkkkkkkkkggggk.......',
  '...kkkkkkkkkkkkkkkkkggk.......',
  '...kkkkkkkkkkkkkkkkkkgk.......',
  '....kkkkkkkkkkkkkkkkkggkk.....',
  '.....kkkkkkkkkkkkkkkgggggk....',
  '......kkkkkkkkkkkkkkggggggk...',
  '.......kkkkkkkkkkggggggggggk..',
  '.......kkfkkkfkkkkkggkgkkkkk..',
  '........kffkkfkkkfffkkkgggk...',
  '.......kkkkkffkfkffffffkkk....',
  '......kkk.kkffffffffff........',
  '.....kkk..kffffffffff.........',
  '....kkk.kkkkffffffff..........',
  '....kk.kkkkkfffk..............',
  '......kkkkkkffkk..............',
  '.....kkkkkkwkkkkk.............',
  '....kkkkkkkwwwkkk.............',
  '...kkkkkkkkwwwkkk.............',
  '..kkkkkkkkkwwwkkk.............',
  '.kkkgkkkkkwwwwkkkk............',
  'kkkggkkkkwwwwkkkkk............',
  'kkkgkkkkkwwwwkkkkk............',
  'kkgkkkkkwwwwwkkkkk............',
  'kkkkkkkkwwwwwkkkkk............',
  'wwwkkkkwwwwwwkkkkk............',
  'wwwkkkkwwwwwkkkkkk............',
  'wwwwkkwwwkkkkkkkk.............',
  'wwwwwkkkkkkkffkk..............',
  '.www.kkkkkkfffkkk.............',
  '..ww..kkkgkfffkkgk............',
  '.......kkgkkkkkkkgk...........',
  '.......kkkgkkkkkkkgk..........',
  '........kkkgkkkkkkgkk.........',
  '........kkkkgkkkkkkgkk........',
]

const MJ_LEGS_A = [
  '......kkkkkkgkk.kkkkgkk.......',
  '.....kkkkkkkkkk.kkkkkgkk......',
  '...wkkkkkkkkkk...kkkkkkww.....',
  '...wwkkkkkkk......kkkkwwww....',
  '...wwwwkkkk........kkwwwww....',
  '..kwwwwwww..........wwwkkkk...',
  '..kkkkkkkk..........kwkkkkgk..',
  '..kkkkkkggk.........kkkkkkggk.',
  '..kkkkkkkgkk........kkkkkkkggk',
  '.......kkkkk........kkkkkkkkkk',
  '.......kkkkkkkkkk.....kkkkkkkk',
]

const MJ_LEGS_B = [
  '.......kkkkkkgg..kkkkgk.......',
  '......kkkkkkkkk..kkkkgkk......',
  '.....wkkkkkkkk....kkkkkww.....',
  '....wwwkkkkkk......kkkkwww....',
  '....kwwwwkkk........kkwwwkk...',
  '...kkkkkkkk..........kwwwwkk..',
  '...kkkkkggkk.........kkkkkggk.',
  '...kkkkkkggkk.........kkkkggk.',
  '...kkkkkkkkkk.........kkkkggk.',
  '.......kkkkkk.........kkkkkkk.',
  '.......kkkkkkkkk.......kkkkkk.',
]

const MJ_LEGS_TOE = [
  '........kkkkkk...kkkkkk.......',
  '........kkkkkk...kkkkkk.......',
  '........kkkkkk...kkkkkk.......',
  '........kkkkkk...kkkkkk.......',
  '.........wwwww...wwwww........',
  '.........wwwww...wwwww........',
  '.........kkkkk...kkkkk........',
  '.........kkkgg...kkkgg........',
  '..........kkkk....kkkk........',
  '..........kkkk....kkkk........',
  '..........kkkk....kkkk........',
]

const MJ_LEGS_KICK = [
  '......kkkkkkgkkkkkkkkkk.......',
  '.....kkkkkkkkkkkkkkkkkkkww....',
  '....wkkkkkkkk....kkkkkwwwwkk..',
  '....wwkkkkkk.......kkkwwwkggk.',
  '...wwwkkkkk.........kkkkkgggk.',
  '..kkkkkkkk............kkkkkkk.',
  '..kkkkkkggk................... ',
  '..kkkkkkkgkk..................',
  '.......kkkkk..................',
  '.......kkkkkkkkkk.............',
  '.......kkkkkkkkkk.............',
]

function drawStage(ctx, w, beat, dancerX) {
  ctx.clearRect(0, 0, w, H)
  const sky = ctx.createLinearGradient(0, 0, 0, 68)
  sky.addColorStop(0, 'rgba(29, 18, 64, 0)')
  sky.addColorStop(0.38, 'rgba(29, 18, 64, 0.72)')
  sky.addColorStop(1, '#1d1240')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, w, 68)

  // Overhead spotlight tracking the dancer across wide canvas
  const spotX = Math.round(dancerX)
  const spot = ctx.createLinearGradient(0, 0, 0, 78)
  spot.addColorStop(0, 'rgba(255, 240, 190, 0)')
  spot.addColorStop(0.28, 'rgba(255, 240, 190, 0.14)')
  spot.addColorStop(1, 'rgba(255, 240, 190, 0.16)')
  ctx.fillStyle = spot
  ctx.beginPath()
  ctx.moveTo(spotX - 20, 0)
  ctx.lineTo(spotX + 20, 0)
  ctx.lineTo(spotX + 68, 78)
  ctx.lineTo(spotX - 68, 78)
  ctx.fill()

  // End-to-end perspective mirror-tile floor
  const tones = ['#0f6e78', '#f2e9d0']
  const ys = [68, 72, 77, 84, 92, 100]
  const mid = w / 2
  const maxCols = Math.ceil(w / 12) + 12
  const edge = (col, y) => mid + col * 18 * ((y - 50) / 28)
  for (let row = 0; row < ys.length - 1; row++) {
    for (let col = -maxCols; col < maxCols; col++) {
      const top = ys[row]
      const bottom = ys[row + 1]
      const glint = Math.abs(col * 3 + row * 5 + beat) % 11 === 0
      ctx.fillStyle = glint ? '#ffc93c' : tones[Math.abs(col + row) % 2]
      ctx.beginPath()
      ctx.moveTo(edge(col, top), top)
      ctx.lineTo(edge(col + 1, top), top)
      ctx.lineTo(edge(col + 1, bottom), bottom)
      ctx.lineTo(edge(col, bottom), bottom)
      ctx.fill()
    }
  }
  ctx.fillStyle = '#ff4f9a'
  ctx.fillRect(0, 66, w, 2)
}

function drawDancer(ctx, s, now) {
  const t = now - s.moveStart
  const move = s.move
  const step = Math.floor(t / 190) % 2
  const bob = move ? 0 : Math.floor(now / BEAT) % 2
  const lift = move === 'toe' ? 5 : 0
  const turn = move === 'spin' ? Math.cos((t / 600) * Math.PI * 4) : 1
  const face = s.facing

  let legs = MJ_LEGS_A
  if (move === 'left' || move === 'right') {
    legs = step === 0 ? MJ_LEGS_A : MJ_LEGS_B
  } else if (move === 'toe') {
    legs = MJ_LEGS_TOE
  } else if (move === 'kick') {
    legs = MJ_LEGS_KICK
  }

  const rows = [...MJ_UPPER, ...legs]
  const cx = Math.round(s.x)
  const feetY = 82 - lift + bob
  const topY = feetY - rows.length

  ctx.save()
  ctx.translate(cx, 0)
  ctx.scale(face * (Math.abs(turn) < 0.08 ? 0.08 : turn), 1)

  for (let y = 0; y < rows.length; y++) {
    const row = rows[y]
    for (let x = 0; x < row.length; x++) {
      const ch = row[x]
      const col = MJ_PALETTE[ch]
      if (!col) continue
      ctx.fillStyle = col
      ctx.fillRect(x - 15, topY + y, 1, 1)
    }
  }

  ctx.restore()
}

let sprite = null
let shade = null

function drawOutlined(ctx, w, s, now) {
  if (!sprite) {
    sprite = document.createElement('canvas')
    shade = document.createElement('canvas')
  }
  if (sprite.width !== w || sprite.height !== H) {
    sprite.width = shade.width = w
    sprite.height = shade.height = H
  }
  const a = sprite.getContext('2d')
  const b = shade.getContext('2d')
  a.clearRect(0, 0, w, H)
  drawDancer(a, s, now)

  b.globalCompositeOperation = 'source-over'
  b.clearRect(0, 0, w, H)
  b.drawImage(sprite, 0, 0)
  b.globalCompositeOperation = 'source-in'
  b.fillStyle = 'rgba(123, 92, 255, 0.55)'
  b.fillRect(0, 0, w, H)

  ctx.fillStyle = 'rgba(0,0,0,0.45)'
  ctx.fillRect(Math.round(s.x) - 13, 81, 26, 3)
  for (const [dx, dy] of [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ]) {
    ctx.drawImage(shade, dx, dy)
  }
  ctx.drawImage(sprite, 0, 0)
}

export default function MoonwalkGame() {
  const canvasRef = useRef(null)
  const audioRef = useRef(null)
  const game = useRef({
    x: 160,
    w: 320,
    facing: 1,
    move: null,
    moveStart: 0,
    playing: false,
    start: 0,
    beat: -1,
    round: -1,
    target: null,
    hit: false,
    score: 0,
    combo: 0,
  })
  const [hud, setHud] = useState({
    score: 0,
    combo: 0,
    round: 0,
    target: null,
    message: 'Try the moves, then press Start.',
    playing: false,
  })

  const show = (message) => {
    const g = game.current
    setHud({
      score: g.score,
      combo: g.combo,
      round: g.round + 1,
      target: g.playing && !g.hit ? g.target : null,
      message,
      playing: g.playing,
    })
  }

  const tone = (freq, length, type, volume) => {
    const a = audioRef.current
    if (!a) return
    const osc = a.createOscillator()
    const gain = a.createGain()
    osc.type = type
    osc.frequency.value = freq
    gain.gain.setValueAtTime(volume, a.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, a.currentTime + length)
    osc.connect(gain).connect(a.destination)
    osc.start()
    osc.stop(a.currentTime + length)
  }

  const dance = (name) => {
    const g = game.current
    g.move = name
    g.moveStart = performance.now()
    if (name === 'left') g.facing = 1
    if (name === 'right') g.facing = -1

    if (!g.playing || g.hit) return
    g.hit = true
    if (name === g.target) {
      g.combo += 1
      g.score += 100 * g.combo
      show('Nailed it!')
    } else {
      g.combo = 0
      show('Wrong move.')
    }
  }

  const start = () => {
    audioRef.current ??= new (
      window.AudioContext || window.webkitAudioContext
    )()
    audioRef.current.resume()
    Object.assign(game.current, {
      playing: true,
      start: performance.now(),
      beat: -1,
      round: -1,
      target: null,
      hit: true,
      score: 0,
      combo: 0,
      x: game.current.w / 2,
    })
    show('Get ready…')
  }

  useEffect(() => {
    const el = canvasRef.current
    const ctx = el.getContext('2d')
    let frame
    let last = performance.now()

    const syncSize = () => {
      if (!el.clientWidth || !el.clientHeight) return
      const nextW = Math.max(160, Math.round((el.clientWidth / el.clientHeight) * H))
      if (el.width !== nextW || el.height !== H) {
        const prevW = game.current.w || nextW
        el.width = nextW
        el.height = H
        game.current.x = (game.current.x / prevW) * nextW
        game.current.w = nextW
      }
    }

    const ro = new ResizeObserver(syncSize)
    ro.observe(el)
    syncSize()

    const loop = (now) => {
      const g = game.current
      const dt = now - last
      last = now
      const beat = Math.floor(Math.max(0, now - g.start) / BEAT)

      if (g.playing && beat !== g.beat) {
        g.beat = beat
        tone(
          beat % 2 ? 190 : 65,
          0.15,
          beat % 2 ? 'square' : 'sine',
          beat % 2 ? 0.08 : 0.4,
        )
        tone([110, 110, 131, 147][beat % 4], 0.3, 'triangle', 0.15)

        if (beat >= 4 && beat % 4 === 0) {
          const missed = g.round >= 0 && !g.hit
          if (missed) g.combo = 0
          g.round += 1
          if (g.round >= ROUNDS) {
            g.playing = false
            g.round = ROUNDS - 1
            show(`Show over! Final score: ${g.score}`)
          } else {
            const names = Object.keys(MOVES)
            g.target = names[Math.floor(Math.random() * names.length)]
            g.hit = false
            show(missed ? 'Missed one. Next move:' : 'Do this move:')
          }
        }
      }

      if (g.move === 'left') g.x = Math.max(22, g.x - dt * 0.045)
      if (g.move === 'right') g.x = Math.min(g.w - 22, g.x + dt * 0.045)
      if (g.move && now - g.moveStart > 900) g.move = null

      const cw = el.width || g.w
      drawStage(ctx, cw, Math.floor(now / BEAT), g.x)
      drawOutlined(ctx, cw, g, now)
      frame = requestAnimationFrame(loop)
    }
    frame = requestAnimationFrame(loop)

    const onKey = (e) => {
      const name = Object.keys(MOVES).find((n) => MOVES[n].key === e.key)
      if (!name) return
      e.preventDefault()
      if (!e.repeat) dance(name)
    }
    window.addEventListener('keydown', onKey)

    return () => {
      ro.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener('keydown', onKey)
    }
  }, [])

  return (
    <div className="mw">
      <style>{`
        .mw { width:100vw; margin-inline:calc(50% - 50vw);
              background:linear-gradient(180deg, transparent 0%, rgba(18,10,43,0.72) 84px, rgba(18,10,43,0.92) 70%, rgba(6,4,16,0.42) 90%, transparent 100%);
              color:#fff4d6; padding:0 0 36px;
              font-family:var(--body), monospace; text-align:center; box-sizing:border-box; }
        .mw canvas { display:block; width:100%; height:clamp(250px, 46vh, 420px);
                     image-rendering:pixelated; background:transparent;
                     -webkit-mask-image:linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.68) 14%, #000 32%, #000 84%, rgba(0,0,0,0.52) 95%, transparent 100%);
                     mask-image:linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.68) 14%, #000 32%, #000 84%, rgba(0,0,0,0.52) 95%, transparent 100%); }
        .mw-controls { padding:6px 14px 0; }
        .mw p { font-size:20px; min-height:28px; margin:8px 0 12px; }
        .mw-moves { display:flex; flex-wrap:wrap; justify-content:center; gap:8px; }
        .mw button { font:inherit; font-size:18px; padding:10px 16px; cursor:pointer; touch-action:manipulation;
                     background:#33235e; color:#fff4d6; border:3px solid #7b5cff; }
        .mw button:focus-visible { outline:3px solid #33d6c8; }
        .mw .start { background:#ff4f9a; color:#120a2b; border-color:#ff4f9a; font-weight:700; margin-top:12px; }
        @media (max-width: 640px) {
          .mw { padding:0 0 24px; }
          .mw canvas { height:clamp(205px, 34vh, 270px); }
          .mw-controls { padding:4px 12px 0; }
          .mw p { font-size:16px; min-height:22px; margin:6px 0 10px; }
          .mw-moves { display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:8px; max-width:420px; margin:0 auto; }
          .mw-moves button { width:100%; min-height:44px; font-size:15px; padding:8px 10px; }
          .mw-moves button:last-child { grid-column:1 / -1; }
          .mw .start { width:100%; max-width:420px; min-height:46px; font-size:16px; margin-top:10px; }
        }
      `}</style>

      <canvas
        ref={canvasRef}
        width={320}
        height={H}
        aria-label="Pixel dancer on a lit stage"
      />
      <div className="mw-controls">
        <p aria-live="polite">
          {hud.message}{' '}
          {hud.target && (
            <strong>
              {MOVES[hud.target].icon} {MOVES[hud.target].label}
            </strong>
          )}
        </p>
        <div className="mw-moves">
          {Object.entries(MOVES).map(([name, m]) => (
            <button
              key={name}
              type="button"
              onClick={(e) => {
                e.currentTarget.blur()
                dance(name)
              }}
            >
              {m.icon} {m.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="start"
          onClick={(e) => {
            e.currentTarget.blur()
            start()
          }}
        >
          {hud.playing ? 'Restart' : 'Start the show'}
        </button>
      </div>
    </div>
  )
}
