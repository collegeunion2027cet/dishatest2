import { useEffect, useState } from 'react'
import { categories } from '../../shared/categories.js'
import { fetchAdminEvents } from '../../shared/firebaseApi.js'
import AdminEventCard from '../components/AdminEventCard.jsx'

export default function AdminDashboardPage() {
  const [events, setEvents] = useState([])
  const [selectedCategory, setSelectedCategory] = useState('')
  const [search, setSearch] = useState('')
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

  const q = search.trim().toLowerCase()
  const filteredEvents = events.filter((ev) => {
    if (selectedCategory && ev.category !== selectedCategory) return false
    if (!q) return true
    return (
      String(ev.title || '').toLowerCase().includes(q) ||
      String(ev.slug || '').toLowerCase().includes(q) ||
      String(ev.venue || '').toLowerCase().includes(q)
    )
  })

  const visibleCategories = selectedCategory
    ? categories.filter((c) => c.id === selectedCategory)
    : categories

  return (
    <div className="adm-wrap">
      <p className="adm-eyebrow">Organizer Operations</p>
      <h1 className="adm-title">Admin Console</h1>
      <p className="adm-subtitle">
        Manage registrations, export Excel sheets, and publish event results.
      </p>

      <div className="adm-stats">
        <div className="adm-stat-card">
          <div className="adm-stat-label">Total Events</div>
          <div className="adm-stat-value">{events.length}</div>
        </div>
        <div className="adm-stat-card">
          <div className="adm-stat-label">Registrations</div>
          <div className="adm-stat-value">{totalRegistrations}</div>
        </div>
        <div className="adm-stat-card">
          <div className="adm-stat-label">Results Announced</div>
          <div className="adm-stat-value">{announcedCount}</div>
        </div>
      </div>

      {error && <div className="adm-alert adm-alert-err">{error}</div>}

      <div className="adm-toolbar">
        <input
          type="search"
          className="adm-search"
          placeholder="Search events by name or venue..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search events"
        />

        <div className="adm-pills" role="tablist" aria-label="Filter by category">
          <button
            type="button"
            className={`adm-pill ${selectedCategory === '' ? 'is-active' : ''}`}
            onClick={() => setSelectedCategory('')}
          >
            All ({events.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={`adm-pill ${selectedCategory === cat.id ? 'is-active' : ''}`}
              onClick={() => setSelectedCategory(cat.id)}
            >
              {cat.label} ({counts[cat.id] || 0})
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="adm-loading" role="status">
          <span className="adm-spinner" aria-hidden="true" />
          Loading events...
        </div>
      ) : filteredEvents.length === 0 ? (
        <div className="adm-panel" style={{ color: 'var(--muted)' }}>
          No matching events found.
        </div>
      ) : (
        visibleCategories.map((cat) => {
          const categoryEvents = filteredEvents.filter(
            (ev) => ev.category === cat.id,
          )
          if (!categoryEvents.length) return null
          return (
            <section key={cat.id} className="adm-section">
              <h2 className="adm-section-title">
                {cat.label}
                <span className="adm-section-count">
                  ({categoryEvents.length})
                </span>
              </h2>
              <ul className="adm-grid">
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
