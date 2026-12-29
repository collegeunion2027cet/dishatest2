import { useCallback, useEffect, useRef, useState } from 'react'

const WHITE_PATTERN = [
  { name: 'C', semi: 0 },
  { name: 'D', semi: 2 },
  { name: 'E', semi: 4 },
  { name: 'F', semi: 5 },
  { name: 'G', semi: 7 },
  { name: 'A', semi: 9 },
  { name: 'B', semi: 11 },
]

const BLACK_PATTERN = [
  { name: 'C#', semi: 1, boundary: 1 },
  { name: 'D#', semi: 3, boundary: 2 },
  { name: 'F#', semi: 6, boundary: 4 },
  { name: 'G#', semi: 8, boundary: 5 },
  { name: 'A#', semi: 10, boundary: 6 },
]

const WHITE_SHORTCUTS = [
  'Z', 'X', 'C', 'V', 'B', 'N', 'M',
  'A', 'S', 'D', 'F', 'G', 'H', 'J',
  'K', 'L', ';', "'", ',', '.', '/', ']',
]

const BLACK_SHORTCUTS = [
  '1', '2', '3', '4', '5',
  'W', 'E', 'T', 'Y', 'U',
  '6', '7', '8', '9', '0',
]

const OCTAVES = [3, 4, 5]
const TOTAL_WHITES = OCTAVES.length * 7 + 1 // 22 white keys (C3..C6)

const midiToFreq = (midi) => 440 * 2 ** ((midi - 69) / 12)

function buildOctaveKeys(oct, totalWhites, octIdx = 0, shortcutOctIdx = oct - 3) {
  const whites = WHITE_PATTERN.map((w, idx) => {
    const midi = (oct + 1) * 12 + w.semi
    return {
      note: `${w.name}${oct}`,
      label: w.name === 'C' ? `C${oct}` : w.name,
      keyChar: WHITE_SHORTCUTS[shortcutOctIdx * 7 + idx],
      freq: midiToFreq(midi),
    }
  })

  const blacks = BLACK_PATTERN.map((b, idx) => {
    const midi = (oct + 1) * 12 + b.semi
    const boundaryIndex = octIdx * 7 + b.boundary
    return {
      note: `${b.name}${oct}`,
      label: b.name,
      keyChar: BLACK_SHORTCUTS[shortcutOctIdx * 5 + idx],
      left: `${(boundaryIndex / totalWhites) * 100}%`,
      freq: midiToFreq(midi),
    }
  })

  return { whites, blacks }
}

const WHITE_KEYS = [
  ...OCTAVES.flatMap((oct, octIdx) =>
    buildOctaveKeys(oct, TOTAL_WHITES, octIdx, octIdx).whites,
  ),
  {
    note: 'C6',
    label: 'C6',
    keyChar: WHITE_SHORTCUTS[21],
    freq: midiToFreq((6 + 1) * 12),
  },
]

const BLACK_KEYS = OCTAVES.flatMap(
  (oct, octIdx) => buildOctaveKeys(oct, TOTAL_WHITES, octIdx, octIdx).blacks,
)

const ALL_KEYS = [...WHITE_KEYS, ...BLACK_KEYS]
const KEY_BY_CHAR = new Map(ALL_KEYS.map((k) => [k.keyChar, k]))

const EQ_COLORS = ['#22d3ee', '#3478f6', '#8b5cf6', '#ff5da2', '#ffab0a', '#ffd447']

export default function PixelPiano() {
  const audioRef = useRef(null)
  const [activeNotes, setActiveNotes] = useState([])
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 680 : false,
  )
  const [mobileOctave, setMobileOctave] = useState(4)

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 680px)')
    const sync = () => setIsMobile(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  const triggerSound = useCallback((key) => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext
      if (!AudioCtx) return
      if (!audioRef.current) audioRef.current = new AudioCtx()
      const ctx = audioRef.current
      if (ctx.state === 'suspended') ctx.resume()

      const now = ctx.currentTime
      const master = ctx.createGain()
      master.gain.setValueAtTime(0.001, now)
      master.gain.linearRampToValueAtTime(0.22, now + 0.012)
      master.gain.exponentialRampToValueAtTime(0.001, now + 0.72)
      master.connect(ctx.destination)

      const osc1 = ctx.createOscillator()
      osc1.type = 'triangle'
      osc1.frequency.setValueAtTime(key.freq, now)

      const osc2 = ctx.createOscillator()
      osc2.type = 'sine'
      osc2.frequency.setValueAtTime(key.freq * 2, now)
      const g2 = ctx.createGain()
      g2.gain.setValueAtTime(0.32, now)

      osc1.connect(master)
      osc2.connect(g2)
      g2.connect(master)

      osc1.start(now)
      osc2.start(now)
      osc1.stop(now + 0.74)
      osc2.stop(now + 0.74)
    } catch {
      /* ignore audio context errors */
    }
  }, [])

  const pressKey = useCallback(
    (key) => {
      setActiveNotes((prev) =>
        prev.includes(key.note) ? prev : [...prev, key.note],
      )
      triggerSound(key)
    },
    [triggerSound],
  )

  const releaseKey = useCallback((note) => {
    setActiveNotes((prev) => prev.filter((n) => n !== note))
  }, [])

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return
      const tag = document.activeElement?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return

      const char = e.key.length === 1 ? e.key.toUpperCase() : ''
      const match = KEY_BY_CHAR.get(char)
      if (!match) return
      if (char === '/' || char === "'") e.preventDefault()
      pressKey(match)
    }

    const onKeyUp = (e) => {
      const char = e.key.length === 1 ? e.key.toUpperCase() : ''
      const match = KEY_BY_CHAR.get(char)
      if (match) releaseKey(match.note)
    }

    const clearAll = () => setActiveNotes([])

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('blur', clearAll)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('blur', clearAll)
    }
  }, [pressKey, releaseKey])

  const activeSet = new Set(activeNotes)

  let visibleWhites = WHITE_KEYS
  let visibleBlacks = BLACK_KEYS
  if (isMobile) {
    const built = buildOctaveKeys(mobileOctave, 8, 0, mobileOctave - 3)
    const topOct = mobileOctave + 1
    visibleWhites = [
      ...built.whites,
      {
        note: `C${topOct}`,
        label: `C${topOct}`,
        freq: midiToFreq((topOct + 1) * 12),
      },
    ]
    visibleBlacks = built.blacks
  }

  return (
    <div className="arcade-wide">
      <div className="wrap center" style={{ marginBottom: '.8rem' }}>
        <div className="synth-eq" aria-hidden="true">
          {Array.from({ length: 16 }, (_, i) => (
            <span
              key={i}
              className="eq-bar"
              style={{
                height: activeNotes.length
                  ? `${42 + ((i * 19 + activeNotes[0].charCodeAt(0)) % 52)}%`
                  : `${16 + ((i * 13) % 24)}%`,
                background: EQ_COLORS[i % EQ_COLORS.length],
              }}
            />
          ))}
        </div>

        {isMobile && (
          <div className="piano-octaves" role="group" aria-label="Piano octave">
            {OCTAVES.map((oct) => (
              <button
                key={oct}
                type="button"
                className={`btn btn-sm ${mobileOctave === oct ? 'btn-yellow' : 'btn-ghost'}`}
                onClick={() => setMobileOctave(oct)}
              >
                Oct {oct}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className={`piano-wrap ${isMobile ? '' : 'piano-wrap-wide'}`}>
        <div
          className={`piano-board ${isMobile ? 'piano-board-mobile' : 'piano-board-wide'}`}
          role="group"
          aria-label="Pixel piano keyboard"
        >
          <div className={`piano-whites ${isMobile ? '' : 'piano-whites-22'}`}>
            {visibleWhites.map((k) => (
              <button
                key={k.note}
                type="button"
                className={`piano-key white ${activeSet.has(k.note) ? 'on' : ''}`}
                onPointerDown={() => pressKey(k)}
                onPointerUp={() => releaseKey(k.note)}
                onPointerLeave={() => releaseKey(k.note)}
                aria-label={`Play ${k.note}`}
              >
                <span className="pixel">{k.label}</span>
              </button>
            ))}
          </div>

          {visibleBlacks.map((k) => (
            <button
              key={k.note}
              type="button"
              className={`piano-key black ${isMobile ? '' : 'piano-black-wide'} ${activeSet.has(k.note) ? 'on' : ''}`}
              style={{ left: k.left }}
              onPointerDown={(e) => {
                e.stopPropagation()
                pressKey(k)
              }}
              onPointerUp={() => releaseKey(k.note)}
              onPointerLeave={() => releaseKey(k.note)}
              aria-label={`Play ${k.note}`}
            >
              <span className="pixel">{k.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
