import { categoryById } from '../../../shared/categories.js'
import PixelScene from '../UI/PixelScene.jsx'

export default function EventCover({ event }) {
  if (event.image) {
    return (
      <img
        src={event.image}
        alt={`${event.name} cover`}
        loading="lazy"
        decoding="async"
      />
    )
  }
  const cat = categoryById(event.category)
  const seed =
    [...String(event.id || event.slug)].reduce(
      (sum, ch) => sum * 3 + ch.charCodeAt(0),
      7,
    ) % 997
  return (
    <PixelScene
      sprite={cat.sprite}
      color={cat.color}
      seed={seed}
      label={`${cat.label} pixel illustration`}
    />
  )
}
