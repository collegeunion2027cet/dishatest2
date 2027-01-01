import {
  Footprints,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'

const W = 820
const H = 360
const FLOOR_Y = 278
const DURATION_SEC = 45
const BPM = 117
const BEAT_SEC = 60 / BPM

// Billie Jean inspired retro 8-bit bassline MIDI frequencies
const BASS_RIFF = [
  185.0, // F#3
  138.59, // C#3
  164.81, // E3
  185.0, // F#3
  164.81, // E3
  138.59, // C#3
  123.47, // B2
  138.59, // C#3
]

function playFunkAudio(ctxRef, kind, enabled) {
  if (!enabled) return
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return
    if (!ctxRef.current) ctxRef.current = new AudioCtx()
    if (ctxRef.current.state === 'suspended') ctxRef.current.resume()

    const ctx = ctxRef.current
    const now = ctx.currentTime

    if (kind.type === 'bass') {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sawtooth'
      osc.frequency.setValueAtTime(kind.freq, now)
      gain.gain.setValueAtTime(0.11, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now)
      osc.stop(now + 0.2)
    } else if (kind.type === 'step') {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'triangle'
      osc.frequency.setValueAtTime(kind.perfect ? 520 : 390, now)
      osc.frequency.exponentialRampToValueAtTime(kind.perfect ? 780 : 480, now + 0.08)
      gain.gain.setValueAtTime(0.14, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now)
      osc.stop(now + 0.12)
    } else if (kind.type === 'pose') {
      // Crisp 2-note "Hee-Hee" falsetto synth chime
      [659.25, 880.0].forEach((f, idx) => {
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.type = 'square'
        osc.frequency.setValueAtTime(f, now + idx * 0.09)
        gain.gain.setValueAtTime(0.1, now + idx * 0.09)
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.09 + 0.14)
        osc.connect(gain)
        gain.connect(ctx.destination)
        osc.start(now + idx * 0.09)
        osc.stop(now + idx * 0.09 + 0.15)
      })
    } else if (kind.type === 'miss') {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sawtooth'
      osc.frequency.setValueAtTime(140, now)
      osc.frequency.linearRampToValueAtTime(85, now + 0.12)
      gain.gain.setValueAtTime(0.1, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now)
      osc.stop(now + 0.14)
    }
  } catch {
    // Ignore autoplay restrictions
  }
}

/**
 * Draw crisp pixelated Michael Jackson sprite anchored at feet (cx, groundY)
 * facing right while gliding backward during Moonwalk!
 */
function drawPixelMJ(ctx, cx, groundY, frameIdx, specialPose, timeSec) {
  const p = 5 // pixel unit size
  ctx.save()
  ctx.translate(Math.round(cx), Math.round(groundY))

  if (specialPose === 'lean') {
    // Smooth Criminal iconic 45-degree anti-gravity forward lean!
    ctx.rotate(0.46)
  } else if (specialPose === 'toe') {
    // Tiptoe freeze raise
    ctx.translate(0, -p * 1.4)
  }

  const px = (x, y, w, h, color) => {
    ctx.fillStyle = color
    ctx.fillRect(Math.round(x * p), Math.round(y * p), Math.round(w * p), Math.round(h * p))
  }

  // Slight upper-body bounce
  const bob = specialPose === 'toe' ? 0 : frameIdx % 2 === 0 ? 0 : -0.4

  // --- LEGS, WHITE SOCKS & LOAFERS ---
  if (specialPose === 'toe') {
    // Both legs straight on tiptoes
    px(-2, -10, 2, 7, '#0d0d14')
    px(1, -10, 2, 7, '#0d0d14')
    px(-2, -3, 2, 2, '#f8fafc') // bright white socks
    px(1, -3, 2, 2, '#f8fafc')
    px(-2, -1, 3, 1.4, '#050507')
    px(1, -1, 3, 1.4, '#050507')
  } else if (specialPose === 'lean') {
    px(-1.5, -10, 2, 8, '#0d0d14')
    px(1, -10, 2, 8, '#0d0d14')
    px(-1.5, -2.2, 2, 1.2, '#f8fafc')
    px(1, -2.2, 2, 1.2, '#f8fafc')
    px(-1.5, -1, 3.2, 1.1, '#050507')
    px(1, -1, 3.2, 1.1, '#050507')
  } else {
    // 4-frame Moonwalk stride cycle (facing right, gliding left)
    const cycle = frameIdx % 4
    if (cycle === 0) {
      // Back leg planted, front heel raised on toe
      px(-3.5, -10, 2.2, 7.2, '#0d0d14')
      px(-3.5, -2.8, 2.2, 1.6, '#f8fafc') // left white sock
      px(-3.5, -1.2, 3.4, 1.2, '#050507') // flat loafer
      px(1.2, -10, 2.2, 6, '#141420')
      px(2.1, -4.5, 2, 2.2, '#f8fafc') // right raised sock
      px(2.6, -2.5, 2, 2.5, '#050507') // toe planted
    } else if (cycle === 1) {
      // Glide transition!
      px(-2, -10, 2.2, 7.2, '#0d0d14')
      px(-2, -2.8, 2.2, 1.6, '#f8fafc')
      px(-2, -1.2, 3.4, 1.2, '#050507')
      px(0.5, -10, 2.2, 7.2, '#141420')
      px(0.5, -2.8, 2.2, 1.6, '#f8fafc')
      px(0.5, -1.2, 3.4, 1.2, '#050507')
    } else if (cycle === 2) {
      // Front leg planted flat, back leg cocked up on toe!
      px(-4, -10, 2.2, 5.8, '#0d0d14')
      px(-4.5, -4.4, 2, 2.1, '#f8fafc')
      px(-4, -2.4, 2.2, 2.4, '#050507')
      px(1.4, -10, 2.2, 7.2, '#141420')
      px(1.4, -2.8, 2.2, 1.6, '#f8fafc')
      px(1.4, -1.2, 3.4, 1.2, '#050507')
    } else {
      // Reverse slide transition
      px(-2.8, -10, 2.2, 7.2, '#0d0d14')
      px(-2.8, -2.8, 2.2, 1.6, '#f8fafc')
      px(-2.8, -1.2, 3.4, 1.2, '#050507')
      px(1.2, -10, 2.2, 6.6, '#141420')
      px(1.4, -3.4, 2, 1.8, '#f8fafc')
      px(1.8, -1.6, 2.6, 1.6, '#050507')
    }
  }

  // --- TORSO: SEQUINED BLACK JACKET & WHITE TEE ---
  px(-2.5, -19 + bob, 5.4, 9.2, '#12121b') // jacket body
  px(-0.6, -18 + bob, 2.2, 7, '#f8fafc') // crisp white V-shirt inside
  // Silver/pink/gold sequin shimmer dots on jacket
  const sparkleOn = Math.floor(timeSec * 8) % 2 === 0
  px(-2.2, -17 + bob, 1, 1, sparkleOn ? '#e2e8f0' : '#ff5da2')
  px(2.1, -16 + bob, 1, 1, sparkleOn ? '#ffd447' : '#e2e8f0')
  px(-2.1, -13 + bob, 1, 1, '#94a3b8')
  px(2.0, -12 + bob, 1, 1, '#ff5da2')

  // --- ARMS & SIGNATURE WHITE RHINESTONE GLOVE ---
  if (specialPose === 'toe') {
    // One hand holding hat brim, other snapped to hip
    px(2.6, -21 + bob, 1.8, 5, '#12121b')
    px(2.8, -23.5 + bob, 2, 2, '#ffffff') // glove on hat!
    px(-4.5, -17 + bob, 2, 5, '#12121b')
  } else if (specialPose === 'lean') {
    px(-4.2, -17.5 + bob, 2, 6.5, '#12121b')
    px(2.4, -17 + bob, 2.2, 5.5, '#12121b')
    px(3.2, -12 + bob, 1.8, 1.8, '#ffffff')
  } else {
    const armSwing = frameIdx % 2 === 0 ? 1 : -1
    // Back arm
    px(-4.4 + armSwing * 0.6, -17.5 + bob, 2, 6, '#0d0d14')
    // Front sequined arm with white glove!
    px(2.5 - armSwing * 0.8, -18 + bob, 2.1, 5.6, '#171726')
    px(2.7 - armSwing * 0.8, -12.8 + bob, 2.1, 2.1, '#ffffff')
    // Glove twinkle
    if (sparkleOn) px(3.8 - armSwing * 0.8, -13.4 + bob, 0.9, 0.9, '#ffd447')
  }

  // --- HEAD, DARK CURLS & AVIATORS ---
  px(-2, -24.5 + bob, 4.4, 5.2, '#d89b6e') // face
  px(-2.8, -24.5 + bob, 1.6, 5.4, '#050507') // back hair / curl tail
  px(0.6, -22.5 + bob, 2, 1.1, '#050507') // dark shades

  // --- TILTED BLACK FEDORA WITH WHITE BAND ---
  px(-3.6, -25.2 + bob, 8.2, 1.2, '#050507') // wide fedora brim
  px(-2.2, -28.4 + bob, 5.2, 2.2, '#08080c') // fedora crown
  px(-2.2, -26.4 + bob, 5.2, 1.1, '#f8fafc') // signature white hatband!

  ctx.restore()
}

export default function PixelRhythmGame() {
  const canvasRef = useRef(null)
  const audioRef = useRef(null)
  const stateRef = useRef({
    mjX: W * 0.62,
    frameIdx: 0,
    lastStepSide: null, // 'left' | 'right'
    velX: 0,
    beatTimer: 0,
    beatCount: 0,
    poseActive: null, // 'lean' | 'toe' | null
    poseTimer: 0,
    posePromptTimer: 0,
    nextPromptIn: 4.5,
    score: 0,
    combo: 0,
    bestCombo: 0,
    distance: 0,
    timeLeft: DURATION_SEC,
    particles: [],
    tilesGlow: Array(14).fill(0),
    callout: { text: '', color: '#ffd447', ttl: 0 },
  })

  const [phase, setPhase] = useState('idle') // idle | playing | over
  const [soundOn, setSoundOn] = useState(true)
  const [posePromptActive, setPosePromptActive] = useState(false)
  const [hud, setHud] = useState({
    score: 0,
    combo: 0,
    bestCombo: 0,
    distance: 0,
    timeLeft: DURATION_SEC,
  })

  const spawnStardust = (x, y, count = 8, palette = ['#ff5da2', '#ffd447', '#ffffff', '#22d3ee']) => {
    const s = stateRef.current
    for (let i = 0; i < count; i++) {
      s.particles.push({
        x: x + (Math.random() - 0.5) * 26,
        y: y - Math.random() * 14,
        vx: 30 + Math.random() * 95,
        vy: -15 - Math.random() * 65,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.75,
        size: Math.random() > 0.4 ? 5 : 4,
        color: palette[Math.floor(Math.random() * palette.length)],
      })
    }
  }

  const resetAndStart = useCallback(() => {
    stateRef.current = {
      mjX: W * 0.65,
      frameIdx: 0,
      lastStepSide: null,
      velX: 0,
      beatTimer: 0,
      beatCount: 0,
      poseActive: null,
      poseTimer: 0,
      posePromptTimer: 0,
      nextPromptIn: 3.5,
      score: 0,
      combo: 0,
      bestCombo: 0,
      distance: 0,
      timeLeft: DURATION_SEC,
      particles: [],
      tilesGlow: Array(14).fill(0),
      callout: { text: 'MOONWALK!', color: '#ffd447', ttl: 0.8 },
    }
    setPosePromptActive(false)
    setHud({ score: 0, combo: 0, bestCombo: 0, distance: 0, timeLeft: DURATION_SEC })
    setPhase('playing')
  }, [])

  const stepMoonwalk = useCallback(
    (side) => {
      if (phase !== 'playing') return
      const s = stateRef.current

      // Measure beat accuracy (distance from nearest beat 0 or BEAT_SEC)
      const phaseDist = Math.min(s.beatTimer, BEAT_SEC - s.beatTimer)
      const onBeat = phaseDist <= BEAT_SEC * 0.36
      const alternated = s.lastStepSide !== side

      if (alternated) {
        s.lastStepSide = side
        s.frameIdx = (s.frameIdx + 1) % 4
        s.velX = onBeat ? -195 : -135
        s.combo += 1
        s.bestCombo = Math.max(s.bestCombo, s.combo)
        const mult = Math.min(4, 1 + Math.floor(s.combo / 6))
        const pts = (onBeat ? 100 : 55) * mult
        s.score += pts
        s.distance += onBeat ? 1.8 : 1.1
        s.callout = {
          text: onBeat ? `SMOOTH! +${pts}` : `GLIDE +${pts}`,
          color: onBeat ? '#ff5da2' : '#22d3ee',
          ttl: 0.45,
        }
        spawnStardust(s.mjX + 12, FLOOR_Y, onBeat ? 12 : 6)
        playFunkAudio(audioRef, { type: 'step', perfect: onBeat }, soundOn)
      } else {
        // Double stepping same foot causes tiny trip
        s.combo = 0
        s.velX = -35
        s.callout = { text: 'SWITCH FEET!', color: '#ff4b3e', ttl: 0.45 }
        playFunkAudio(audioRef, { type: 'miss' }, soundOn)
      }

      setHud({
        score: s.score,
        combo: s.combo,
        bestCombo: s.bestCombo,
        distance: Number(s.distance.toFixed(1)),
        timeLeft: Math.ceil(s.timeLeft),
      })
    },
    [phase, soundOn],
  )

  const triggerSignaturePose = useCallback(
    (poseType = 'lean') => {
      if (phase !== 'playing') return
      const s = stateRef.current
      s.poseActive = poseType
      s.poseTimer = 0.65

      if (s.posePromptTimer > 0) {
        s.posePromptTimer = 0
        setPosePromptActive(false)
        const bonus = 250 + Math.min(250, s.combo * 15)
        s.score += bonus
        s.combo += 2
        s.bestCombo = Math.max(s.bestCombo, s.combo)
        s.callout = { text: `HEE-HEE! +${bonus}`, color: '#ffd447', ttl: 0.75 }
        spawnStardust(s.mjX, FLOOR_Y - 30, 18, ['#ffd447', '#ffffff', '#ff5da2'])
        playFunkAudio(audioRef, { type: 'pose' }, soundOn)
      } else {
        s.score += 35
        s.callout = {
          text: poseType === 'toe' ? 'TIPTOE FREEZE!' : '45° LEAN!',
          color: '#ffd447',
          ttl: 0.45,
        }
        spawnStardust(s.mjX, FLOOR_Y - 20, 8)
        playFunkAudio(audioRef, { type: 'pose' }, soundOn)
      }

      setHud({
        score: s.score,
        combo: s.combo,
        bestCombo: s.bestCombo,
        distance: Number(s.distance.toFixed(1)),
        timeLeft: Math.ceil(s.timeLeft),
      })
    },
    [phase, soundOn],
  )

  useEffect(() => {
    const onKeyDown = (e) => {
      if (phase !== 'playing') return
      const k = e.key.toLowerCase()
      if (k === 'arrowleft' || k === 'a') {
        e.preventDefault()
        stepMoonwalk('left')
      } else if (k === 'arrowright' || k === 'd') {
        e.preventDefault()
        stepMoonwalk('right')
      } else if (k === 'arrowdown' || k === 's') {
        e.preventDefault()
        triggerSignaturePose('lean')
      } else if (k === 'arrowup' || k === 'w' || k === ' ') {
        e.preventDefault()
        triggerSignaturePose('toe')
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [phase, stepMoonwalk, triggerSignaturePose])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    let rafId = null
    let lastTs = performance.now()
    let hudAccum = 0

    const step = (ts) => {
      const dt = Math.min(0.05, (ts - lastTs) / 1000)
      lastTs = ts
      const s = stateRef.current
      const timeSec = ts / 1000

      if (phase === 'playing') {
        s.timeLeft = Math.max(0, s.timeLeft - dt)
        s.beatTimer += dt
        if (s.beatTimer >= BEAT_SEC) {
          s.beatTimer -= BEAT_SEC
          s.beatCount += 1
          const freq = BASS_RIFF[s.beatCount % BASS_RIFF.length]
          playFunkAudio(audioRef, { type: 'bass', freq }, soundOn)
        }

        // Pose prompt scheduling
        if (s.posePromptTimer > 0) {
          s.posePromptTimer = Math.max(0, s.posePromptTimer - dt)
          if (s.posePromptTimer === 0) setPosePromptActive(false)
        } else {
          s.nextPromptIn -= dt
          if (s.nextPromptIn <= 0 && s.timeLeft > 3) {
            s.posePromptTimer = 2.2
            s.nextPromptIn = 5.2
            setPosePromptActive(true)
          }
        }

        if (s.poseTimer > 0) {
          s.poseTimer = Math.max(0, s.poseTimer - dt)
          if (s.poseTimer === 0) s.poseActive = null
        }

        // Smooth backward moonwalk glide + wrap-around runway
        s.mjX += s.velX * dt
        s.velX *= Math.pow(0.08, dt)
        if (s.mjX < 75) s.mjX = W - 75
      } else {
        // Idle attract animation: MJ automatically glides smoothly!
        s.mjX -= 46 * dt
        if (s.mjX < 75) s.mjX = W - 75
        s.frameIdx = Math.floor(timeSec * 5) % 4
      }

      // Light up Billie Jean floor tile under MJ's feet
      const tileW = W / 14
      const activeTile = Math.max(0, Math.min(13, Math.floor(s.mjX / tileW)))
      s.tilesGlow[activeTile] = 1
      for (let i = 0; i < 14; i++) {
        s.tilesGlow[i] = Math.max(0, s.tilesGlow[i] - dt * 1.9)
      }

      // Particles update
      for (const pt of s.particles) {
        pt.x += pt.vx * dt
        pt.y += pt.vy * dt
        pt.vy += 120 * dt
        pt.life -= dt
      }
      s.particles = s.particles.filter((pt) => pt.life > 0)
      if (s.callout.ttl > 0) s.callout.ttl -= dt

      // --- RENDER ---
      const skyGrad = ctx.createLinearGradient(0, 0, 0, H)
      skyGrad.addColorStop(0, '#04020a')
      skyGrad.addColorStop(0.65, '#12071f')
      skyGrad.addColorStop(1, '#050308')
      ctx.fillStyle = skyGrad
      ctx.fillRect(0, 0, W, H)

      // Giant glowing retro pixel moon in background
      ctx.fillStyle = 'rgba(255, 212, 71, 0.12)'
      ctx.beginPath()
      ctx.arc(W * 0.16, 86, 56, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#fde68a'
      ctx.beginPath()
      ctx.arc(W * 0.16, 86, 36, 0, Math.PI * 2)
      ctx.fill()

      // Moving stage spotlight beam onto MJ
      const spotGrad = ctx.createRadialGradient(s.mjX, FLOOR_Y - 80, 12, s.mjX, FLOOR_Y - 40, 210)
      spotGrad.addColorStop(0, 'rgba(255, 93, 162, 0.24)')
      spotGrad.addColorStop(0.55, 'rgba(255, 212, 71, 0.10)')
      spotGrad.addColorStop(1, 'transparent')
      ctx.fillStyle = spotGrad
      ctx.beginPath()
      ctx.moveTo(s.mjX - 30, 0)
      ctx.lineTo(s.mjX + 30, 0)
      ctx.lineTo(s.mjX + 190, FLOOR_Y + 20)
      ctx.lineTo(s.mjX - 190, FLOOR_Y + 20)
      ctx.closePath()
      ctx.fill()

      // Pixel EQ skyline bars in background
      for (let b = 0; b < 24; b++) {
        const bx = b * (W / 24) + 6
        const beatWave = Math.abs(Math.sin(timeSec * 5.2 + b * 0.65))
        const bh = 16 + beatWave * (phase === 'playing' ? 58 : 28)
        ctx.fillStyle = b % 2 === 0 ? 'rgba(255, 93, 162, 0.2)' : 'rgba(34, 211, 238, 0.16)'
        ctx.fillRect(bx, FLOOR_Y - bh, W / 24 - 10, bh)
      }

      // Billie Jean glowing dance floor tiles!
      for (let i = 0; i < 14; i++) {
        const glow = s.tilesGlow[i]
        const tx = i * tileW
        ctx.fillStyle =
          glow > 0.05
            ? `rgba(${i % 2 === 0 ? '255, 93, 162' : '255, 212, 71'}, ${0.22 + glow * 0.72})`
            : '#0c0814'
        ctx.fillRect(tx + 2, FLOOR_Y, tileW - 4, H - FLOOR_Y - 12)
        ctx.strokeStyle = glow > 0.2 ? '#ffffff' : '#2c173d'
        ctx.lineWidth = 2
        ctx.strokeRect(tx + 2, FLOOR_Y, tileW - 4, H - FLOOR_Y - 12)
      }

      // Beat pulse indicator bar at top of stage (only while playing)
      if (phase === 'playing') {
        const beatProg = s.beatTimer / BEAT_SEC
        const barW = 180
        const barX = W / 2 - barW / 2
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)'
        ctx.fillRect(barX, 18, barW, 12)
        ctx.strokeStyle = '#ff5da2'
        ctx.lineWidth = 2
        ctx.strokeRect(barX, 18, barW, 12)

        const pulseX = barX + beatProg * barW
        const inZone = beatProg < 0.36 || beatProg > 0.64
        ctx.fillStyle = inZone ? '#a3e635' : '#ffd447'
        ctx.fillRect(pulseX - 5, 15, 10, 18)
      }

      // Stardust trail particles
      for (const pt of s.particles) {
        ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife)
        ctx.fillStyle = pt.color
        ctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size)
      }
      ctx.globalAlpha = 1

      // Draw Pixel Michael Jackson sprite!
      drawPixelMJ(ctx, s.mjX, FLOOR_Y + 4, s.frameIdx, s.poseActive, timeSec)

      // Pose prompt alert inside stage
      if (phase === 'playing' && s.posePromptTimer > 0) {
        const blink = Math.floor(timeSec * 10) % 2 === 0
        ctx.font = 'bold 14px "Press Start 2P", monospace'
        ctx.textAlign = 'center'
        ctx.fillStyle = '#000'
        ctx.fillText('NOW! LEAN / TOE FREEZE!', W / 2 + 2, 58)
        ctx.fillStyle = blink ? '#ffd447' : '#ff5da2'
        ctx.fillText('NOW! LEAN / TOE FREEZE!', W / 2, 56)
      }

      // Floating callout feedback
      if (s.callout.ttl > 0 && s.callout.text) {
        ctx.font = 'bold 15px "Press Start 2P", monospace'
        ctx.textAlign = 'center'
        ctx.fillStyle = '#000'
        ctx.fillText(s.callout.text, s.mjX + 2, FLOOR_Y - 156)
        ctx.fillStyle = s.callout.color
        ctx.fillText(s.callout.text, s.mjX, FLOOR_Y - 158)
      }

      if (phase === 'playing') {
        hudAccum += dt
        if (hudAccum >= 0.18) {
          hudAccum = 0
          setHud({
            score: s.score,
            combo: s.combo,
            bestCombo: s.bestCombo,
            distance: Number(s.distance.toFixed(1)),
            timeLeft: Math.ceil(s.timeLeft),
          })
        }

        if (s.timeLeft <= 0) {
          setPosePromptActive(false)
          setPhase('over')
          setHud({
            score: s.score,
            combo: s.combo,
            bestCombo: s.bestCombo,
            distance: Number(s.distance.toFixed(1)),
            timeLeft: 0,
          })
          return
        }
      }

      rafId = requestAnimationFrame(step)
    }

    rafId = requestAnimationFrame(step)
    return () => cancelAnimationFrame(rafId)
  }, [phase, soundOn])

  return (
    <div className="arcade-box panel moonwalk-panel">
      <div className="scoreboard pixel" style={{ borderColor: '#ff5da2' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '.4rem' }}>
          <Footprints size={15} aria-hidden="true" /> MOONWALKER
        </span>
        <span style={{ color: '#ffd447' }}>SCORE: {hud.score}</span>
        <span style={{ color: '#a3e635' }}>GLIDE: {hud.distance}m</span>
        <span style={{ color: '#22d3ee' }}>TIME: {hud.timeLeft}s</span>
        <button
          type="button"
          className="moonwalk-mute-btn"
          onClick={() => setSoundOn((v) => !v)}
          aria-label={soundOn ? 'Mute synth beat' : 'Enable synth beat'}
        >
          {soundOn ? <Volume2 size={15} /> : <VolumeX size={15} />}
        </button>
      </div>

      <div className="moonwalk-stage">
        <canvas
          ref={canvasRef}
          width={W}
          height={H}
          className="moonwalk-canvas"
          aria-label="Pixelated Michael Jackson Moonwalk arcade game"
        />

        {phase !== 'playing' && (
          <div className="arcade-overlay">
            <p className="pixel" style={{ fontSize: '1.08rem', color: '#ff5da2', marginBottom: '.55rem' }}>
              {phase === 'idle' ? 'MJ MOONWALK STAGE' : 'SHAMONE! ENCORE!'}
            </p>
            <p style={{ marginBottom: '1rem', color: '#e2e8f0', maxWidth: '46ch' }}>
              {phase === 'idle'
                ? 'Alternate LEFT & RIGHT feet (A / D or ← / → or tap pads) to make Michael Jackson moonwalk backwards across the glowing floor!'
                : `Score: ${hud.score} · Moonwalked: ${hud.distance}m · Best Streak: x${hud.bestCombo}`}
            </p>
            <button type="button" className="btn btn-yellow" onClick={resetAndStart}>
              {phase === 'idle' ? <Play size={16} aria-hidden="true" /> : <RotateCcw size={16} aria-hidden="true" />}
              {phase === 'idle' ? 'START MOONWALK' : 'MOONWALK AGAIN'}
            </button>
          </div>
        )}
      </div>

      <div className="moonwalk-controls">
        <button
          type="button"
          className="btn moonwalk-pad is-left"
          onPointerDown={() => stepMoonwalk('left')}
        >
          ◀ LEFT FOOT (A / ←)
        </button>

        <button
          type="button"
          className={`btn moonwalk-pad is-pose ${posePromptActive ? 'is-alert' : ''}`}
          onPointerDown={() => triggerSignaturePose(posePromptActive ? 'toe' : 'lean')}
        >
          <Sparkles size={16} aria-hidden="true" />
          {posePromptActive ? 'HEE-HEE POSE! (SPACE)' : '45° LEAN / TOE FREEZE'}
        </button>

        <button
          type="button"
          className="btn moonwalk-pad is-right"
          onPointerDown={() => stepMoonwalk('right')}
        >
          RIGHT FOOT (D / →) ▶
        </button>
      </div>
    </div>
  )
}
