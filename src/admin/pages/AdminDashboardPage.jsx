import { useEffect, useState } from 'react'
import { categories } from '../../shared/categories.js'
import { fetchAdminEvents } from '../../shared/firebaseApi.js'
import CategoryNavigation from '../../user/components/CategoryNavigation/CategoryNavigation.jsx'
import AdminEventCard from '../components/AdminEventCard.jsx'

export default function AdminDashboardPage() {
  const [events, setEvents] = useState([])
  const [selectedCategory, setSelectedCategory] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        setLoading(true)
        setError('')
        const eventsList = await fetchAdminEvents()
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
  }, [])

  const totalRegistrations = events.reduce(
    (sum, ev) => sum + (ev.registration_count || 0),
    0,
  )
  const announcedCount = events.filter((ev) => ev.results_announced).length

  const counts = Object.fromEntries(categories.map((c) => [c.id, 0]))
  for (const ev of events) {
    counts[ev.category] = (counts[ev.category] || 0) + 1
  }

  const visibleCategories = selectedCategory
    ? categories.filter((c) => c.id === selectedCategory)
    : categories

  return (
    <div className="wrap page">
      <p className="kicker pixel">ORGANIZER OPERATIONS</p>
      <h1 className="pixel">Admin Console</h1>
      <p className="note">
        {events.length} Events &bull; {totalRegistrations} Registrations &bull;{' '}
        {announcedCount} Results Announced
      </p>

      {error && <div className="alert-box err">{error}</div>}

      <div style={{ margin: '1.5rem 0' }}>
        <CategoryNavigation
          active={selectedCategory}
          onSelect={setSelectedCategory}
          counts={counts}
          totalCount={events.length}
        />
      </div>

      {loading ? (
        <div className="panel">
          <p className="pixel" style={{ fontSize: '.75rem', margin: 0 }}>
            LOADING ADMIN EVENTS...
          </p>
        </div>
      ) : (
        visibleCategories.map((cat) => {
          const categoryEvents = events.filter((ev) => ev.category === cat.id)
          if (!categoryEvents.length) return null
          return (
            <section
              key={cat.id}
              style={{ marginBottom: '2.8rem', '--accent': cat.color }}
            >
              <h2 className="pixel" style={{ color: cat.color, marginBottom: '1.2rem' }}>
                {cat.label} ({categoryEvents.length})
              </h2>
              <ul className="grid">
                {categoryEvents.map((event) => (
                  <li key={event.id}>
                    <AdminEventCard event={event} />
                  </li>
                ))}
              </ul>
            </section>
          )
        })
      )}
    </div>
  )
}
