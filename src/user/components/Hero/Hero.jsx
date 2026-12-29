import { motion, useScroll, useTransform } from 'framer-motion'
import { Link } from 'react-router-dom'
import icon from '../../../assets/images/disha-icon.png'
import { setFx, useFx } from '../../../shared/hooks.js'
import { site } from '../../../shared/site.js'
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
        {[8, 26, 55].map((top, i) => (
          <div
            key={top}
            className="drift"
            style={{
              top: `${top}%`,
              animationDelay: `${-i * 23}s`,
              animationDuration: `${60 + i * 14}s`,
            }}
          >
            <PixelSprite name="cloud" size={90 + i * 36} />
          </div>
        ))}
        <PixelSprite name="star" size={28} className="twinkle s1" />
        <PixelSprite name="star" size={18} className="twinkle s2" />
        <PixelSprite name="star" size={22} className="twinkle s3" />
      </motion.div>

      <motion.div className="hero-content" style={{ y: near }}>
        <motion.div
          className="hero-badge float"
          initial={{ scale: 0, rotate: -20 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', delay: 0.15 }}
        >
          <img src={icon} alt="DISHA event icon" width="160" height="160" />
        </motion.div>
        <motion.h1
          id="hero-title"
          className="pixel"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
        >
          {site.name}
        </motion.h1>
        <div className="actions">
          <Link to="/#events" className="btn btn-yellow">
            EXPLORE EVENTS
          </Link>
          <Link to="/?status=open#events" className="btn btn-blue">
            REGISTER NOW
          </Link>
        </div>
        <a href="#overview" className="press-start pixel">
          ▼ PRESS START
        </a>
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
