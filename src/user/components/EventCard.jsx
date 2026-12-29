import { User, Users } from 'lucide-react'
import { memo } from 'react'
import { Link } from 'react-router-dom'
import { categoryById } from '../../shared/categories.js'
import EventCover from './EventDetails/EventCover.jsx'

const STATUS_LABEL = {
  open: 'Open',
  closed: 'Closed',
  'coming-soon': 'Coming soon',
}

function EventCard({ event }) {
  const cat = categoryById(event.category)
  const status = event.registrationStatus ?? 'open'
  const Icon = event.eventType === 'team' ? Users : User

  return (
    <article className="card" style={{ '--accent': cat.color }}>
      <Link
        to={`/events/${event.slug}`}
        className="card-img"
        tabIndex={-1}
        aria-hidden="true"
      >
        <EventCover event={event} />
      </Link>
      <span className="badge cat-badge">{cat.label}</span>
      <div className="card-body">
        <h3>
          <Link to={`/events/${event.slug}`}>{event.name || event.title}</Link>
        </h3>
        <p>{event.description || event.summary}</p>
        <div className="meta">
          <span>
            <Icon size={14} aria-hidden="true" />{' '}
            {event.eventType === 'team' ? 'Team' : 'Individual'}
          </span>
          <span className={`status ${status}`}>
            {event.is_registered ? 'Registered' : STATUS_LABEL[status]}
          </span>
        </div>
        <div className="card-actions">
          <Link
            to={`/events/${event.slug}`}
            className="btn btn-ghost btn-sm"
            aria-label={`View details of ${event.name || event.title}`}
          >
            View Details
          </Link>
          {event.is_registered ? (
            <Link
              to={`/events/${event.slug}`}
              className="btn btn-yellow btn-sm"
              aria-label={`Registered for ${event.name || event.title}`}
            >
              Registered
            </Link>
          ) : status === 'open' ? (
            <Link
              to={`/register/${event.slug}`}
              className="btn btn-accent btn-sm"
              aria-label={`Register for ${event.name || event.title}`}
            >
              Register
            </Link>
          ) : (
            <button type="button" className="btn btn-sm" disabled>
              {status === 'closed' ? 'Closed' : 'Soon'}
            </button>
          )}
        </div>
      </div>
    </article>
  )
}

export default memo(EventCard)
