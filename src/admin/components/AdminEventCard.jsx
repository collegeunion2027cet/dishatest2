import { Users } from 'lucide-react'
import { categoryById } from '../../shared/categories.js'
import { navigate } from '../../shared/router.js'
import EventCover from '../../user/components/EventDetails/EventCover.jsx'

export default function AdminEventCard({ event }) {
  const openEvent = () => navigate(`/admin/events/${event.slug}`)
  const cat = categoryById(event.category)

  return (
    <article
      className="card"
      style={{ '--accent': cat.color, cursor: 'pointer' }}
      onClick={openEvent}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') openEvent()
      }}
      tabIndex={0}
      role="button"
    >
      <div className="card-img">
        <EventCover event={event} />
      </div>
      <span className="badge cat-badge">{cat.label}</span>
      <div className="card-body">
        <h3>
          <a
            href={`/admin/events/${event.slug}`}
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              openEvent()
            }}
          >
            {event.title}
          </a>
        </h3>
        <p>{event.event_date} &bull; {event.venue}</p>
        <div className="meta">
          <span>
            <Users size={14} aria-hidden="true" /> {event.registration_count}{' '}
            registered
          </span>
          <span className={`status ${event.results_announced ? 'open' : 'coming-soon'}`}>
            {event.results_announced ? 'Announced' : 'Pending'}
          </span>
        </div>
        <div className="card-actions" style={{ gridTemplateColumns: '1fr' }}>
          <span className="btn btn-accent btn-sm">Manage Event</span>
        </div>
      </div>
    </article>
  )
}
