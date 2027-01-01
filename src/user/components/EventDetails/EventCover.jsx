import { categoryById, normalizeCategoryId } from '../../../shared/categories.js'
import PixelSprite from '../UI/PixelSprite.jsx'

const RETRO_PALETTES = {
  sports: [
    { bg1: '#071b16', bg2: '#0b3b2c', orb: '#a3e635', title: '#f8fafc' },
    { bg1: '#0a1628', bg2: '#133a2a', orb: '#34d399', title: '#fde047' },
    { bg1: '#0d1b2a', bg2: '#1b4332', orb: '#22d3ee', title: '#f4f3ea' },
  ],
  esports: [
    { bg1: '#120826', bg2: '#2e1065', orb: '#22d3ee', title: '#f4f3ea' },
    { bg1: '#0b0a24', bg2: '#3b0764', orb: '#ff5da2', title: '#ffd447' },
    { bg1: '#091128', bg2: '#1e1b4b', orb: '#8b5cf6', title: '#e0f2fe' },
  ],
  music: [
    { bg1: '#061826', bg2: '#0e3a52', orb: '#22d3ee', title: '#ffd447' },
    { bg1: '#160b2e', bg2: '#0f294a', orb: '#38bdf8', title: '#f4f3ea' },
    { bg1: '#1f0b24', bg2: '#122645', orb: '#ff5da2', title: '#fde047' },
  ],
  arts: [
    { bg1: '#230b12', bg2: '#4c180f', orb: '#ff7849', title: '#ffd447' },
    { bg1: '#1c0f24', bg2: '#4a1d1f', orb: '#fb7185', title: '#f4f3ea' },
    { bg1: '#20110a', bg2: '#422006', orb: '#ffab0a', title: '#fef3c7' },
  ],
  dance: [
    { bg1: '#240822', bg2: '#500724', orb: '#ff5da2', title: '#fde047' },
    { bg1: '#1a0b2e', bg2: '#4a044e', orb: '#e879f9', title: '#f4f3ea' },
    { bg1: '#210a1a', bg2: '#3f0e40', orb: '#22d3ee', title: '#f9a8d4' },
  ],
  theatrical: [
    { bg1: '#240710', bg2: '#4c0519', orb: '#fb7185', title: '#ffd447' },
    { bg1: '#1b0816', bg2: '#450a0a', orb: '#ff7849', title: '#f4f3ea' },
    { bg1: '#140c24', bg2: '#3b0724', orb: '#f43f5e', title: '#fde68a' },
  ],
  technical: [
    { bg1: '#051226', bg2: '#0c2d5c', orb: '#3478f6', title: '#22d3ee' },
    { bg1: '#04141c', bg2: '#083344', orb: '#a3e635', title: '#f4f3ea' },
    { bg1: '#090e26', bg2: '#172554', orb: '#60a5fa', title: '#ffd447' },
  ],
  literary: [
    { bg1: '#161106', bg2: '#362709', orb: '#facc15', title: '#fef3c7' },
    { bg1: '#130d24', bg2: '#2d1f0d', orb: '#ffab0a', title: '#f4f3ea' },
    { bg1: '#0c1524', bg2: '#292524', orb: '#fde047', title: '#e2e8f0' },
  ],
  miscellaneous: [
    { bg1: '#0b1024', bg2: '#1e293b', orb: '#c7c9e8', title: '#ffd447' },
    { bg1: '#121029', bg2: '#26234d', orb: '#22d3ee', title: '#f4f3ea' },
    { bg1: '#0c1622', bg2: '#1e1b4b', orb: '#a78bfa', title: '#fde047' },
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
  const pool = RETRO_PALETTES[catId] || RETRO_PALETTES.miscellaneous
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
