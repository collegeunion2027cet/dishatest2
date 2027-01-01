import { useEffect, useRef, useState } from 'react'
import { useFx } from '../../../shared/hooks.js'
import { drawInfiniteLevel, getObstaclesInWindow, HEIGHT } from './draw.js'

const GROUND = 64

export default function PlayerRun() {
  const ref = useRef(null)
  const canvas = useRef(null)
  const fx = useFx()
  const [coins, setCoins] = useState(0)

  const stateRef = useRef({
    worldX: 0,
    heroY: 0,
    heroVy: 0,
    botY: 0,
    botVy: 0,
    coins: 0,
    hitIds: new Map(),
    squashedIds: new Set(),
    collectedIds: new Set(),
    particles: [],
    popups: [],
    cursor: { active: false, x: 0, y: 0, nx: 0.35 },
  })

  const triggerJump = (boost = false) => {
    const s = stateRef.current
    if (s.heroY <= 2) {
      s.heroVy = boost ? 168 : 150
    }
  }

  useEffect(() => {
    const el = canvas.current
    if (!el) return

    const ctx = el.getContext('2d')
    let rafId = null
    let lastTs = performance.now()

    const spawnBurst = (worldX, y, color = '#ffd447', count = 6) => {
      const s = stateRef.current
      for (let i = 0; i < count; i++) {
        s.particles.push({
          x: worldX,
          y,
          vx: (Math.random() - 0.5) * 75,
          vy: -30 - Math.random() * 65,
          size: Math.random() > 0.4 ? 2 : 1,
          life: 0.45 + Math.random() * 0.25,
          color,
        })
      }
    }

    const resize = () => {
      if (!el.clientWidth || !el.clientHeight) return
      el.width = Math.round((el.clientWidth / el.clientHeight) * HEIGHT)
      el.height = HEIGHT
    }

    const size = new ResizeObserver(resize)
    size.observe(el)
    resize()

    const step = (ts) => {
      const dt = Math.min(0.05, (ts - lastTs) / 1000)
      lastTs = ts
      const timeSec = ts / 1000
      const s = stateRef.current
      const w = el.width || 320

      // Cursor x steers runner speed and screen position smoothly!
      const targetScreenX = s.cursor.active
        ? Math.max(46, Math.min(w * 0.72, s.cursor.x))
        : w * 0.28
      if (s.heroScreenX === undefined) s.heroScreenX = targetScreenX
      s.heroScreenX += (targetScreenX - s.heroScreenX) * Math.min(1, dt * 6)

      const baseSpeed = !fx ? 0 : s.cursor.active ? 54 + s.cursor.nx * 78 : 66
      s.worldX += baseSpeed * dt

      const heroWorldX = s.worldX + s.heroScreenX
      const botWorldX = heroWorldX - 24
      const obstacles = getObstaclesInWindow(s.worldX, w)

      // Auto-hop obstacles cleanly if approaching crate/blob when user hasn't clicked jump manually
      for (const item of obstacles) {
        if (item.kind === 'crate' || item.kind === 'blob') {
          const dist = item.x - heroWorldX
          if (dist > 6 && dist < 24 && s.heroY <= 1 && !s.squashedIds.has(item.id)) {
            s.heroVy = item.kind === 'crate' ? 148 : 132
          }
          const botDist = item.x - botWorldX
          if (botDist > 6 && botDist < 22 && s.botY <= 1) {
            s.botVy = 138
          }
        }
      }

      // Gravity physics
      if (s.heroY > 0 || s.heroVy > 0) {
        s.heroY += s.heroVy * dt
        s.heroVy -= 420 * dt
        if (s.heroY <= 0) {
          s.heroY = 0
          s.heroVy = 0
        }
      }

      if (s.botY > 0 || s.botVy > 0) {
        s.botY += s.botVy * dt
        s.botVy -= 420 * dt
        if (s.botY <= 0) {
          s.botY = 0
          s.botVy = 0
        }
      }

      // Collisions: coins, ?-blocks, stomping blobs
      const heroFeetY = GROUND - s.heroY
      const heroHeadY = heroFeetY - 16
      for (const item of obstacles) {
        const dx = Math.abs(heroWorldX - item.x)
        if (item.kind === 'coin' && !s.collectedIds.has(item.id)) {
          if (dx < 11 && heroHeadY <= item.y + 8 && heroFeetY >= item.y) {
            s.collectedIds.add(item.id)
            s.coins += 1
            setCoins(s.coins)
            spawnBurst(item.x, item.y, '#ffd447', 6)
            s.popups.push({ x: item.x, y: item.y - 4, text: '+1', color: '#ffd447', life: 0.6 })
          }
        } else if (item.kind === 'block' && !s.hitIds.has(item.id)) {
          if (dx < 11 && s.heroVy > 0 && heroHeadY <= item.y + 15 && heroHeadY >= item.y) {
            s.hitIds.set(item.id, timeSec)
            s.heroVy = -20
            s.coins += 1
            setCoins(s.coins)
            spawnBurst(item.x, item.y - 4, '#ffd447', 8)
            s.popups.push({ x: item.x, y: item.y - 6, text: '+COIN', color: '#ffd447', life: 0.7 })
          }
        } else if (item.kind === 'blob' && !s.squashedIds.has(item.id)) {
          if (dx < 10 && s.heroVy < 0 && heroFeetY >= GROUND - 10 && heroFeetY <= GROUND + 2) {
            s.squashedIds.add(item.id)
            s.heroVy = 115
            s.coins += 2
            setCoins(s.coins)
            spawnBurst(item.x, GROUND - 4, '#a3e635', 8)
            s.popups.push({ x: item.x, y: GROUND - 14, text: '+2', color: '#a3e635', life: 0.65 })
          }
        }
      }

      // Prune passed IDs periodically so infinite running stays O(1) memory!
      if (s.collectedIds.size > 60) {
        s.collectedIds.clear()
        s.squashedIds.clear()
        s.hitIds.clear()
      }

      // Update particles & popups
      for (const pt of s.particles) {
        pt.x += pt.vx * dt
        pt.y += pt.vy * dt
        pt.vy += 180 * dt
        pt.life -= dt
      }
      s.particles = s.particles.filter((pt) => pt.life > 0)

      for (const pop of s.popups) {
        pop.y -= 18 * dt
        pop.life -= dt
      }
      s.popups = s.popups.filter((pop) => pop.life > 0)

      if (el.width > 0 && ctx) {
        drawInfiniteLevel(ctx, el.width, {
          worldX: s.worldX,
          heroScreenX: s.heroScreenX,
          heroY: s.heroY,
          botY: s.botY,
          hitIds: s.hitIds,
          squashedIds: s.squashedIds,
          collectedIds: s.collectedIds,
          particles: s.particles,
          popups: s.popups,
          cursor: s.cursor,
          timeSec,
        })
      }

      rafId = requestAnimationFrame(step)
    }

    rafId = requestAnimationFrame(step)
    return () => {
      size.disconnect()
      if (rafId !== null) cancelAnimationFrame(rafId)
    }
  }, [fx])

  const updateCursor = (e) => {
    const el = canvas.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width))
    const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height))
    stateRef.current.cursor = {
      active: true,
      x: nx * el.width,
      y: ny * el.height,
      nx,
    }
  }

  const handlePointerDown = (e) => {
    updateCursor(e)
    const s = stateRef.current
    const el = canvas.current
    if (el) {
      // Check if user directly clicked a coin, ?-block, or blob with their cursor!
      const clickWorldX = s.worldX + s.cursor.x
      const clickY = s.cursor.y
      const items = getObstaclesInWindow(s.worldX, el.width)
      let hitDirect = false
      for (const item of items) {
        if (Math.abs(clickWorldX - item.x) < 16 && Math.abs(clickY - item.y) < 18) {
          if (item.kind === 'coin' && !s.collectedIds.has(item.id)) {
            s.collectedIds.add(item.id)
            s.coins += 1
            setCoins(s.coins)
            hitDirect = true
          } else if (item.kind === 'blob' && !s.squashedIds.has(item.id)) {
            s.squashedIds.add(item.id)
            s.coins += 2
            setCoins(s.coins)
            hitDirect = true
          } else if (item.kind === 'block' && !s.hitIds.has(item.id)) {
            s.hitIds.set(item.id, performance.now() / 1000)
            s.coins += 1
            setCoins(s.coins)
            hitDirect = true
          }
        }
      }
      if (!hitDirect) triggerJump(true)
    } else {
      triggerJump(true)
    }
  }

  return (
    <div
      className="run is-interactive"
      ref={ref}
      role="region"
      aria-label="Interactive retro runner game"
      onPointerMove={updateCursor}
      onPointerLeave={() => {
        stateRef.current.cursor.active = false
      }}
      onPointerDown={handlePointerDown}
    >
      <canvas ref={canvas} />
      <div className="run-hud pixel" aria-live="polite">
        <span className="run-hud-coins">COINS: {coins}</span>
      </div>
    </div>
  )
}
