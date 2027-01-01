import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Music2,
  Play,
  RotateCcw,
} from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'

const LANES = [
  { key: 'left', label: 'D', color: '#22D3EE', freq: 261.63, Icon: ArrowLeft },
  { key: 'down', label: 'F', color: '#FF5DA2', freq: 329.63, Icon: ArrowDown },
  { key: 'up', label: 'J', color: '#FFD447', freq: 392.0, Icon: ArrowUp },
  { key: 'right', label: 'K', color: '#A3E635', freq: 523.25, Icon: ArrowRight },
]

const W = 520
const H = 300
const HIT_Y = 248
const LANE_W = 84
const START_X = (W - LANE_W * 4) / 2
const DURATION_SEC = 45

function playSynthTone(ctxRef, freq, type = 'triangle', dur = 0.14) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return
    if (!ctxRef.current) ctxRef.current = new AudioCtx()
    if (ctxRef.current.state === 'suspended') ctxRef.current.resume()

    const ctx = ctxRef.current
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq, ctx.currentTime)
    gain.gain.setValueAtTime(0.16, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start()
    osc.stop(ctx.currentTime + dur)
  } catch {
    // Ignore autoplay-blocked audio
  }
}

export default function PixelRhythmGame() {
  const canvasRef = useRef(null)
  const audioRef = useRef(null)
  const stateRef = useRef({
    notes: [],
    nextSpawn: 0,
    score: 0,
    combo: 0,
    bestCombo: 0,
    timeLeft: DURATION_SEC,
    flash: [0, 0, 0, 0],
    judge: { text: '', color: '#ffd447', ttl: 0 },
  })

  const [phase, setPhase] = useState('idle') // idle | playing | over
  const [hud, setHud] = useState({ score: 0, combo: 0, bestCombo: 0, timeLeft: DURATION_SEC })

  const resetAndStart = useCallback(() => {
    stateRef.current = {
      notes: [],
      nextSpawn: 0.25,
      score: 0,
      combo: 0,
      bestCombo: 0,
      timeLeft: DURATION_SEC,
      flash: [0, 0, 0, 0],
      judge: { text: '', color: '#ffd447', ttl: 0 },
    }
    setHud({ score: 0, combo: 0, bestCombo: 0, timeLeft: DURATION_SEC })
    setPhase('playing')
  }, [])

  const triggerLane = useCallback(
    (laneIdx) => {
      if (phase !== 'playing') return
      const s = stateRef.current
      s.flash[laneIdx] = 1

      // Find closest unhit note in this lane near HIT_Y
      let bestIdx = -1
      let bestDist = 48
      for (let i = 0; i < s.notes.length; i++) {
        const n = s.notes[i]
        if (n.lane !== laneIdx || n.hit) continue
        const dist = Math.abs(n.y - HIT_Y)
        if (dist < bestDist) {
          bestDist = dist
          bestIdx = i
        }
      }

      if (bestIdx !== -1) {
        s.notes[bestIdx].hit = true
        const isPerfect = bestDist <= 18
        s.combo += 1
        s.bestCombo = Math.max(s.bestCombo, s.combo)
        const mult = Math.min(4, 1 + Math.floor(s.combo / 5))
        const pts = (isPerfect ? 100 : 60) * mult
        s.score += pts
        s.judge = {
          text: isPerfect ? `PERFECT +${pts}` : `GREAT +${pts}`,
          color: isPerfect ? '#a3e635' : '#22d3ee',
          ttl: 0.45,
        }
        playSynthTone(audioRef, LANES[laneIdx].freq, 'triangle', 0.16)
      } else {
        s.combo = 0
        s.judge = { text: 'MISS', color: '#ff4b3e', ttl: 0.3 }
        playSynthTone(audioRef, 110, 'sawtooth', 0.08)
      }

      setHud({
        score: s.score,
        combo: s.combo,
        bestCombo: s.bestCombo,
        timeLeft: Math.ceil(s.timeLeft),
      })
    },
    [phase],
  )

  useEffect(() => {
    const onKeyDown = (e) => {
      if (phase !== 'playing') return
      const k = e.key.toLowerCase()
      let lane = -1
      if (k === 'arrowleft' || k === 'd') lane = 0
      else if (k === 'arrowdown' || k === 'f') lane = 1
      else if (k === 'arrowup' || k === 'j') lane = 2
      else if (k === 'arrowright' || k === 'k') lane = 3

      if (lane !== -1) {
        e.preventDefault()
        triggerLane(lane)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [phase, triggerLane])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')

    const drawArrow = (x, y, laneIdx, color, outline = false) => {
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate([Math.PI, Math.PI / 2, -Math.PI / 2, 0][laneIdx])
      ctx.fillStyle = outline ? '#0a0f24' : color
      ctx.strokeStyle = color
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.moveTo(15, 0)
      ctx.lineTo(-4, -14)
      ctx.lineTo(-4, -6)
      ctx.lineTo(-15, -6)
      ctx.lineTo(-15, 6)
      ctx.lineTo(-4, 6)
      ctx.lineTo(-4, 14)
      ctx.closePath()
      ctx.fill()
      if (outline) ctx.stroke()
      ctx.restore()
    }

    const drawFrame = () => {
      const s = stateRef.current
      ctx.fillStyle = '#04060d'
      ctx.fillRect(0, 0, W, H)

      // Subtle scanlines
      ctx.fillStyle = 'rgba(255,255,255,0.025)'
      for (let y = 0; y < H; y += 6) {
        ctx.fillRect(0, y, W, 2)
      }

      // Lanes & receptors
      for (let i = 0; i < 4; i++) {
        const lx = START_X + i * LANE_W
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.02)' : 'rgba(255,255,255,0.04)'
        ctx.fillRect(lx + 2, 0, LANE_W - 4, H)

        if (s.flash[i] > 0) {
          ctx.fillStyle = `${LANES[i].color}33`
          ctx.fillRect(lx + 2, 0, LANE_W - 4, H)
        }

        // Hit zone bar
        ctx.fillStyle = 'rgba(255,255,255,0.06)'
        ctx.fillRect(lx + 4, HIT_Y - 18, LANE_W - 8, 36)
        drawArrow(lx + LANE_W / 2, HIT_Y, i, LANES[i].color, true)
      }

      // Notes
      for (const n of s.notes) {
        if (n.hit) continue
        const cx = START_X + n.lane * LANE_W + LANE_W / 2
        drawArrow(cx, n.y, n.lane, LANES[n.lane].color, false)
      }

      // Judgment feedback
      if (s.judge.ttl > 0 && s.judge.text) {
        ctx.font = 'bold 14px "Press Start 2P", monospace'
        ctx.textAlign = 'center'
        ctx.fillStyle = '#000'
        ctx.fillText(s.judge.text, W / 2 + 2, 122)
        ctx.fillStyle = s.judge.color
        ctx.fillText(s.judge.text, W / 2, 120)
      }
    }

    if (phase !== 'playing') {
      drawFrame()
      return
    }

    let rafId = null
    let lastTs = performance.now()
    let hudAccum = 0

    const step = (ts) => {
      const dt = Math.min(0.05, (ts - lastTs) / 1000)
      lastTs = ts
      const s = stateRef.current

      s.timeLeft = Math.max(0, s.timeLeft - dt)
      s.nextSpawn -= dt
      if (s.nextSpawn <= 0 && s.timeLeft > 1.2) {
        const lane = Math.floor(Math.random() * 4)
        s.notes.push({ lane, y: -20, hit: false })
        s.nextSpawn = Math.max(0.28, 0.56 - (DURATION_SEC - s.timeLeft) * 0.005)
      }

      const speed = 175 + (DURATION_SEC - s.timeLeft) * 1.8
      for (const n of s.notes) {
        if (n.hit) continue
        n.y += speed * dt
        if (n.y > HIT_Y + 42) {
          n.hit = true
          s.combo = 0
          s.judge = { text: 'MISS', color: '#ff4b3e', ttl: 0.25 }
        }
      }
      s.notes = s.notes.filter((n) => !n.hit && n.y < H + 30)

      for (let i = 0; i < 4; i++) {
        s.flash[i] = Math.max(0, s.flash[i] - dt * 6)
      }
      if (s.judge.ttl > 0) s.judge.ttl -= dt

      hudAccum += dt
      if (hudAccum >= 0.2) {
        hudAccum = 0
        setHud({
          score: s.score,
          combo: s.combo,
          bestCombo: s.bestCombo,
          timeLeft: Math.ceil(s.timeLeft),
        })
      }

      drawFrame()

      if (s.timeLeft <= 0) {
        setPhase('over')
        setHud({
          score: s.score,
          combo: s.combo,
          bestCombo: s.bestCombo,
          timeLeft: 0,
        })
        return
      }
      rafId = requestAnimationFrame(step)
    }

    rafId = requestAnimationFrame(step)
    return () => cancelAnimationFrame(rafId)
  }, [phase])

  return (
    <div className="arcade-box panel">
      <div className="scoreboard pixel" style={{ borderColor: '#ff5da2' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '.4rem' }}>
          <Music2 size={15} aria-hidden="true" /> DANCE BEAT
        </span>
        <span style={{ color: 'var(--yellow)' }}>SCORE: {hud.score}</span>
        <span style={{ color: 'var(--green)' }}>COMBO: x{hud.combo}</span>
        <span style={{ color: 'var(--cyan)' }}>TIME: {hud.timeLeft}s</span>
      </div>

      <div className="rhythm-stage">
        <canvas
          ref={canvasRef}
          width={W}
          height={H}
          className="rhythm-canvas"
          aria-label="Dance rhythm arcade game"
        />
        {phase !== 'playing' && (
          <div className="arcade-overlay">
            <p className="pixel" style={{ fontSize: '1.05rem', color: '#ff5da2', marginBottom: '.55rem' }}>
              {phase === 'idle' ? 'PIXEL DANCE FLOOR' : 'STAGE COMPLETE!'}
            </p>
            <p style={{ marginBottom: '1rem', color: '#d7dbf0' }}>
              {phase === 'idle'
                ? 'Hit arrows (D F J K / Arrow keys / Tap pads) on the beat!'
                : `Final Score: ${hud.score} · Best Streak: ${hud.bestCombo}`}
            </p>
            <button type="button" className="btn btn-yellow" onClick={resetAndStart}>
              {phase === 'idle' ? <Play size={16} aria-hidden="true" /> : <RotateCcw size={16} aria-hidden="true" />}
              {phase === 'idle' ? 'Start Beat' : 'Dance Again'}
            </button>
          </div>
        )}
      </div>

      <div className="rhythm-pads">
        {LANES.map((lane, idx) => {
          const IconComp = lane.Icon
          return (
            <button
              key={lane.key}
              type="button"
              className="rhythm-pad"
              style={{ '--pad-color': lane.color }}
              onPointerDown={() => triggerLane(idx)}
              aria-label={`Hit ${lane.key} lane (${lane.label})`}
            >
              <IconComp size={20} aria-hidden="true" />
              <span className="pixel">{lane.label}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
