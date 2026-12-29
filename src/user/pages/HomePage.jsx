import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { categories } from '../../shared/categories.js'
import { fetchEvents, fetchLeaderboard } from '../../shared/firebaseApi.js'
import { useTitle } from '../../shared/hooks.js'
import EventGrid from '../components/EventGrid/EventGrid.jsx'
import Footballer from '../components/Footballer/Footballer.jsx'
import Hero from '../components/Hero/Hero.jsx'
import LeaderboardSection from '../components/LeaderboardSection.jsx'
import CategoryShowcase from '../components/MiniGames/CategoryShowcase.jsx'
import PacManGame from '../components/MiniGames/PacManGame.jsx'
import PixelArtStudio from '../components/MiniGames/PixelArtStudio.jsx'
import PixelSprite from '../components/UI/PixelSprite.jsx'
import Quest from './Quest.jsx'

function renderCategoryFeature(category) {
  if (category.id === 'sports') return <Footballer />
  if (category.id === 'esports') return <PacManGame />
  if (category.id === 'arts') return <PixelArtStudio />
  return <CategoryShowcase category={category} />
}

const SLIDE_UP = {
  initial: { opacity: 0, y: 110 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.06 },
  transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
}

function CategorySection({ cat, idx, catEvents }) {
  const isFullBleed =
    cat.id === 'sports' || cat.id === 'esports' || cat.id === 'music-dance'

  return (
    <motion.section
      id={`cat-${cat.id}`}
      className="cat-section"
      style={{ '--accent': cat.color }}
      aria-labelledby={`cat-title-${cat.id}`}
      {...SLIDE_UP}
    >
      <div className="wrap">
        <motion.header
          className="cat-hero-head"
          initial={{ opacity: 0, y: 60 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="cat-hero-meta pixel">
            <span>{String(idx + 1).padStart(2, '0')}</span>
            <PixelSprite name={cat.sprite} size={44} />
          </div>
          <h2 id={`cat-title-${cat.id}`} className="cat-hero-title pixel">
            {cat.label}
          </h2>
          <p className="cat-count-pill pixel">
            {catEvents.length} {catEvents.length === 1 ? 'EVENT' : 'EVENTS'}
          </p>
        </motion.header>

        {!isFullBleed && (
          <motion.div
            className="cat-feature"
            initial={{ opacity: 0, y: 75 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1], delay: 0.08 }}
          >
            {renderCategoryFeature(cat)}
          </motion.div>
        )}
      </div>

      {isFullBleed && (
        <motion.div
          className="cat-feature cat-feature-full"
          initial={{ opacity: 0, y: 75 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1], delay: 0.08 }}
        >
          {renderCategoryFeature(cat)}
        </motion.div>
      )}

      <div className="wrap">
        <EventGrid events={catEvents} />
      </div>
    </motion.section>
  )
}

export default function HomePage({ user }) {
  useTitle()
  const [params] = useSearchParams()
  const selectedCategory = params.get('category') || ''

  const [events, setEvents] = useState([])
  const [leaderboard, setLeaderboard] = useState({
    departments: [],
    individuals: [],
  })
  const [loadingEvents, setLoadingEvents] = useState(true)
  const [loadingLeaderboard, setLoadingLeaderboard] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        setLoadingEvents(true)
        setLoadingLeaderboard(true)
        setError('')
        const [eventsList, lbData] = await Promise.all([
          fetchEvents(user?.id || null),
          fetchLeaderboard(),
        ])
        if (cancelled) return
        setEvents(eventsList || [])
        setLeaderboard(lbData)
      } catch (err) {
        if (!cancelled) setError(err.message)
      } finally {
        if (!cancelled) {
          setLoadingEvents(false)
          setLoadingLeaderboard(false)
        }
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [user?.id])

  useEffect(() => {
    if (!selectedCategory || loadingEvents) return
    const target = document.getElementById(`cat-${selectedCategory}`)
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' })
    }
  }, [selectedCategory, loadingEvents])

  return (
    <>
      <Hero />

      {error && (
        <div className="wrap" style={{ paddingTop: '1.5rem' }}>
          <div className="alert-box err">{error}</div>
        </div>
      )}

      <Quest events={events} />

      <div id="events">
        {loadingEvents ? (
          <section className="section wrap">
            <div className="panel">
              <p className="pixel" style={{ fontSize: '.75rem', margin: 0 }}>
                LOADING EVENTS...
              </p>
            </div>
          </section>
        ) : (
          categories.map((cat, idx) => {
            const catEvents = events.filter((ev) => ev.category === cat.id)
            if (catEvents.length === 0) return null
            return (
              <CategorySection
                key={cat.id}
                cat={cat}
                idx={idx}
                catEvents={catEvents}
              />
            )
          })
        )}
      </div>

      <LeaderboardSection
        leaderboard={leaderboard}
        loading={loadingLeaderboard}
      />
    </>
  )
}
