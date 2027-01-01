import { useState } from 'react'
import { normalizeCategoryId } from '../../../shared/categories.js'

const CATEGORY_FALLBACK = {
  sports: '/images/events/sports-cover.jpg',
  esports: '/images/events/esports-cover.jpg',
  music: '/images/events/disha-idol-main.jpg',
  arts: '/images/events/arts-cover.jpg',
  dance: '/images/events/dance-main.jpg',
  theatrical: '/images/events/mime-main.jpg',
  technical: '/images/events/mx-techie-main.png',
  literary: '/images/events/department-magazine-main.png',
  'main-events': '/images/events/fashion-show.png',
  miscellaneous: '/images/events/street-play-main.png',
}

export default function EventCover({ event }) {
  const title = event.name || event.title || 'Event'
  const slug = event.slug || event.id
  const catId = normalizeCategoryId(event.category)
  const fallbackSrc =
    CATEGORY_FALLBACK[catId] || '/images/events/sports-cover.jpg'
  const primarySrc =
    event.image ||
    (slug ? `/images/events/cards/${slug}.jpg` : fallbackSrc)

  const [useFallback, setUseFallback] = useState(false)
  const src = useFallback ? fallbackSrc : primarySrc

  return (
    <img
      src={src}
      alt={`${title} cover`}
      loading="lazy"
      decoding="async"
      onError={() => {
        if (!useFallback && src !== fallbackSrc) setUseFallback(true)
      }}
    />
  )
}
