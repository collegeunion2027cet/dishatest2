import { AnimatePresence, motion } from 'framer-motion'
import EventCard from '../EventCard.jsx'
import PixelSprite from '../UI/PixelSprite.jsx'

export default function EventGrid({ events, onClear }) {
  if (!events.length) {
    return (
      <div className="empty panel">
        <PixelSprite name="block" size={64} className="float" />
        <h2 className="pixel">GAME OVER?</h2>
        <p>
          No events match these filters. Try another keyword or reset the
          search.
        </p>
        <button type="button" className="btn btn-yellow" onClick={onClear}>
          Clear all filters
        </button>
      </div>
    )
  }

  return (
    <ul className="grid">
      <AnimatePresence initial={false}>
        {events.map((e, i) => (
          <motion.li
            key={e.id}
            initial={{ opacity: 0, y: 60, rotateX: -35 }}
            whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
            viewport={{ once: true }}
            style={{ transformPerspective: 900 }}
            transition={{
              type: 'spring',
              stiffness: 110,
              damping: 16,
              delay: (i % 4) * 0.06,
            }}
          >
            <EventCard event={e} />
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  )
}
