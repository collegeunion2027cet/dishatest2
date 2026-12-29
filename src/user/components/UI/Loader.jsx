import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import icon from '../../../assets/images/disha-icon.png'
import PixelSprite from './PixelSprite.jsx'

const DURATION = 2600
const tips = [
  'Lacing up boots...',
  'Inflating the ball...',
  'Painting the pitch...',
  'Kick-off!',
]

export default function Loader() {
  const [pct, setPct] = useState(0)
  const [show, setShow] = useState(true)

  useEffect(() => {
    const start = performance.now()
    const timer = setInterval(() => {
      const p = Math.min(
        100,
        Math.round(((performance.now() - start) / DURATION) * 100),
      )
      setPct(p)
      if (p === 100) {
        clearInterval(timer)
        setShow(false)
      }
    }, 60)
    const skip = (e) => e.key === 'Escape' && setShow(false)
    window.addEventListener('keydown', skip)
    return () => {
      clearInterval(timer)
      window.removeEventListener('keydown', skip)
    }
  }, [])

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="loader"
          role="status"
          onClick={() => setShow(false)}
          exit={{ opacity: 0, scale: 1.4 }}
          transition={{ duration: 0.4 }}
        >
          <img src={icon} alt="" width="120" height="120" />
          <p className="pixel">LOADING DISHA... {pct}%</p>
          <div className="loader-field" aria-hidden="true">
            <div className="loader-player" style={{ left: `${pct * 0.78}%` }}>
              <PixelSprite name="player" size={44} />
              <PixelSprite name="soccer" size={16} />
            </div>
          </div>
          <div className="loader-bar" aria-hidden="true">
            <span style={{ width: `${pct}%` }} />
          </div>
          <small>
            {tips[Math.min(tips.length - 1, Math.floor(pct / 26))]} (click to
            skip)
          </small>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
