import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { categories } from '../../shared/categories.js'
import { fetchEvents, fetchLeaderboard } from '../../shared/firebaseApi.js'
import { useTitle } from '../../shared/hooks.js'
import EventCard from '../components/EventCard.jsx'
import Footballer from '../components/Footballer/Footballer.jsx'
import Hero from '../components/Hero/Hero.jsx'
import LeaderboardSection from '../components/LeaderboardSection.jsx'
import CategoryShowcase from '../components/MiniGames/CategoryShowcase.jsx'
import PacManGame from '../components/MiniGames/PacManGame.jsx'
import PixelArtStudio from '../components/MiniGames/PixelArtStudio.jsx'
import PixelSprite from '../components/UI/PixelSprite.jsx'
import Reveal from '../components/UI/Reveal.jsx'
import Quest from './Quest.jsx'

function renderCategoryFeature(category) {
  if (category.id === 'sports') return <Footballer />
  if (category.id === 'esports') return <PacManGame />
  if (category.id === 'arts') return <PixelArtStudio />
  return <CategoryShowcase category={category} />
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
            const isFullBleed =
              cat.id === 'sports' ||
              cat.id === 'esports' ||
              cat.id === 'music-dance'
            return (
              <section
                key={cat.id}
                id={`cat-${cat.id}`}
                className="cat-section"
                style={{ '--accent': cat.color }}
                aria-labelledby={`cat-title-${cat.id}`}
              >
                <div className="wrap">
                  <Reveal>
                    <header className="cat-hero-head">
                      <div className="cat-hero-meta pixel">
                        <span>{String(idx + 1).padStart(2, '0')}</span>
                        <PixelSprite name={cat.sprite} size={44} />
                      </div>
                      <h2 id={`cat-title-${cat.id}`} className="cat-hero-title pixel">
                        {cat.label}
                      </h2>
                    </header>
                  </Reveal>

                  {!isFullBleed && (
                    <div className="cat-feature">
                      {renderCategoryFeature(cat)}
                    </div>
                  )}
                </div>

                {isFullBleed && (
                  <div className="cat-feature cat-feature-full">
                    {renderCategoryFeature(cat)}
                  </div>
                )}

                <div className="wrap">
                  <ul className="grid">
                    {catEvents.map((ev) => (
                      <li key={ev.id}>
                        <EventCard event={ev} />
                      </li>
                    ))}
                  </ul>
                </div>
              </section>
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
