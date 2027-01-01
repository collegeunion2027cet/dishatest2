import { motion } from 'framer-motion'
import { ArrowLeft } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { categories, normalizeCategoryId } from '../../shared/categories.js'
import { fetchEvents } from '../../shared/firebaseApi.js'
import { useTitle } from '../../shared/hooks.js'
import EventGrid from '../components/EventGrid/EventGrid.jsx'
import Footballer from '../components/Footballer/Footballer.jsx'
import CategoryShowcase from '../components/MiniGames/CategoryShowcase.jsx'
import PacManGame from '../components/MiniGames/PacManGame.jsx'
import PixelArtStudio from '../components/MiniGames/PixelArtStudio.jsx'
import PixelDataLoader from '../components/UI/PixelDataLoader.jsx'
import PixelRhythmGame from '../components/MiniGames/PixelRhythmGame.jsx'
import PixelSnakeGame from '../components/MiniGames/PixelSnakeGame.jsx'
import PixelSprite from '../components/UI/PixelSprite.jsx'
import NotFoundPage from './NotFoundPage.jsx'

const INTERACTIVE_CATEGORIES = new Set([
  'sports',
  'esports',
  'music',
  'arts',
  'dance',
  'technical',
  'miscellaneous',
])

const FULL_BLEED_CATEGORIES = new Set(['sports', 'esports', 'music', 'arts', 'dance'])

function renderCategoryFeature(category, meta = {}) {
  if (category.id === 'sports') return <Footballer />
  if (category.id === 'esports') return <PacManGame />
  if (category.id === 'arts') {
    return (
      <PixelArtStudio
        categoryNumber={meta.number}
        categoryLabel={category.label}
        eventsCount={meta.count}
      />
    )
  }
  if (category.id === 'dance') return <PixelRhythmGame />
  if (category.id === 'miscellaneous') return <PixelSnakeGame />
  return <CategoryShowcase category={category} />
}

export default function CategoryEventsPage({ user }) {
  const { categoryId } = useParams()
  const normalizedId = normalizeCategoryId(categoryId)
  const categoryIndex = categories.findIndex((c) => c.id === categoryId || c.id === normalizedId)
  const category =
    categories.find((c) => c.id === categoryId) ||
    (categoryId === normalizedId ? categories.find((c) => c.id === normalizedId) : null)

  useTitle(category?.label)

  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [categoryId])

  useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        setLoading(true)
        setError('')
        const eventsList = await fetchEvents(user?.id || null)
        if (!cancelled) setEvents(eventsList || [])
      } catch (err) {
        if (!cancelled) setError(err.message)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [user?.id])

  if (!category) {
    return <NotFoundPage />
  }

  const catEvents = events.filter((ev) => ev.category === category.id)
  const hasInteractive = INTERACTIVE_CATEGORIES.has(category.id)
  const isFullBleed = FULL_BLEED_CATEGORIES.has(category.id)
  const isPaintHero = category.id === 'arts'
  const categoryNum = String(categoryIndex + 1).padStart(2, '0')

  return (
    <section
      className={`cat-section cat-detail-page${isPaintHero ? ' is-paint-hero' : ''}`}
      style={{ '--accent': category.color }}
      aria-labelledby="cat-page-title"
    >
      <div className="ev-space-backdrop" aria-hidden="true">
        <div className="ev-space-nebula" />
        <div className="ev-space-stars ev-space-stars-far" />
        <div className="ev-space-stars ev-space-stars-near" />
        <span className="ev-space-cross c1" />
        <span className="ev-space-cross c2" />
        <span className="ev-space-cross c3" />
        <span className="ev-space-cross c4" />
      </div>
      {isPaintHero ? (
        <h1 id="cat-page-title" className="skip">
          {category.label}
        </h1>
      ) : (
        <div className="wrap">
          <div className="cat-page-top">
            <Link to="/#events" className="btn btn-ghost btn-sm">
              <ArrowLeft size={16} aria-hidden="true" /> All Categories
            </Link>
          </div>

          <motion.header
            className="cat-hero-head"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="cat-hero-meta pixel">
              <span>{categoryNum}</span>
              <PixelSprite name={category.sprite} size={44} />
            </div>
            <h1 id="cat-page-title" className="cat-hero-title pixel">
              {category.label}
            </h1>
            {!loading && (
              <p className="cat-count-pill pixel">
                {catEvents.length} {catEvents.length === 1 ? 'EVENT' : 'EVENTS'}
              </p>
            )}
          </motion.header>

          {error && <div className="alert-box err">{error}</div>}

          {hasInteractive && !isFullBleed && (
            <motion.div
              className="cat-feature"
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1], delay: 0.06 }}
            >
              {renderCategoryFeature(category)}
            </motion.div>
          )}
        </div>
      )}

      {hasInteractive && isFullBleed && (
        <motion.div
          className="cat-feature cat-feature-full"
          initial={{ opacity: 0, y: isPaintHero ? 0 : 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1], delay: isPaintHero ? 0 : 0.06 }}
        >
          {renderCategoryFeature(category, {
            number: categoryNum,
            count: !loading ? catEvents.length : null,
          })}
        </motion.div>
      )}

      <div className="wrap">
        {isPaintHero && error && <div className="alert-box err">{error}</div>}
        {loading ? (
          <PixelDataLoader
            label={`LOADING ${category.label.toUpperCase()}`}
            sprite={category.sprite}
            cards={3}
          />
        ) : (
          <EventGrid
            events={catEvents}
            onClear={() => window.location.assign('/')}
          />
        )}
      </div>
    </section>
  )
}
