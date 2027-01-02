import {
  ArrowLeft,
  Mail,
  Phone,
  Play,
  Users,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { categoryById } from '../../shared/categories.js'
import { POSITION_LABELS } from '../../shared/constants.js'
import {
  fetchEventDetail,
  getEventHintBySlug,
  unregisterFromEvent,
} from '../../shared/firebaseApi.js'
import { useTitle } from '../../shared/hooks.js'
import { useAuthModal } from '../AuthModalContext.jsx'
import PixelDataLoader from '../components/UI/PixelDataLoader.jsx'
import NotFoundPage from './NotFoundPage.jsx'

const STATUS_LABEL = {
  open: 'OPEN',
  closed: 'CLOSED',
  'coming-soon': 'SOON',
}
const TBA = 'To be announced'

export default function EventDetailPage({ user, onRegistrationChanged }) {
  const { requireLogin } = useAuthModal()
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
    if (!window.confirm(`Cancel your registration for ${event?.name || 'this event'}?`)) {
      return
    }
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

  useEffect(() => {
    if (!loading && !event && /permission|signed in/i.test(error || '')) {
      navigate('/login', {
        replace: true,
        state: { from: `/events/${slug}` },
      })
    }
  }, [loading, event, error, navigate, slug])

  if (loading) {
    const hint = getEventHintBySlug(slug)
    return (
      <div className="ev-page" style={{ '--accent': hint.color }}>
        <div className="ev-space-backdrop" aria-hidden="true">
          <div className="ev-space-nebula" />
          <div className="ev-space-stars ev-space-stars-far" />
          <div className="ev-space-stars ev-space-stars-near" />
        </div>
        <div className="wrap">
          <PixelDataLoader label="LOADING EVENT DETAILS" sprite={hint.sprite} />
        </div>
      </div>
    )
  }

  if (!event) {
    return error && error !== 'Event not found.' ? (
      <div className="wrap page ev-page">
        <div className="alert-box err">{error}</div>
        <div className="actions" style={{ justifyContent: 'flex-start' }}>
          <Link
            to="/login"
            state={{ from: `/events/${slug}` }}
            className="btn btn-yellow"
          >
            Login
          </Link>
          <Link to="/#categories" className="btn btn-ghost">
            Back to events
          </Link>
        </div>
      </div>
    ) : (
      <NotFoundPage />
    )
  }

  const cat = categoryById(event.category)
  const status = event.registrationStatus ?? 'open'
  const size = event.teamSize
  const results = event.results || []
  const coordinators =
    Array.isArray(event.coordinators) && event.coordinators.length > 0
      ? event.coordinators
      : Array.isArray(cat.coordinators) && cat.coordinators.length > 0
        ? cat.coordinators
        : event.contact &&
            (event.contact.name || event.contact.phone || event.contact.email)
          ? [event.contact]
          : []

  const participationText =
    event.eventType === 'team'
      ? `Team${size ? ` (${size.min}–${size.max})` : ''}`
      : event.eventType === 'individual'
        ? 'Individual'
        : TBA

  const darkButtonAccent = cat.id === 'technical' || cat.id === 'esports'

  return (
    <article
      className="ev-page"
      style={{
        '--accent': cat.color,
        '--btn-fg': darkButtonAccent ? '#f8fafc' : '#050505',
      }}
    >
      <div className="ev-space-backdrop" aria-hidden="true">
        <div className="ev-space-nebula" />
        <div className="ev-space-stars ev-space-stars-far" />
        <div className="ev-space-stars ev-space-stars-near" />
        <span className="ev-space-cross c1" />
        <span className="ev-space-cross c2" />
        <span className="ev-space-cross c3" />
        <span className="ev-space-cross c4" />
      </div>
      <div className="wrap">
        <div className="ev-topbar">
          <button
            type="button"
            className="btn btn-ghost btn-sm ev-back-btn"
            onClick={() =>
              window.history.state?.idx > 0
                ? navigate(-1)
                : navigate(`/category/${cat.id}`)
            }
          >
            <ArrowLeft size={15} aria-hidden="true" /> BACK TO {cat.label.toUpperCase()}
          </button>
        </div>

        {error && <div className="alert-box err">{error}</div>}
        {feedback && <div className="alert-box ok">{feedback}</div>}

        <header className="ev-hero">
          <div className="ev-hero-grid" aria-hidden="true" />
          <div className="ev-hero-scan" aria-hidden="true" />

          <div className="ev-hero-hud">
            <div className="ev-hero-cat">
              <span className="pixel ev-cat-tag">{cat.label}</span>
            </div>

            <span className={`ev-status-chip pixel is-${event.event_completed ? 'closed' : status}`}>
              <i aria-hidden="true" />
              {event.event_completed
                ? 'EVENT COMPLETED'
                : `REG: ${STATUS_LABEL[status] ?? 'OPEN'}`}
            </span>
          </div>

          <h1 className="ev-title pixel">{event.name}</h1>

          <p className="ev-lead">
            {event.fullDescription ?? event.description}
          </p>

          {(event.venue_announced || event.date_announced) && (
            <div className="alert-box ok" style={{ marginBottom: '1rem' }}>
              {event.venue_announced && (
                <span>
                  <strong>Venue Announced:</strong> {event.venue}
                </span>
              )}
              {event.date_announced && (
                <span>
                  {event.venue_announced ? ' · ' : ''}
                  <strong>Date:</strong> {event.event_date}
                  {event.event_time ? ` (${event.event_time})` : ''}
                </span>
              )}
            </div>
          )}

          <div className="ev-hero-footer">
            <div className="ev-hud-stat">
              <Users size={15} aria-hidden="true" />
              <span>{participationText}</span>
            </div>

            <div className="ev-hero-actions">
              {event.is_registered ? (
                <>
                  <div className="ev-reg-confirm is-inline">
                    <span className="pixel ev-reg-badge">✓ REGISTERED</span>
                    <p>
                      {user?.name} ({user?.department})
                      {event.registration_reference
                        ? ` · ${event.registration_reference}`
                        : ''}
                    </p>
                  </div>
                  {!event.event_completed && event.allow_cancel !== false ? (
                    <button
                      type="button"
                      className="btn btn-ghost ev-inline-cta"
                      disabled={submitting}
                      onClick={handleUnregister}
                    >
                      {submitting ? 'UPDATING...' : 'CANCEL REGISTRATION'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="btn ev-inline-cta"
                      disabled
                    >
                      {event.event_completed
                        ? 'EVENT COMPLETED'
                        : 'CANCELLATION CLOSED'}
                    </button>
                  )}
                </>
              ) : event.event_completed ? (
                <button type="button" className="btn ev-inline-cta" disabled>
                  EVENT COMPLETED
                </button>
              ) : status === 'open' ? (
                <Link
                  to={`/register/${event.slug}`}
                  className="btn btn-accent ev-inline-cta"
                  onClick={(e) => {
                    if (!user && !requireLogin(`/register/${event.slug}`)) {
                      e.preventDefault()
                    }
                  }}
                >
                  <Play size={14} fill="currentColor" aria-hidden="true" />
                  REGISTER NOW
                </Link>
              ) : (
                <button
                  type="button"
                  className="btn ev-inline-cta"
                  disabled
                >
                  {status === 'closed' ? 'REGISTRATION CLOSED' : 'OPENING SOON'}
                </button>
              )}
            </div>
          </div>
        </header>

        <div className="ev-layout is-single">
          <div className="ev-main">
            <section className="ev-panel" aria-labelledby="ev-rules-head">
              <div className="ev-panel-head">
                <h2 id="ev-rules-head" className="pixel">
                  <span aria-hidden="true">&gt;&gt;</span> RULES &amp; REGULATIONS
                </h2>
                {event.rules?.length > 0 && (
                  <span className="ev-count-tag pixel">
                    {event.rules.length} {event.rules.length === 1 ? 'RULE' : 'RULES'}
                  </span>
                )}
              </div>

              {event.rules?.length ? (
                <ol className="ev-rule-list">
                  {event.rules.map((r, idx) => (
                    <li key={`${idx}-${r}`} className="ev-rule-item">
                      <span className="ev-rule-num pixel" aria-hidden="true">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="ev-rule-text">{r}</span>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="ev-empty-note">
                  Official rules will be published here soon.
                </p>
              )}
            </section>

            {event.judgingCriteria?.length > 0 && (
              <section className="ev-panel" aria-labelledby="ev-judging-head">
                <div className="ev-panel-head">
                  <h2 id="ev-judging-head" className="pixel">
                    <span aria-hidden="true">&gt;&gt;</span> JUDGING CRITERIA
                  </h2>
                </div>
                <ul className="ev-criteria-list">
                  {event.judgingCriteria.map((criterion, idx) => (
                    <li key={`${idx}-${criterion}`} className="ev-criteria-item">
                      <span className="ev-diamond pixel" aria-hidden="true">
                        ◆
                      </span>
                      <span>{criterion}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section className="ev-panel" aria-labelledby="ev-results-head">
              <div className="ev-panel-head">
                <h2 id="ev-results-head" className="pixel">
                  <span aria-hidden="true">&gt;&gt;</span> Result
                </h2>
                {results.length > 0 && (
                  <span className="ev-count-tag pixel">FINALIZED</span>
                )}
              </div>

              {results.length === 0 ? (
                <div className="ev-pending-box" role="status" aria-live="polite">
                  <span className="ev-pending-led" aria-hidden="true" />
                  <span className="pixel ev-pending-text">
                    NOT YET ANNOUNCED
                    <span className="ev-pending-dots" aria-hidden="true">
                      <i>.</i>
                      <i>.</i>
                      <i>.</i>
                    </span>
                  </span>
                </div>
              ) : (
                <div className="ev-podium-list">
                  {results.map((winner) => (
                    <div
                      key={winner.position}
                      className={`ev-podium-row pos-${winner.position}`}
                    >
                      <div className="ev-podium-left">
                        <span className="ev-rank-badge pixel">
                          {POSITION_LABELS[winner.position] ||
                            `#${winner.position}`}
                        </span>
                        <div>
                          <div className="ev-winner-name">{winner.name}</div>
                          <div className="ev-winner-dept">
                            DEPT: {winner.department}
                          </div>
                        </div>
                      </div>
                      <div className="ev-podium-pts">
                        <div className="pixel ev-pts-player">
                          +{winner.individual_points ?? winner.points} PLAYER PTS
                        </div>
                        <div className="pixel ev-pts-dept">
                          +{winner.department_points ?? winner.points} DEPT PTS (
                          {winner.department})
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="ev-panel" aria-labelledby="ev-contact-head">
              <div className="ev-panel-head">
                <h2 id="ev-contact-head" className="pixel">
                  <span aria-hidden="true">&gt;&gt;</span> EVENT COORDINATORS
                </h2>
              </div>

              {coordinators.length > 0 ? (
                <div className="ev-coord-list">
                  {coordinators.map((coord, idx) => (
                    <div
                      key={`${coord.name || 'coord'}-${coord.phone || idx}`}
                      className="ev-coord-card"
                    >
                      {coord.name && (
                        <div className="ev-contact-name">{coord.name}</div>
                      )}
                      <div className="ev-contact-links">
                        {coord.phone && (
                          <a
                            href={`tel:${coord.phone}`}
                            className="ev-contact-chip"
                          >
                            <Phone size={14} aria-hidden="true" />
                            <span>{coord.phone}</span>
                          </a>
                        )}
                        {coord.email && (
                          <a
                            href={`mailto:${coord.email}`}
                            className="ev-contact-chip"
                          >
                            <Mail size={14} aria-hidden="true" />
                            <span>{coord.email}</span>
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="ev-empty-note">
                  Event coordinator contact details will be announced soon.
                </p>
              )}
            </section>
          </div>
        </div>
      </div>
    </article>
  )
}
