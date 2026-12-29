import { memo } from 'react'
import { PixelSpriteRects, spriteSize } from './PixelSprite.jsx'

function PixelScene({ sprite, color, seed, label }) {
  const rand = (i) => {
    const v = Math.sin(seed * 97.13 + i * 13.7) * 10000
    return v - Math.floor(v)
  }
  const { w, h } = spriteSize(sprite)
  const scale = 26 / Math.max(w, h)
  return (
    <svg
      viewBox="0 0 96 54"
      preserveAspectRatio="xMidYMid slice"
      shapeRendering="crispEdges"
      role="img"
      aria-label={label}
    >
      <rect width="96" height="54" fill="#090e1d" />
      <rect width="96" height="30" fill={color} opacity=".16" />
      {Array.from({ length: 16 }, (_, i) => (
        <rect
          key={i}
          x={Math.floor(rand(i) * 95)}
          y={Math.floor(rand(i + 40) * 30)}
          width="1"
          height="1"
          fill="#F4F3EA"
          opacity={0.3 + rand(i + 80) * 0.7}
        />
      ))}
      {Array.from({ length: 16 }, (_, i) => {
        const height = 6 + Math.floor(rand(i + 5) * 4) * 3
        return (
          <rect
            key={i}
            x={i * 6}
            y={46 - height}
            width="6"
            height={height}
            fill={color}
            opacity=".38"
          />
        )
      })}
      <rect y="46" width="96" height="8" fill={color} />
      {Array.from({ length: 17 }, (_, i) => (
        <rect
          key={i}
          x={i * 6 - (seed % 3)}
          y="48"
          width="1"
          height="6"
          fill="#080d1c"
          opacity=".55"
        />
      ))}
      <rect y="50" width="96" height="1" fill="#080d1c" opacity=".55" />
      <g
        transform={`translate(${48 - (w * scale) / 2} ${44 - h * scale}) scale(${scale})`}
      >
        <PixelSpriteRects name={sprite} />
      </g>
    </svg>
  )
}

export default memo(PixelScene)
