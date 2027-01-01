import { motion } from 'framer-motion'
import { categories } from '../../shared/categories.js'
import { SEED_EVENTS } from '../../shared/seedEvents.js'
import { site } from '../../shared/site.js'
import Odometer from '../components/UI/Odometer.jsx'
import PixelSprite from '../components/UI/PixelSprite.jsx'
import Reveal from '../components/UI/Reveal.jsx'

export default function Quest({ events = [] }) {
  const sourceEvents = events.length > 0 ? events : SEED_EVENTS
  const teamCount = sourceEvents.filter(
    (e) =>
      e.eventType === 'team' ||
      String(e.participation_type || '').toLowerCase().includes('team'),
  ).length
  const openCount = sourceEvents.filter(
    (e) => (e.registrationStatus ?? 'open') === 'open',
  ).length

  const stats = [
    { value: 120, suffix: '+', label: 'Events', tag: 'LVL 01', sprite: 'trophy', color: '#ffd447' },
    { value: categories.length, label: 'Categories', tag: 'LVL 02', sprite: 'gamepad', color: '#22d3ee' },
    { value: teamCount, label: 'Team events', tag: 'CO-OP', sprite: 'star', color: '#a3e635' },
    { value: openCount, label: 'Open now', tag: 'PRESS START', sprite: 'coin', color: '#ff5da2' },
  ]

  return (
    <motion.section
      id="overview"
      className="quest"
      aria-labelledby="overview-title"
      initial={{ opacity: 0, y: 100 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="wrap quest-grid">
        <Reveal>
          <h2 id="overview-title" className="pixel">
            DISHA {site.year}
          </h2>
          <p className="quest-text">
            Competitions, performances and hands-on experiences at CET.
          </p>
        </Reveal>
        <div className="stickers">
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              className="sticker cart-card"
              style={{ '--st-col': s.color }}
              initial={{ opacity: 0, y: 36 }}
              whileInView={{ opacity: 1, y: 0 }}
              whileHover={{ y: -6 }}
              viewport={{ once: true }}
              transition={{
                duration: 0.42,
                ease: [0.22, 1, 0.36, 1],
                delay: i * 0.08,
              }}
            >
              <div className="cart-top" aria-hidden="true">
                <span className="cart-led" />
                <div className="cart-ridges">
                  <i />
                  <i />
                  <i />
                </div>
                <PixelSprite name={s.sprite} size={22} />
              </div>

              <div className="sticker-screen">
                <strong>
                  <Odometer value={s.value} suffix={s.suffix} />
                </strong>
                <span className="pixel sticker-lbl">{s.label}</span>
                <div className="cart-hp" aria-hidden="true">
                  <span style={{ width: `${[92, 78, 66, 86][i] || 80}%` }} />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.section>
  )
}
