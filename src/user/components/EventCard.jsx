import { ArrowRight, MapPin, ScrollText, User, Users } from 'lucide-react'
import { memo } from 'react'
import { Link } from 'react-router-dom'
import { categoryById } from '../../shared/categories.js'
import EventCover from './EventDetails/EventCover.jsx'

const STATUS_LABEL = {
  open: 'Open',
  closed: 'Closed',
  'coming-soon': 'Soon',
}

function EventCard({ event }) {
  const cat = categoryById(event.category)
  const status = event.registrationStatus ?? 'open'
  const isTeam = event.eventType === 'team'
  const TypeIcon = isTeam ? Users : User
  const title = event.name || event.title
  const rulesCount = Array.isArray(event.rules) ? event.rules.length : 0

  return (
    <article className="pro-card" style={{ '--accent': cat.color }}>
      <Link
        to={`/events/${event.slug}`}
        className="pro-card-media"
        tabIndex={-1}
        aria-hidden="true"
      >
        <EventCover event={event} />
        <span className="pro-card-type">
          <TypeIcon size={12} aria-hidden="true" />
          <span>{event.participation_type || (isTeam ? 'Team' : 'Solo')}</span>
        </span>
        <span
          className={`pro-card-status ${event.is_registered ? 'is-registered' : `is-${status}`}`}
        >
          <i aria-hidden="true" />
          {event.is_registered ? 'Registered' : STATUS_LABEL[status] || 'Open'}
        </span>
      </Link>

      <div className="pro-card-body">
        <h3 className="pro-card-title">
          <Link to={`/events/${event.slug}`}>{title}</Link>
        </h3>

        <p className="pro-card-desc">
          {event.summary || event.description}
        </p>

        <div className="pro-card-meta">
          <span>
            <MapPin size={13} aria-hidden="true" />
            {event.venue || 'Campus Venue'}
          </span>
          {rulesCount > 0 && (
            <span>
              <ScrollText size={13} aria-hidden="true" />
              {rulesCount} {rulesCount === 1 ? 'rule' : 'rules'}
            </span>
          )}
        </div>

        <div className="pro-card-actions">
          <Link
            to={`/events/${event.slug}`}
            className="btn btn-ghost btn-sm"
            aria-label={`View guidelines for ${title}`}
          >
            Guidelines
          </Link>
          {event.is_registered ? (
            <Link
              to={`/events/${event.slug}`}
              className="btn btn-yellow btn-sm"
              aria-label={`Registered for ${title}`}
            >
              Registered
            </Link>
          ) : status === 'open' ? (
            <Link
              to={`/register/${event.slug}`}
              className="btn btn-accent btn-sm"
              aria-label={`Register for ${title}`}
            >
              Register <ArrowRight size={13} aria-hidden="true" />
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
