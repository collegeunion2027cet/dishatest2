import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { categoryById } from '../../shared/categories.js'
import {
  fetchEventDetail,
  getEventHintBySlug,
  loginWithGoogle,
  registerForEvent,
  unregisterFromEvent,
} from '../../shared/firebaseApi.js'
import { useTitle } from '../../shared/hooks.js'
import GoogleSignInButton from '../components/GoogleSignInButton.jsx'
import RegistrationForm from '../components/RegistrationForm/RegistrationForm.jsx'
import PixelDataLoader from '../components/UI/PixelDataLoader.jsx'
import PixelSprite from '../components/UI/PixelSprite.jsx'
import NotFoundPage from './NotFoundPage.jsx'

function RegisterFlow({ slug, user, onAuthSuccess, onRegistrationChanged }) {
  const [event, setEvent] = useState(null)
  const [loading, setLoading] = useState(true)
  const [draft, setDraft] = useState(null)
  const [step, setStep] = useState('form')
  const [result, setResult] = useState(null)
  const [busy, setBusy] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [error, setError] = useState('')

  useTitle(event && `Register: ${event.name}`)

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [step])

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        setLoading(true)
        const data = await fetchEventDetail(slug, user?.id || null)
        if (!cancelled) setEvent(data)
      } catch {
        if (!cancelled) setEvent(null)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [slug, user?.id])

  if (loading) {
    const hint = getEventHintBySlug(slug)
    return (
      <div className="wrap page narrow" style={{ '--accent': hint.color }}>
        <PixelDataLoader label="LOADING REGISTRATION GATE" sprite={hint.sprite} />
      </div>
    )
  }

  if (!event) return <NotFoundPage />

  const status = event.registrationStatus ?? 'open'
  if (status !== 'open') {
    return (
      <div className="wrap page center">
        <h1 className="pixel">Gate locked</h1>
        <p>
          Registration for {event.name} is{' '}
          {status === 'closed' ? 'closed' : 'not open yet'}.
        </p>
        <Link to="/?status=open#events" className="btn btn-yellow">
          See open events
        </Link>
      </div>
    )
  }

  const handleGoogleLogin = async () => {
    try {
      setGoogleLoading(true)
      setError('')
      const data = await loginWithGoogle()
      onAuthSuccess?.(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setGoogleLoading(false)
    }
  }

  const confirm = async () => {
    if (!draft || !user) return
    setBusy(true)
    setError('')
    try {
      const res = await registerForEvent(slug, user, draft)
      setResult(res)
      await onRegistrationChanged?.()
      setStep('done')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save registration.')
    } finally {
      setBusy(false)
    }
  }

  const stepIndex = { form: 0, review: 1, done: 2 }[step]
  const cat = categoryById(event.category)

  return (
    <div className="wrap page narrow">
      <p className="kicker pixel">{cat.label}</p>
      <h1 className="pixel">{event.name}</h1>

      <ol className="steps">
        {['Details', 'Confirm', 'Done'].map((s, i) => (
          <li
            key={s}
            className={i <= stepIndex ? 'on' : ''}
            aria-current={i === stepIndex ? 'step' : undefined}
          >
            {s}
          </li>
        ))}
      </ol>

      <div className="panel">
        {!user ? (
          <>
            <h2 className="pixel">Sign in to register</h2>
            <p className="note">
              Sign in with Google or your DISHA CET account so your entry is
              linked to your player profile and department leaderboard.
            </p>
            {error && <div className="alert-box err">{error}</div>}
            <GoogleSignInButton
              onClick={handleGoogleLogin}
              loading={googleLoading}
            />
            <div className="auth-divider">or</div>
            <Link
              to="/login"
              state={{ from: `/register/${event.slug}` }}
              className="btn btn-yellow"
            >
              Sign in / Create account with Email
            </Link>
          </>
        ) : event.is_registered && step !== 'done' ? (
          <div className="center">
            <PixelSprite name="trophy" size={64} />
            <h2 className="pixel" style={{ marginTop: '1rem' }}>
              ALREADY REGISTERED
            </h2>
            <p>
              You are already registered for {event.name} as{' '}
              <strong>{user.name}</strong> ({user.department || 'CET'}).
            </p>
            <div className="actions">
              <Link to={`/events/${event.slug}`} className="btn btn-yellow">
                Event details
              </Link>
              {event.allow_cancel !== false ? (
                <button
                  type="button"
                  className="btn btn-ghost"
                  disabled={busy}
                  onClick={async () => {
                    if (!window.confirm(`Cancel your registration for ${event.name}?`)) return
                    try {
                      setBusy(true)
                      setError('')
                      await unregisterFromEvent(slug, user.id)
                      const updated = await fetchEventDetail(slug, user.id)
                      setEvent(updated)
                      await onRegistrationChanged?.()
                    } catch (err) {
                      setError(err.message)
                    } finally {
                      setBusy(false)
                    }
                  }}
                >
                  {busy ? 'CANCELLING...' : 'Cancel registration'}
                </button>
              ) : (
                <button type="button" className="btn" disabled>
                  Cancellation closed
                </button>
              )}
            </div>
            {error && <div className="alert-box err" style={{ marginTop: '1rem' }}>{error}</div>}
          </div>
        ) : (
          <>
            {step === 'form' && (
              <RegistrationForm
                event={event}
                user={user}
                initial={draft}
                onReview={(p) => {
                  setDraft(p)
                  setStep('review')
                }}
              />
            )}

            {step === 'review' && draft && (
              <>
                <h2 className="pixel">Check your details</h2>
                <dl className="review">
                  {draft.metaDisplay?.map((item) => (
                    <div key={item.label} className="row">
                      <dt>{item.label}</dt>
                      <dd>{item.value}</dd>
                    </div>
                  ))}
                  <div className="row">
                    <dt>Name</dt>
                    <dd>{draft.participant.name}</dd>
                  </div>
                  <div className="row">
                    <dt>Email</dt>
                    <dd>{draft.participant.email}</dd>
                  </div>
                  <div className="row">
                    <dt>Mobile</dt>
                    <dd>{draft.participant.phone}</dd>
                  </div>
                  <div className="row">
                    <dt>Department</dt>
                    <dd>{draft.participant.department}</dd>
                  </div>
                  {draft.playerFieldKey &&
                    draft.participant.meta?.[draft.playerFieldKey] && (
                      <div className="row">
                        <dt>{draft.playerFieldLabel}</dt>
                        <dd>{draft.participant.meta[draft.playerFieldKey]}</dd>
                      </div>
                    )}
                  {draft.members?.map((m, i) => (
                    <div key={m.email || i} className="row">
                      <dt>Player {i + 2}</dt>
                      <dd>
                        {m.name} ({m.email})
                        {draft.playerFieldKey && m.meta?.[draft.playerFieldKey]
                          ? ` — ${m.meta[draft.playerFieldKey]}`
                          : ''}
                      </dd>
                    </div>
                  ))}
                </dl>
                {error && (
                  <p className="error" role="alert" style={{ marginTop: '1rem' }}>
                    {error}
                  </p>
                )}
                <div className="actions">
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => setStep('form')}
                    disabled={busy}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn btn-yellow"
                    onClick={confirm}
                    disabled={busy}
                  >
                    {busy ? (
                      <>
                        <span className="spinner" aria-hidden="true" /> SAVING...
                      </>
                    ) : (
                      'CONFIRM'
                    )}
                  </button>
                </div>
              </>
            )}

            {step === 'done' && result && (
              <div className="center success" role="status">
                {Array.from({ length: 10 }, (_, i) => (
                  <motion.span
                    key={i}
                    className="burst"
                    aria-hidden="true"
                    initial={{ x: 0, y: 0, opacity: 1 }}
                    animate={{
                      x: Math.cos(i * 0.628) * 150,
                      y: Math.sin(i * 0.628) * 100,
                      opacity: 0,
                    }}
                    transition={{ duration: 0.9 }}
                  >
                    <PixelSprite name={i % 2 ? 'coin' : 'star'} size={22} />
                  </motion.span>
                ))}
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring' }}
                >
                  <PixelSprite name="trophy" size={84} />
                </motion.div>
                <h2 className="pixel">QUEST ACCEPTED!</h2>
                <p>
                  Your registration for <strong>{event.name}</strong> is saved
                  to DISHA CET 2027.
                </p>
                <p className="pixel ref">{result.reference}</p>
                <div className="actions">
                  <Link to="/#events" className="btn btn-yellow">
                    More events
                  </Link>
                  <Link to={`/events/${event.slug}`} className="btn btn-ghost">
                    Event details
                  </Link>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

export default function RegisterPage({
  user,
  onAuthSuccess,
  onRegistrationChanged,
}) {
  const { slug } = useParams()
  return (
    <RegisterFlow
      key={slug}
      slug={slug}
      user={user}
      onAuthSuccess={onAuthSuccess}
      onRegistrationChanged={onRegistrationChanged}
    />
  )
}
