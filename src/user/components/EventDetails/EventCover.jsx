import { categoryById, normalizeCategoryId } from '../../../shared/categories.js'
import PixelSprite from '../UI/PixelSprite.jsx'

const SECTION_PALETTES = {
  sports: [
    { bg1: '#010603', bg2: '#0b2b18', orb: '#a3e635', title: '#d9f99d' },
    { bg1: '#020706', bg2: '#08271e', orb: '#34d399', title: '#f4f3ea' },
    { bg1: '#010804', bg2: '#123117', orb: '#84cc16', title: '#a3e635' },
  ],
  esports: [
    { bg1: '#04020b', bg2: '#220c47', orb: '#8b5cf6', title: '#e9d5ff' },
    { bg1: '#03030c', bg2: '#1b1145', orb: '#22d3ee', title: '#f4f3ea' },
    { bg1: '#06020d', bg2: '#2d0b4e', orb: '#c084fc', title: '#a78bfa' },
  ],
  music: [
    { bg1: '#01060b', bg2: '#072a3e', orb: '#22d3ee', title: '#cffafe' },
    { bg1: '#020810', bg2: '#0b2847', orb: '#38bdf8', title: '#f4f3ea' },
    { bg1: '#02070d', bg2: '#063038', orb: '#06b6d4', title: '#67e8f9' },
  ],
  arts: [
    { bg1: '#080301', bg2: '#2d1106', orb: '#ff7849', title: '#fed7aa' },
    { bg1: '#070204', bg2: '#2b0f0c', orb: '#fb923c', title: '#f4f3ea' },
    { bg1: '#080401', bg2: '#291505', orb: '#f97316', title: '#ffab0a' },
  ],
  dance: [
    { bg1: '#080206', bg2: '#310722', orb: '#ff5da2', title: '#fbcfe8' },
    { bg1: '#06020a', bg2: '#290733', orb: '#e879f9', title: '#f4f3ea' },
    { bg1: '#090207', bg2: '#2e091b', orb: '#f472b6', title: '#ff5da2' },
  ],
  theatrical: [
    { bg1: '#080203', bg2: '#300712', orb: '#fb7185', title: '#fecdd3' },
    { bg1: '#070204', bg2: '#2c080a', orb: '#f43f5e', title: '#f4f3ea' },
    { bg1: '#050208', bg2: '#26081a', orb: '#fb7185', title: '#fda4af' },
  ],
  technical: [
    { bg1: '#01040c', bg2: '#092047', orb: '#3478f6', title: '#dbeafe' },
    { bg1: '#02070c', bg2: '#08273d', orb: '#38bdf8', title: '#f4f3ea' },
    { bg1: '#02040d', bg2: '#0f1b47', orb: '#60a5fa', title: '#93c5fd' },
  ],
  literary: [
    { bg1: '#060501', bg2: '#251c04', orb: '#facc15', title: '#fef08a' },
    { bg1: '#050402', bg2: '#211806', orb: '#ffd447', title: '#f4f3ea' },
    { bg1: '#040406', bg2: '#241b05', orb: '#eab308', title: '#ffd447' },
  ],
  'main-events': [
    { bg1: '#000000', bg2: '#221803', orb: '#ffd447', title: '#ffd447' },
  ],
  miscellaneous: [
    { bg1: '#04050a', bg2: '#171c30', orb: '#c7c9e8', title: '#eef2ff' },
    { bg1: '#05040b', bg2: '#1c1836', orb: '#a5b4fc', title: '#f4f3ea' },
    { bg1: '#03060a', bg2: '#152030', orb: '#94a3b8', title: '#e2e8f0' },
  ],
}

export default function EventCover({ event }) {
  const title = event.name || event.title || 'Event'
  if (event.image) {
    return (
      <img
        src={event.image}
        alt={`${title} cover`}
        loading="lazy"
        decoding="async"
      />
    )
  }

  const catId = normalizeCategoryId(event.category)
  const cat = categoryById(catId)
  const pool = SECTION_PALETTES[catId] || SECTION_PALETTES.miscellaneous
  const hash = Math.abs(
    [...String(event.id || event.slug || title)].reduce(
      (sum, ch) => sum * 31 + ch.charCodeAt(0),
      7,
    ),
  )
  const theme = pool[hash % pool.length]
  const angle = [135, 155, 120, 165][hash % 4]
  const len = title.length
  const sizeClass = len > 24 ? 'is-xs' : len > 16 ? 'is-sm' : len > 10 ? 'is-md' : 'is-lg'

  return (
    <div
      className="retro-cover"
      style={{
        '--rc-1': theme.bg1,
        '--rc-2': theme.bg2,
        '--rc-orb': theme.orb,
        '--rc-title': theme.title,
        '--rc-angle': `${angle}deg`,
      }}
      role="img"
      aria-label={`${title} retro cover`}
    >
      <div className="retro-cover-grid" aria-hidden="true" />
      <div className="retro-cover-scan" aria-hidden="true" />
      <div className="retro-cover-sprite" aria-hidden="true">
        <PixelSprite name={cat.sprite} size={56} />
      </div>
      <div className="retro-cover-corners" aria-hidden="true" />
      <div className="retro-cover-inner">
        <span className={`retro-cover-title pixel ${sizeClass}`}>{title}</span>
      </div>
    </div>
  )
}
