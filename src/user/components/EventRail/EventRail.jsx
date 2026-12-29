import { motion } from 'framer-motion'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useRef } from 'react'
import EventCard from '../EventCard.jsx'
import PixelSprite from '../UI/PixelSprite.jsx'

export default function EventRail({ category, index, events, onSeeAll }) {
  const track = useRef(null)
  const slide = (dir) =>
    track.current?.scrollBy({ left: dir * track.current.clientWidth * 0.85 })

  return (
    <section
      className="rail"
      style={{ '--accent': category.color }}
      aria-label={category.label}
    >
      <motion.header
        initial={{ opacity: 0, x: -80 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true }}
      >
        <span className="rail-num pixel" aria-hidden="true">
          {String(index + 1).padStart(2, '0')}
        </span>
        <PixelSprite name={category.sprite} size={40} />
        <h2 className="pixel">{category.label}</h2>
        <button
          type="button"
          className="btn btn-sm btn-accent"
          onClick={onSeeAll}
        >
          See all {events.length}
        </button>
        <span className="rail-arrows">
          <button
            type="button"
            className="btn btn-sm btn-ghost"
            onClick={() => slide(-1)}
            aria-label={`Scroll ${category.label} left`}
          >
            <ArrowLeft size={16} />
          </button>
          <button
            type="button"
            className="btn btn-sm btn-ghost"
            onClick={() => slide(1)}
            aria-label={`Scroll ${category.label} right`}
          >
            <ArrowRight size={16} />
          </button>
        </span>
      </motion.header>
      <motion.ul
        ref={track}
        className="rail-track"
        initial={{ opacity: 0, x: 140 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ type: 'spring', stiffness: 70, damping: 16 }}
      >
        {events.map((e) => (
          <li key={e.id}>
            <EventCard event={e} />
          </li>
        ))}
      </motion.ul>
    </section>
  )
}
