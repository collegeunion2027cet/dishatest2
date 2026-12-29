import { Cpu, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import PixelScene from '../UI/PixelScene.jsx'
import PixelPiano from './PixelPiano.jsx'

function TechBitPuzzle() {
  const [target, setTarget] = useState(27)
  const [bits, setBits] = useState([0, 0, 0, 0, 0])
  const weights = [16, 8, 4, 2, 1]
  const value = bits.reduce((sum, b, i) => sum + b * weights[i], 0)
  const solved = value === target

  const toggle = (i) => {
    setBits((prev) => prev.map((v, idx) => (idx === i ? (v ? 0 : 1) : v)))
  }

  const nextTarget = () => {
    const next = Math.floor(Math.random() * 30) + 1
    setTarget(next)
    setBits([0, 0, 0, 0, 0])
  }

  return (
    <div className="arcade-box panel">
      <div className="scoreboard pixel" style={{ borderColor: '#3478f6' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '.45rem' }}>
          <Cpu size={15} aria-hidden="true" /> BINARY DECODER
        </span>
        <span style={{ color: solved ? 'var(--green)' : 'var(--yellow)' }}>
          TARGET: {target} | NOW: {value} {solved ? '★ MATCH!' : ''}
        </span>
      </div>
      <div className="bit-row">
        {weights.map((w, i) => (
          <button
            key={w}
            type="button"
            className={`bit-btn ${bits[i] ? 'on' : ''}`}
            onClick={() => toggle(i)}
          >
            <span className="pixel" style={{ fontSize: '1.1rem' }}>
              {bits[i]}
            </span>
            <small>{w}</small>
          </button>
        ))}
      </div>
      <div className="center" style={{ marginTop: '1rem' }}>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={nextTarget}
        >
          <RotateCcw size={14} aria-hidden="true" /> New Target
        </button>
      </div>
    </div>
  )
}

export default function CategoryShowcase({ category }) {
  if (category.id === 'music-dance') return <PixelPiano />
  if (category.id === 'technical') return <TechBitPuzzle />

  return (
    <div className="arcade-banner">
      <PixelScene
        sprite={category.sprite}
        color={category.color}
        seed={category.id.charCodeAt(0) * 17}
        label={`${category.label} pixel showcase`}
      />
    </div>
  )
}
