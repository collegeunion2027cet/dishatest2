import { motion } from 'framer-motion'
import { categories } from '../../shared/categories.js'
import { SEED_EVENTS } from '../../shared/seedEvents.js'
import { site } from '../../shared/site.js'
import Odometer from '../components/UI/Odometer.jsx'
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
    { value: 120, suffix: '+', label: 'Events' },
    { value: categories.length, label: 'Categories' },
    { value: teamCount, label: 'Team events' },
    { value: openCount, label: 'Open now' },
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
            DISHA CET {site.year}
          </h2>
          <p className="quest-text">
            Competitions, performances and hands-on experiences at CET.
          </p>
        </Reveal>
        <div className="stickers">
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              className="sticker"
              initial={{ opacity: 0, scale: 0.4, rotate: 0 }}
              whileInView={{ opacity: 1, scale: 1, rotate: i % 2 ? 4 : -4 }}
              whileHover={{ rotate: 0, scale: 1.05 }}
              viewport={{ once: true }}
              transition={{
                type: 'spring',
                stiffness: 180,
                damping: 12,
                delay: i * 0.1,
              }}
            >
              <strong>
                <Odometer value={s.value} suffix={s.suffix} />
              </strong>
              <span>{s.label}</span>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.section>
  )
}
