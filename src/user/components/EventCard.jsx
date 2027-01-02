import { ArrowRight } from 'lucide-react'
import { memo } from 'react'
import { Link } from 'react-router-dom'
import { categoryById } from '../../shared/categories.js'
import { useAuthModal } from '../AuthModalContext.jsx'

function EventCard({ event }) {
  const { requireLogin } = useAuthModal()
  const cat = categoryById(event.category)
  const status = event.registrationStatus ?? 'open'
  const title = event.name || event.title
  const eventPath = `/events/${event.slug}`
  const registerPath = `/register/${event.slug}`

  const isTeam =
    event.eventType === 'team' ||
    Boolean(event.teamSize && Number(event.teamSize.max) > 1)
  const formatTag = isTeam ? 'TEAM' : 'SOLO'

  const statusTag = event.event_completed
    ? 'DONE'
    : event.is_registered
      ? 'JOINED'
      : status === 'open'
        ? 'OPEN'
        : status === 'closed'
          ? 'CLOSED'
          : 'SOON'

  const shortCat = String(cat.label || cat.id)
    .replace(/\s+events$/i, '')
    .toUpperCase()

  const titleLen = title.length
  const screenSize =
    titleLen > 24 ? 'is-xs' : titleLen > 16 ? 'is-sm' : titleLen > 10 ? 'is-md' : 'is-lg'

  const guardNav = (target) => (e) => {
    if (!requireLogin(target)) {
      e.preventDefault()
    }
  }

  return (
    <article
      className="bit-card"
      style={{ '--accent': cat.color }}
    >
      <div className="bit-screen-wrap">
        <div className="bit-notch" aria-hidden="true">
          <div className="bit-meter">
            <i className="on" />
            <i className="on" />
            <i className="on" />
            <i className="on" />
            <i className="on" />
            <i className="on" />
            <i />
            <i />
          </div>
          <span className="bit-lvl">{shortCat}</span>
        </div>

        <Link
          to={eventPath}
          className="bit-screen"
          tabIndex={-1}
          aria-hidden="true"
        >
          <span className={`bit-screen-title pixel ${screenSize}`}>
            {title}
          </span>
        </Link>
      </div>

      <div className="bit-body">
        <div className="bit-meta">
          <span>DISHA 2027 &bull; {formatTag}</span>
          <span>{statusTag}</span>
        </div>

        <h3 className="bit-title">
          <Link to={eventPath}>{title}</Link>
        </h3>

        <div className="bit-foot">
          <div className="bit-foot-left">
            <span className="bit-barcode" aria-hidden="true">
              <i /><i /><i /><i /><i /><i /><i />
            </span>
            <Link
              to={eventPath}
              className="bit-btn-outline"
              aria-label={`View guidelines for ${title}`}
            >
              Rules
            </Link>
          </div>

          {event.event_completed ? (
            <button type="button" className="bit-btn-solid is-disabled" disabled>
              Done
            </button>
          ) : event.is_registered ? (
            <Link
              to={eventPath}
              className="bit-btn-solid"
              aria-label={`Registered for ${title}`}
              onClick={guardNav(eventPath)}
            >
              Joined
            </Link>
          ) : status === 'open' ? (
            <Link
              to={registerPath}
              className="bit-btn-solid"
              aria-label={`Register for ${title}`}
              onClick={guardNav(registerPath)}
            >
              Register <ArrowRight size={13} aria-hidden="true" />
            </Link>
          ) : (
            <button type="button" className="bit-btn-solid is-disabled" disabled>
              {status === 'closed' ? 'Closed' : 'Soon'}
            </button>
          )}
        </div>
      </div>
    </article>
  )
}

export default memo(EventCard)
