import { ChevronRight, Users } from 'lucide-react'
import { categoryById } from '../../shared/categories.js'
import { navigate } from '../../shared/router.js'

export default function AdminEventCard({ event }) {
  const openEvent = () => navigate(`/admin/events/${event.slug}`)
  const cat = categoryById(event.category)

  return (
    <article
      className="adm-card"
      onClick={openEvent}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          openEvent()
        }
      }}
      tabIndex={0}
      role="button"
    >
      <div>
        <div className="adm-card-top">
          <span className="adm-badge">{cat.label}</span>
          <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
            {event.event_completed ? (
              <span className="adm-badge adm-badge-green">Completed</span>
            ) : (
              <span
                className={`adm-badge ${
                  event.registrationStatus === 'closed'
                    ? 'adm-badge-red'
                    : 'adm-badge-green'
                }`}
              >
                {event.registrationStatus === 'closed' ? 'Closed' : 'Open'}
              </span>
            )}
            <span
              className={`adm-badge ${
                event.results_announced ? 'adm-badge-green' : 'adm-badge-amber'
              }`}
            >
              {event.results_announced ? 'Announced' : 'Pending'}
            </span>
          </div>
        </div>

        <h3 className="adm-card-title">{event.title}</h3>
        <p className="adm-card-meta">
          {event.event_date || 'Date TBA'} &bull; {event.venue || 'Venue TBA'}
        </p>
      </div>

      <div className="adm-card-foot">
        <span className="adm-card-count">
          <Users size={14} aria-hidden="true" />
          {event.registration_count || 0} registered
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 2 }}>
          Manage <ChevronRight size={14} aria-hidden="true" />
        </span>
      </div>
    </article>
  )
}
