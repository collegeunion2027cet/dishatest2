import { ArrowRight } from 'lucide-react'
import { memo } from 'react'
import { Link } from 'react-router-dom'
import { categoryById } from '../../shared/categories.js'
import { useAuthModal } from '../AuthModalContext.jsx'
import EventCover from './EventDetails/EventCover.jsx'

function EventCard({ event }) {
  const { requireLogin } = useAuthModal()
  const cat = categoryById(event.category)
  const status = event.registrationStatus ?? 'open'
  const title = event.name || event.title
  const eventPath = `/events/${event.slug}`
  const registerPath = `/register/${event.slug}`

  const darkButtonAccent = cat.id === 'technical' || cat.id === 'esports'

  const guardNav = (target) => (e) => {
    if (!requireLogin(target)) {
      e.preventDefault()
    }
  }

  return (
    <article
      className="pro-card"
      style={{
        '--accent': cat.color,
        '--btn-fg': darkButtonAccent ? '#f8fafc' : '#050505',
      }}
    >
      <Link
        to={eventPath}
        className="pro-card-media"
        tabIndex={-1}
        aria-hidden="true"
        onClick={guardNav(eventPath)}
      >
        <EventCover event={event} />
      </Link>

      <div className="pro-card-body">
        <h3 className="pro-card-title">
          <Link to={eventPath} onClick={guardNav(eventPath)}>
            {title}
          </Link>
        </h3>

        <div className="pro-card-actions">
          <Link
            to={eventPath}
            className="btn btn-ghost btn-sm"
            aria-label={`View guidelines for ${title}`}
            onClick={guardNav(eventPath)}
          >
            Guidelines
          </Link>
          {event.event_completed ? (
            <button type="button" className="btn btn-sm" disabled>
              Completed
            </button>
          ) : event.is_registered ? (
            <Link
              to={eventPath}
              className="btn btn-yellow btn-sm"
              aria-label={`Registered for ${title}`}
              onClick={guardNav(eventPath)}
            >
              Registered
            </Link>
          ) : status === 'open' ? (
            <Link
              to={registerPath}
              className="btn btn-accent btn-sm"
              aria-label={`Register for ${title}`}
              onClick={guardNav(registerPath)}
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
