import { motion, useScroll, useTransform } from 'framer-motion'
import { Link } from 'react-router-dom'
import icon from '../../../assets/images/disha-icon.png'
import { setFx, useFx } from '../../../shared/hooks.js'
import PlayerRun from '../PlayerRun/PlayerRun.jsx'
import PixelSprite from '../UI/PixelSprite.jsx'

export default function Hero() {
  const { scrollY } = useScroll()
  const near = useTransform(scrollY, [0, 600], [0, 40])
  const far = useTransform(scrollY, [0, 600], [0, 90])
  const fx = useFx()

  return (
    <section className="hero" aria-labelledby="hero-title">
      <motion.div className="hero-sky" style={{ y: far }} aria-hidden="true">
        <div className="hero-pixel-stars" />
        <svg className="hero-moon" viewBox="0 0 16 16" shapeRendering="crispEdges">
          <rect x="5" y="1" width="6" height="1" fill="#e2e8f0" />
          <rect x="3" y="2" width="10" height="1" fill="#cbd5e1" />
          <rect x="2" y="3" width="12" height="2" fill="#94a3b8" />
          <rect x="1" y="5" width="14" height="6" fill="#94a3b8" />
          <rect x="2" y="11" width="12" height="2" fill="#64748b" />
          <rect x="3" y="13" width="10" height="1" fill="#64748b" />
          <rect x="5" y="14" width="6" height="1" fill="#475569" />
          <rect x="4" y="4" width="3" height="2" fill="#64748b" />
          <rect x="10" y="6" width="2" height="3" fill="#475569" />
          <rect x="5" y="9" width="3" height="2" fill="#64748b" />
        </svg>
        <svg className="hero-saturn" viewBox="0 0 24 14" shapeRendering="crispEdges">
          <rect x="8" y="2" width="8" height="1" fill="#ffd447" />
          <rect x="7" y="3" width="10" height="2" fill="#ffab0a" />
          <rect x="6" y="5" width="12" height="4" fill="#fb923c" />
          <rect x="7" y="9" width="10" height="2" fill="#d97706" />
          <rect x="8" y="11" width="8" height="1" fill="#92400e" />
          <rect x="1" y="6" width="5" height="2" fill="#fde047" />
          <rect x="18" y="6" width="5" height="2" fill="#fde047" />
          <rect x="3" y="8" width="18" height="1" fill="#22d3ee" />
        </svg>
        {[
          { top: 5, size: 84, delay: -8, dur: 58 },
          { top: 13, size: 118, delay: -24, dur: 74 },
          { top: 23, size: 96, delay: -41, dur: 64 },
          { top: 34, size: 136, delay: -14, dur: 82 },
          { top: 46, size: 108, delay: -52, dur: 68 },
          { top: 57, size: 146, delay: -31, dur: 88 },
        ].map((c, i) => (
          <div
            key={`${c.top}-${i}`}
            className="drift"
            style={{
              top: `${c.top}%`,
              animationDelay: `${c.delay}s`,
              animationDuration: `${c.dur}s`,
            }}
          >
            <PixelSprite name="cloud" size={c.size} />
          </div>
        ))}
      </motion.div>

      <motion.div className="hero-content" style={{ y: near }}>
        <motion.div
          className="hero-badge"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
        >
          <img src={icon} alt="DISHA event icon" width="160" height="160" />
        </motion.div>
        <motion.h1
          id="hero-title"
          className="pixel"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          DISHA&apos;27
        </motion.h1>
        <div className="actions">
          <Link to="/#events" className="btn btn-yellow">
            EXPLORE EVENTS
          </Link>
          <Link to="/?status=open#events" className="btn btn-blue">
            REGISTER NOW
          </Link>
        </div>
        {!fx && (
          <button
            type="button"
            className="btn btn-sm btn-ghost fx-hint"
            onClick={() => setFx(true)}
          >
            ▶ Animations are off — turn them on
          </button>
        )}
      </motion.div>

      <PlayerRun />
    </section>
  )
}
