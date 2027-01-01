import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import heroLogo from '../../../assets/images/disha-hero-logo.png'

const DURATION = 1800
const SEGMENTS = 16
const STARS = [
  { left: '12%', top: '18%', delay: '0s' },
  { left: '28%', top: '11%', delay: '0.6s' },
  { left: '76%', top: '16%', delay: '1.1s' },
  { left: '88%', top: '28%', delay: '0.3s' },
  { left: '18%', top: '76%', delay: '0.9s' },
  { left: '82%', top: '79%', delay: '0.4s' },
  { left: '64%', top: '86%', delay: '1.3s' },
  { left: '36%', top: '84%', delay: '0.2s' },
]

function getStatus(pct) {
  if (pct < 35) return 'INITIALIZING...'
  if (pct < 75) return 'LOADING ARENA...'
  if (pct < 98) return 'ALMOST READY...'
  return 'START!'
}

export default function Loader() {
  const [pct, setPct] = useState(0)
  const [show, setShow] = useState(true)

  useEffect(() => {
    const start = performance.now()
    let rafId = 0

    const tick = (now) => {
      const p = Math.min(100, Math.round(((now - start) / DURATION) * 100))
      setPct(p)
      if (p < 100) {
        rafId = requestAnimationFrame(tick)
      } else {
        setTimeout(() => setShow(false), 120)
      }
    }

    rafId = requestAnimationFrame(tick)
    const skip = (e) => e.key === 'Escape' && setShow(false)
    window.addEventListener('keydown', skip)
    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('keydown', skip)
    }
  }, [])

  const filledSegments = Math.round((pct / 100) * SEGMENTS)

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="loader"
          role="status"
          aria-live="polite"
          onClick={() => setShow(false)}
          exit={{ opacity: 0, scale: 1.04, filter: 'brightness(1.4)' }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
        >
          <div className="loader-stars" aria-hidden="true">
            {STARS.map((s, idx) => (
              <span
                key={idx}
                className="loader-star"
                style={{
                  left: s.left,
                  top: s.top,
                  animationDelay: s.delay,
                }}
              />
            ))}
          </div>

          <div className="loader-core">
            <motion.img
              src={heroLogo}
              alt="DISHA '27"
              className="loader-logo"
              width="124"
              height="124"
              initial={{ opacity: 0, scale: 0.88 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
            />

            <p className="pixel loader-title">DISHA&apos;27</p>

            <div className="loader-segments" aria-hidden="true">
              {Array.from({ length: SEGMENTS }, (_, idx) => (
                <span
                  key={idx}
                  className={idx < filledSegments ? 'is-on' : ''}
                />
              ))}
            </div>

            <div className="loader-meta">
              <span className="pixel loader-status">{getStatus(pct)}</span>
              <span className="pixel loader-pct">{pct}%</span>
            </div>

            <small className="loader-hint">Click anywhere or press Esc to skip</small>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
