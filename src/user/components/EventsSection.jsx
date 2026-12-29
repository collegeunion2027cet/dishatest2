import { motion } from 'framer-motion'
import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import player from '../../assets/images/player-pixel.png'
import { categories, categoryById } from '../../shared/categories.js'
import EventGrid from './EventGrid/EventGrid.jsx'
import EventRail from './EventRail/EventRail.jsx'

const PAGE = 24

function Banner({ title, count }) {
  return (
    <header className="ev-banner">
      <div className="wrap ev-title">
        <div>
          <h2 className="pixel">{title}</h2>
          <p className="ev-count">
            <strong className="pixel">{count}</strong> events
          </p>
        </div>
        <motion.img
          className="ev-player"
          src={player}
          alt=""
          initial={{ x: 200, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ type: 'spring', delay: 0.15 }}
        />
      </div>
    </header>
  )
}

const byName = (a, b) =>
  String(a.name || a.title).localeCompare(String(b.name || b.title), undefined, {
    numeric: true,
  })

export default function EventsSection({ events = [], loading }) {
  const [params, setParams] = useSearchParams()
  const activeCategory = params.get('category') ?? ''
  const shown = Math.max(PAGE, Number(params.get('show')) || PAGE)

  const results = useMemo(() => {
    const list = activeCategory
      ? events.filter((e) => e.category === activeCategory)
      : [...events]
    return list.sort(byName)
  }, [events, activeCategory])

  const browsing = !activeCategory
  const active = activeCategory ? categoryById(activeCategory) : undefined

  const update = (patch, keepPage = false) => {
    const next = new URLSearchParams(params)
    if (!keepPage) next.delete('show')
    for (const [k, v] of Object.entries(patch)) {
      if (v) next.set(k, v)
      else next.delete(k)
    }
    setParams(next, { replace: true, preventScrollReset: true })
  }

  const clear = () => setParams({}, { replace: true })

  return (
    <section
      id="events"
      className="events"
      aria-label="Events"
      style={{ '--accent': active?.color ?? '#ffab0a' }}
    >
      <Banner title={active?.label ?? 'All events'} count={results.length} />
      <div className="wrap ev-body">
        {!browsing && (
          <p style={{ marginBottom: '1.2rem' }}>
            <button type="button" className="btn btn-ghost btn-sm" onClick={clear}>
              &larr; Back to all events
            </button>
          </p>
        )}
        {loading ? (
          <div className="panel">
            <p className="pixel" style={{ fontSize: '.75rem', margin: 0 }}>
              LOADING QUESTS...
            </p>
          </div>
        ) : browsing ? (
          categories.map((c, i) => {
            const list = results.filter((e) => e.category === c.id)
            return list.length ? (
              <EventRail
                key={c.id}
                category={c}
                index={i}
                events={list}
                onSeeAll={() => update({ category: c.id })}
              />
            ) : null
          })
        ) : (
          <>
            <EventGrid events={results.slice(0, shown)} onClear={clear} />
            {shown < results.length && (
              <p className="center">
                <button
                  type="button"
                  className="btn btn-blue"
                  onClick={() => update({ show: String(shown + PAGE) }, true)}
                >
                  LOAD MORE ({results.length - shown} left)
                </button>
              </p>
            )}
          </>
        )}
      </div>
    </section>
  )
}
