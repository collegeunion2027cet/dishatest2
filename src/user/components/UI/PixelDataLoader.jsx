import { useEffect, useState } from 'react'
import PixelSprite from './PixelSprite.jsx'

export default function PixelDataLoader({
  label = 'LOADING DATA',
  sprite = 'coin',
  cards = 0,
  accent = '',
}) {
  const [slow, setSlow] = useState(false)

  useEffect(() => {
    const id = setTimeout(() => setSlow(true), 1800)
    return () => clearTimeout(id)
  }, [])

  return (
    <div
      className="px-loader-wrap"
      style={accent ? { '--accent': accent } : undefined}
      role="status"
      aria-live="polite"
    >
      <div className="px-loader">
        <div className="px-loader-row">
          <span className="px-loader-sprite" aria-hidden="true">
            <PixelSprite name={sprite} size={30} />
          </span>

          <div className="px-loader-copy">
            <div className="pixel px-loader-title">
              {label}
              <span className="ev-pending-dots" aria-hidden="true">
                <i>.</i>
                <i>.</i>
                <i>.</i>
              </span>
            </div>
            <div className="px-loader-sub">
              {slow
                ? 'Syncing live data from Firestore — hang tight!'
                : 'Connecting to Disha server...'}
            </div>
          </div>

          <div className="px-loader-blocks" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
            <i />
          </div>
        </div>

        <div className="px-loader-bar" aria-hidden="true">
          <span className="px-loader-runner" />
        </div>
      </div>

      {cards > 0 && (
        <div className="px-skel-grid" aria-hidden="true">
          {Array.from({ length: cards }, (_, idx) => (
            <div
              key={idx}
              className="px-skel-card"
              style={{ animationDelay: `${idx * 0.12}s` }}
            >
              <div className="px-skel-media" />
              <div className="px-skel-body">
                <div className="px-skel-line is-title" />
                <div className="px-skel-line is-btns" />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
