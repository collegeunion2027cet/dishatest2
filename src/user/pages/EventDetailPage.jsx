import {
  ArrowLeft,
  CalendarDays,
  Coins,
  MapPin,
  Trophy,
  UserCheck,
  Users,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { categoryById } from '../../shared/categories.js'
import { POSITION_LABELS } from '../../shared/constants.js'
import {
  fetchEventDetail,
  unregisterFromEvent,
} from '../../shared/firebaseApi.js'
import { useTitle } from '../../shared/hooks.js'
import EventCover from '../components/EventDetails/EventCover.jsx'
import NotFoundPage from './NotFoundPage.jsx'

const STATUS_LABEL = {
  open: 'Open',
  closed: 'Closed',
  'coming-soon': 'Coming soon',
}
const TBA = 'To be announced'

export default function EventDetailPage({ user, onRegistrationChanged }) {
  const { slug } = useParams()
  const navigate = useNavigate()
  const [event, setEvent] = useState(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [feedback, setFeedback] = useState('')

  useTitle(event?.name)

  useEffect(() => {
    let cancelled = false

    async function fetchEvent() {
      try {
        setLoading(true)
        setError('')
        const data = await fetchEventDetail(slug, user?.id || null)
        if (!cancelled) setEvent(data)
      } catch (err) {
        if (!cancelled) setError(err.message)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    fetchEvent()
    return () => {
      cancelled = true
    }
  }, [slug, user?.id])

  const handleUnregister = async () => {
    try {
      setSubmitting(true)
      setError('')
      setFeedback('')
      await unregisterFromEvent(slug, user.id)
      const refreshed = await fetchEventDetail(slug, user.id)
      setEvent(refreshed)
      setFeedback('Registration cancelled.')
      await onRegistrationChanged?.()
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="wrap page">
        <div className="panel">
          <p className="pixel" style={{ fontSize: '.75rem', margin: 0 }}>
            LOADING EVENT...
          </p>
        </div>
      </div>
    )
  }

  if (!event) {
    return error && error !== 'Event not found.' ? (
      <div className="wrap page">
        <div className="alert-box err">{error}</div>
        <Link to="/#events" className="btn btn-yellow">
          Back to events
        </Link>
      </div>
    ) : (
      <NotFoundPage />
    )
  }

  const cat = categoryById(event.category)
  const status = event.registrationStatus ?? 'open'
  const size = event.teamSize
  const results = event.results || []

  const facts = [
    {
      icon: CalendarDays,
      label: 'Date & time',
      value:
        [event.date, event.time].filter(Boolean).join(', ') ||
        event.event_date ||
        TBA,
    },
    { icon: MapPin, label: 'Venue', value: event.venue ?? TBA },
    {
      icon: Users,
      label: 'Participation',
      value:
        event.eventType === 'team'
          ? `Team${size ? ` of ${size.min}–${size.max}` : ''}`
          : event.eventType === 'individual'
            ? 'Individual'
            : TBA,
    },
    {
      icon: Coins,
      label: 'Registration fee',
      value:
        event.registrationFee === undefined
          ? TBA
          : event.registrationFee === 0
            ? 'Free'
            : `₹${event.registrationFee}`,
    },
    { icon: Trophy, label: 'Prizes', value: event.prizes ?? TBA },
    { icon: UserCheck, label: 'Eligibility', value: event.eligibility ?? TBA },
  ]

  return (
    <article className="wrap page" style={{ '--accent': cat.color }}>
      <button
        type="button"
        className="btn btn-ghost btn-sm"
        onClick={() =>
          window.history.state?.idx > 0
            ? navigate(-1)
            : navigate(`/category/${cat.id}`)
        }
      >
        <ArrowLeft size={16} aria-hidden="true" /> Back to {cat.label}
      </button>

      {error && (
        <div className="alert-box err" style={{ marginTop: '1rem' }}>
          {error}
        </div>
      )}
      {feedback && (
        <div className="alert-box ok" style={{ marginTop: '1rem' }}>
          {feedback}
        </div>
      )}

      <div className="detail">
        <div>
          <div className="detail-cover">
            <EventCover event={event} />
          </div>
          <span className="badge">{cat.label}</span>
          <h1 className="pixel">{event.name}</h1>
          <p className="lead">{event.fullDescription ?? event.description}</p>

          <h2 className="pixel">Rules &amp; regulations</h2>
          {event.rules?.length ? (
            <ol>
              {event.rules.map((r, idx) => (
                <li key={`${idx}-${r}`}>{r}</li>
              ))}
            </ol>
          ) : (
            <p>Rules will be published when announced.</p>
          )}
          {event.judgingCriteria?.length > 0 && (
            <>
              <h2 className="pixel">Judging criteria</h2>
              <ul>
                {event.judgingCriteria.map((criterion, idx) => (
                  <li key={`${idx}-${criterion}`}>{criterion}</li>
                ))}
              </ul>
            </>
          )}

          <h2 className="pixel">Results</h2>
          {results.length === 0 ? (
            <p>
              Results have not been announced yet. Podium winners will appear
              here once published by the organizers.
            </p>
          ) : (
            <div className="podium-list">
              {results.map((winner) => (
                <div key={winner.position} className="podium-row">
                  <div>
                    <span className="badge">
                      {POSITION_LABELS[winner.position] ||
                        `#${winner.position}`}
                    </span>
                    <div style={{ marginTop: '.45rem', fontWeight: 700 }}>
                      {winner.name}
                    </div>
                    <div style={{ color: 'var(--muted)', fontSize: '.9rem' }}>
                      Department: {winner.department}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div
                      className="pixel"
                      style={{ fontSize: '.7rem', color: 'var(--yellow)' }}
                    >
                      +{winner.individual_points ?? winner.points} player pts
                    </div>
                    <div
                      className="pixel"
                      style={{
                        fontSize: '.62rem',
                        color: 'var(--green)',
                        marginTop: '.3rem',
                      }}
                    >
                      +{winner.department_points ?? winner.points} dept pts (
                      {winner.department})
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <h2 className="pixel">Contact</h2>
          <p>
            {event.contact
              ? [event.contact.name, event.contact.phone, event.contact.email]
                  .filter(Boolean)
                  .join(' · ')
              : 'Event coordinator details will be announced.'}
          </p>
        </div>

        <aside className="panel facts">
          <span className={`status ${status}`}>
            Registration: {STATUS_LABEL[status]}
          </span>
          <dl>
            {facts.map((f) => (
              <div key={f.label}>
                <dt>
                  <f.icon size={16} aria-hidden="true" /> {f.label}
                </dt>
                <dd>{f.value}</dd>
              </div>
            ))}
            <div>
              <dt>
                <Users size={16} aria-hidden="true" /> Registered players
              </dt>
              <dd>{event.registration_count ?? 0}</dd>
            </div>
          </dl>

          {event.is_registered ? (
            <>
              <div className="alert-box ok" style={{ marginBottom: 0 }}>
                Registered as {user?.name} ({user?.department})
                {event.registration_reference
                  ? ` · ${event.registration_reference}`
                  : ''}
              </div>
              <button
                type="button"
                className="btn btn-ghost"
                disabled={submitting}
                onClick={handleUnregister}
              >
                {submitting ? 'UPDATING...' : 'CANCEL REGISTRATION'}
              </button>
            </>
          ) : status === 'open' ? (
            <Link to={`/register/${event.slug}`} className="btn btn-yellow">
              REGISTER NOW
            </Link>
          ) : (
            <button type="button" className="btn" disabled>
              {status === 'closed' ? 'Registration closed' : 'Opening soon'}
            </button>
          )}
        </aside>
      </div>
    </article>
  )
}
