import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { CET_DEPARTMENTS, POSITION_LABELS } from '../../shared/constants.js'
import {
  loginWithEmail,
  loginWithGoogle,
  logoutUser,
  signupWithEmail,
} from '../../shared/firebaseApi.js'
import { useTitle } from '../../shared/hooks.js'
import CompleteProfileForm from '../components/CompleteProfileForm.jsx'
import GoogleSignInButton from '../components/GoogleSignInButton.jsx'
import Field from '../components/UI/Field.jsx'

export default function LoginPage({
  user,
  registrations = [],
  authLoading,
  onAuthSuccess,
  defaultMode = 'login',
}) {
  useTitle(user ? 'Player profile' : 'Player sign in')
  const navigate = useNavigate()
  const location = useLocation()
  const params = new URLSearchParams(location.search || '')
  const from =
    location.state?.from || params.get('next') || undefined

  const [mode, setMode] = useState(defaultMode)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [mobile, setMobile] = useState('')
  const [department, setDepartment] = useState(CET_DEPARTMENTS[0].code)
  const [password, setPassword] = useState('')

  const [submitting, setSubmitting] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [editingProfile, setEditingProfile] = useState(false)
  const [error, setError] = useState('')
  const [feedback, setFeedback] = useState('')

  const redirectIfFrom = () => {
    if (from && from.startsWith('/')) {
      navigate(from)
    }
  }

  const handleGoogleSignIn = async () => {
    try {
      setGoogleLoading(true)
      setError('')
      setFeedback('')
      const data = await loginWithGoogle()
      onAuthSuccess(data)
      if (!data.needsProfileCompletion) {
        redirectIfFrom()
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setGoogleLoading(false)
    }
  }

  const handleEmailSubmit = async (e) => {
    e.preventDefault()
    try {
      setSubmitting(true)
      setError('')
      setFeedback('')
      const data =
        mode === 'signup'
          ? await signupWithEmail({ name, email, mobile, department, password })
          : await loginWithEmail({ email, password })
      onAuthSuccess(data)
      if (data.user?.profile_completed) {
        redirectIfFrom()
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const handleLogout = async () => {
    await logoutUser()
    onAuthSuccess({ user: null, registrations: [] })
    setEditingProfile(false)
    setFeedback('')
  }

  if (authLoading) {
    return (
      <div className="wrap page narrow">
        <div className="panel">
          <p className="pixel" style={{ fontSize: '.75rem', margin: 0 }}>
            CHECKING PLAYER SESSION...
          </p>
        </div>
      </div>
    )
  }

  if (user) {
    const showProfileEditor = !user.profile_completed || editingProfile
    return (
      <div className="wrap page narrow">
        <h1 className="pixel">Player profile</h1>
        {!user.profile_completed && (
          <p className="note">
            <strong>Complete CET Profile:</strong> add your mobile number and
            department to register for DISHA CET 2027 events.
          </p>
        )}
        {feedback && <div className="alert-box ok">{feedback}</div>}

        <div className="panel">
          {showProfileEditor ? (
            <CompleteProfileForm
              user={user}
              submitLabel={from ? 'SAVE & CONTINUE' : 'SAVE PROFILE'}
              onCancel={
                user.profile_completed
                  ? () => setEditingProfile(false)
                  : undefined
              }
              onSuccess={(updatedData) => {
                onAuthSuccess(updatedData)
                setEditingProfile(false)
                setFeedback('Player profile saved.')
                redirectIfFrom()
              }}
            />
          ) : (
            <>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  gap: '1rem',
                  flexWrap: 'wrap',
                }}
              >
                <div>
                  <p style={{ margin: '0 0 .3rem' }}>
                    <strong>{user.name}</strong>
                    <br />
                    {user.email}
                  </p>
                  <p style={{ margin: 0, color: 'var(--muted)' }}>
                    Dept: <strong>{user.department}</strong> &bull; Mobile:{' '}
                    <strong>{user.mobile}</strong> &bull; Score:{' '}
                    <strong style={{ color: 'var(--yellow)' }}>
                      {user.total_points ?? 0} pts
                    </strong>
                  </p>
                </div>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => {
                    setFeedback('')
                    setEditingProfile(true)
                  }}
                >
                  Edit profile
                </button>
              </div>
            </>
          )}

          <h2 className="pixel" style={{ marginTop: '1.8rem' }}>
            My entries ({registrations.length})
          </h2>
          {registrations.length ? (
            <ul>
              {registrations.map((r) => (
                <li key={r.registration_id} style={{ marginBottom: '.45rem' }}>
                  <Link to={`/events/${r.slug}`}>{r.title}</Link>
                  {r.category ? ` · ${r.category}` : ''}
                  {r.reference ? ` · ${r.reference}` : ''}
                  {r.result_position && (
                    <span
                      className="badge"
                      style={{ marginLeft: '.5rem', '--accent': '#ffd447' }}
                    >
                      {POSITION_LABELS[r.result_position]} (+{r.result_points}{' '}
                      pts)
                    </span>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p>
              No entries yet. <Link to="/#events">Pick an event</Link>.
            </p>
          )}

          <div className="actions" style={{ justifyContent: 'flex-start' }}>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={handleLogout}
            >
              Sign out
            </button>
            <Link to="/#events" className="btn btn-yellow">
              Browse events
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="wrap page narrow">
      <h1 className="pixel">
        {mode === 'signup' ? 'New player' : 'Player sign in'}
      </h1>
      <p className="note">
        Sign in with Google or email &amp; password. Your profile, event
        entries, and leaderboard points sync with Firebase.
      </p>

      <div className="panel">
        {error && <div className="alert-box err">{error}</div>}

        <GoogleSignInButton
          onClick={handleGoogleSignIn}
          disabled={submitting}
          loading={googleLoading}
        />

        <div className="auth-divider">or</div>

        <div className="auth-tabs" role="tablist" aria-label="Auth mode">
          <button
            type="button"
            className={`btn btn-sm ${mode === 'login' ? 'btn-yellow' : 'btn-ghost'}`}
            onClick={() => {
              setError('')
              setMode('login')
            }}
          >
            Login
          </button>
          <button
            type="button"
            className={`btn btn-sm ${mode === 'signup' ? 'btn-yellow' : 'btn-ghost'}`}
            onClick={() => {
              setError('')
              setMode('signup')
            }}
          >
            Sign Up
          </button>
        </div>

        <form onSubmit={handleEmailSubmit}>
          {mode === 'signup' && (
            <Field
              id="auth-name"
              label="Full name"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          )}

          <Field
            id="auth-email"
            label="Email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          {mode === 'signup' && (
            <>
              <Field
                id="auth-mobile"
                label="Mobile number"
                type="tel"
                autoComplete="tel"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
              />
              <div className="field">
                <label htmlFor="auth-dept">
                  Department<span aria-hidden="true"> *</span>
                </label>
                <select
                  id="auth-dept"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  required
                >
                  {CET_DEPARTMENTS.map((d) => (
                    <option key={d.code} value={d.code}>
                      {d.label}
                    </option>
                  ))}
                </select>
              </div>
            </>
          )}

          <Field
            id="auth-password"
            label="Password"
            type="password"
            autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
            value={password}
            minLength={6}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button
            className="btn btn-yellow"
            type="submit"
            disabled={submitting || googleLoading}
          >
            {submitting
              ? 'LOADING...'
              : mode === 'signup'
                ? 'CREATE PLAYER'
                : 'PRESS START'}
          </button>
        </form>
      </div>
    </div>
  )
}
