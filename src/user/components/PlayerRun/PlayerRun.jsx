import { useMotionValueEvent, useScroll, useSpring } from 'framer-motion'
import { useEffect, useRef } from 'react'
import { useFx } from '../../../shared/hooks.js'
import { drawLevel, HEIGHT } from './draw.js'

export default function PlayerRun() {
  const ref = useRef(null)
  const canvas = useRef(null)
  const fx = useFx()
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'start start'],
  })
  const p = useSpring(scrollYProgress, { stiffness: 60, damping: 20 })

  const paint = () => {
    const el = canvas.current
    const ctx = el?.getContext('2d')
    if (!el || !ctx) return
    const progress = fx ? Math.min(0.08 + p.get() * 0.92, 1) : 0.5
    drawLevel(ctx, el.width, progress)
  }

  useMotionValueEvent(p, 'change', paint)
  useEffect(() => {
    const el = canvas.current
    if (!el) return
    const size = new ResizeObserver(() => {
      el.width = Math.round((el.clientWidth / el.clientHeight) * HEIGHT)
      el.height = HEIGHT
      paint()
    })
    size.observe(el)
    return () => size.disconnect()
  }, [fx])

  return (
    <div className="run" ref={ref} aria-hidden="true">
      <canvas ref={canvas} />
    </div>
  )
}
