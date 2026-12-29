import { motion } from 'framer-motion'
import { categories } from '../../../shared/categories.js'
import PixelSprite from '../UI/PixelSprite.jsx'

const items = [
  { id: '', label: 'All Events', color: '#F4F3EA', sprite: 'trophy' },
  ...categories,
]

export default function CategoryNavigation({
  active,
  onSelect,
  counts = {},
  totalCount = 0,
}) {
  return (
    <div className="cat-nav" role="group" aria-label="Event categories">
      {items.map((c) => {
        const on = active === c.id
        return (
          <button
            key={c.id || 'all'}
            type="button"
            className={on ? 'on' : ''}
            aria-pressed={on}
            style={{ '--accent': c.color }}
            onClick={() => onSelect(c.id)}
          >
            {on && <motion.span layoutId="cat-active" className="cat-active" />}
            <PixelSprite name={c.sprite} size={22} />
            <span className="cat-label">{c.label}</span>
            <span className="cat-count pixel">
              {c.id ? (counts[c.id] ?? 0) : totalCount}
            </span>
          </button>
        )
      })}
    </div>
  )
}
