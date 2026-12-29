import { Eraser, Palette, Sparkles, Trash2 } from 'lucide-react'
import { useState } from 'react'

const SIZE = 16
const PALETTE = [
  '#ff7849',
  '#ffd447',
  '#ff4b3e',
  '#ff5da2',
  '#8b5cf6',
  '#3478f6',
  '#22d3ee',
  '#a3e635',
  '#f4f3ea',
  '#04060d',
]

// 16x16 pixel art starter crown / trophy pattern
const STARTER_ART = [
  '................',
  '................',
  '..yyyyyyyyyyyy..',
  '..y..........y..',
  '.yy.yyyyyyyy.yy.',
  '.y..y.wy...y..y.',
  '.y..yyyyyyyy..y.',
  '..y..yyyyyy..y..',
  '...y..yyyy..y...',
  '......yyyy......',
  '.......yy.......',
  '.......yy.......',
  '.....oooooo.....',
  '....oooooooo....',
  '................',
  '................',
]

const COLOR_KEY = {
  y: '#ffd447',
  w: '#f4f3ea',
  o: '#ff7849',
  '.': '#04060d',
}

function buildStarterGrid() {
  return STARTER_ART.flatMap((row) =>
    row.split('').map((ch) => COLOR_KEY[ch] || '#04060d'),
  )
}

function buildHeartGrid() {
  const heart = [
    '................',
    '................',
    '...rrr....rrr...',
    '..rrrrr..rrrrr..',
    '.rrwrrrrrrrrrrr.',
    '.rrwrrrrrrrrrrr.',
    '.rrrrrrrrrrrrrr.',
    '..rrrrrrrrrrrr..',
    '...rrrrrrrrrr...',
    '....rrrrrrrr....',
    '.....rrrrrr.....',
    '......rrrr......',
    '.......rr.......',
    '................',
    '................',
    '................',
  ]
  const map = { r: '#ff4b3e', w: '#f4f3ea', '.': '#04060d' }
  return heart.flatMap((row) => row.split('').map((ch) => map[ch]))
}

export default function PixelArtStudio() {
  const [pixels, setPixels] = useState(buildStarterGrid)
  const [color, setColor] = useState('#ff7849')
  const [painting, setPainting] = useState(false)

  const paintCell = (idx) => {
    setPixels((prev) => {
      if (prev[idx] === color) return prev
      const next = [...prev]
      next[idx] = color
      return next
    })
  }

  return (
    <div
      className="arcade-box panel"
      onPointerUp={() => setPainting(false)}
      onPointerLeave={() => setPainting(false)}
    >
      <div className="scoreboard pixel" style={{ borderColor: '#ff7849' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '.45rem' }}>
          <Palette size={15} aria-hidden="true" /> PIXEL CANVAS 16×16
        </span>
        <span style={{ color: '#ff7849' }}>CLICK &amp; DRAG TO DRAW</span>
      </div>

      <div className="pixel-studio">
        <div
          className="pixel-canvas"
          role="grid"
          aria-label="16 by 16 pixel art canvas"
        >
          {pixels.map((bg, i) => (
            <button
              key={i}
              type="button"
              className="px-cell"
              style={{ backgroundColor: bg }}
              aria-label={`Pixel ${i + 1}`}
              onPointerDown={() => {
                setPainting(true)
                paintCell(i)
              }}
              onPointerEnter={() => {
                if (painting) paintCell(i)
              }}
            />
          ))}
        </div>

        <div className="pixel-tools">
          <p className="pixel" style={{ fontSize: '.65rem', color: 'var(--yellow)', margin: '0 0 .6rem' }}>
            PALETTE
          </p>
          <div className="swatches">
            {PALETTE.map((c) => (
              <button
                key={c}
                type="button"
                className={`swatch ${color === c ? 'on' : ''}`}
                style={{ backgroundColor: c }}
                aria-label={c === '#04060d' ? 'Eraser' : `Select color ${c}`}
                onClick={() => setColor(c)}
              >
                {c === '#04060d' && <Eraser size={14} color="#f4f3ea" />}
              </button>
            ))}
          </div>

          <div style={{ display: 'grid', gap: '.6rem', marginTop: '1rem' }}>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setPixels(buildStarterGrid())}
            >
              <Sparkles size={14} aria-hidden="true" /> Trophy Stamp
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setPixels(buildHeartGrid())}
            >
              <Sparkles size={14} aria-hidden="true" /> Heart Stamp
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setPixels(Array(SIZE * SIZE).fill('#04060d'))}
            >
              <Trash2 size={14} aria-hidden="true" /> Clear Canvas
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
