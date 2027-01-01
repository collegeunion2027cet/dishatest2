import { useCallback, useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  loginWithEmail,
  loginWithGoogle,
  logoutUser,
} from '../../shared/firebaseApi.js'
import { useTitle } from '../../shared/hooks.js'
import { validators } from '../../shared/validators.js'
import CompleteProfileForm from '../components/CompleteProfileForm.jsx'
import GoogleSignInButton from '../components/GoogleSignInButton.jsx'
import PlayerProfileView from '../components/PlayerProfileView.jsx'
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
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loginTouched, setLoginTouched] = useState({})
  const [loginErrors, setLoginErrors] = useState({})

  useEffect(() => {
    setMode(defaultMode)
    setError('')
    setLoginTouched({})
    setLoginErrors({})
  }, [defaultMode])

  const [submitting, setSubmitting] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [error, setError] = useState('')
  const [feedback, setFeedback] = useState('')

  const redirectAfterAuth = useCallback(() => {
    if (from && from.startsWith('/')) {
      navigate(from, { replace: true })
    } else if (location.pathname !== '/profile') {
      navigate('/profile', { replace: true })
    }
  }, [from, location.pathname, navigate])

  useEffect(() => {
    if (
      !authLoading &&
      user?.profile_completed &&
      (location.pathname === '/login' || location.pathname === '/signup')
    ) {
      redirectAfterAuth()
    }
  }, [authLoading, user, location.pathname, redirectAfterAuth])

  const handleGoogleSignIn = async () => {
    try {
      setGoogleLoading(true)
      setError('')
      setFeedback('')
      const data = await loginWithGoogle()
      onAuthSuccess(data)
      if (!data.needsProfileCompletion) {
        redirectAfterAuth()
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setGoogleLoading(false)
    }
  }

  const validateLoginFields = (nextEmail, nextPassword) => {
    const errs = {}
    const emailErr = validators.email(nextEmail)
    if (emailErr) errs.email = emailErr
    const pwErr = validators.password(nextPassword)
    if (pwErr) errs.password = pwErr
    return errs
  }

  const updateLoginValidation = (nextEmail, nextPassword, activeTouched = loginTouched) => {
    const all = validateLoginFields(nextEmail, nextPassword)
    const visible = {}
    for (const key of Object.keys(all)) {
      if (activeTouched[key]) visible[key] = all[key]
    }
    setLoginErrors(visible)
  }

  const handleEmailSubmit = async (e) => {
    e.preventDefault()
    const allTouched = { email: true, password: true }
    setLoginTouched(allTouched)
    const errs = validateLoginFields(email, password)
    setLoginErrors(errs)
    if (errs.email) {
      document.getElementById('auth-email')?.focus()
      return
    }
    if (errs.password) {
      document.getElementById('auth-password')?.focus()
      return
    }

    try {
      setSubmitting(true)
      setError('')
      setFeedback('')
      const data = await loginWithEmail({ email, password })
      onAuthSuccess(data)
      if (data.user?.profile_completed) {
        redirectAfterAuth()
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
    setFeedback('')
    if (location.pathname === '/profile') {
      navigate('/login', { replace: true })
    }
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

  if (user && !user.profile_completed) {
    return (
      <div className="wrap page narrow">
        <h1 className="pixel">Player profile</h1>
        <p className="note">
          <strong>Complete CET Profile:</strong> add your mobile number,
          department, and password to register for DISHA CET 2027 events.
        </p>
        {feedback && <div className="alert-box ok">{feedback}</div>}

        <div className="panel">
          <CompleteProfileForm
            user={user}
            submitLabel={from ? 'SAVE & CONTINUE' : 'SAVE PROFILE'}
            onSuccess={(updatedData) => {
              onAuthSuccess(updatedData)
              setFeedback('Player profile saved.')
              redirectAfterAuth()
            }}
          />
        </div>
      </div>
    )
  }

  if (user) {
    return (
      <PlayerProfileView
        user={user}
        registrations={registrations}
        onAuthSuccess={onAuthSuccess}
        onLogout={handleLogout}
        initialFeedback={feedback}
      />
    )
  }

  return (
    <div className="wrap page narrow">
      <h1 className="pixel">
        {mode === 'signup' ? 'New player' : 'Player sign in'}
      </h1>
      <p className="note">
        {mode === 'signup'
          ? 'Continue with Google to save your profile, event entries, and leaderboard points.'
          : 'Sign in with Google or email & password to save your profile, event entries, and leaderboard points.'}
      </p>

      <div className="panel">
        {error && <div className="alert-box err">{error}</div>}

        <GoogleSignInButton
          onClick={handleGoogleSignIn}
          disabled={submitting}
          loading={googleLoading}
        />

        {mode === 'login' && <div className="auth-divider">or</div>}

        <div
          className="auth-tabs"
          role="tablist"
          aria-label="Auth mode"
          style={mode === 'signup' ? { marginTop: '1.3rem', marginBottom: 0 } : undefined}
        >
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

        {mode === 'login' && (
          <form onSubmit={handleEmailSubmit} noValidate>
            <Field
              id="auth-email"
              label="Email"
              type="email"
              autoComplete="email"
              value={email}
              error={loginErrors.email}
              onBlur={() => {
                const nextTouched = { ...loginTouched, email: true }
                setLoginTouched(nextTouched)
                updateLoginValidation(email, password, nextTouched)
              }}
              onChange={(e) => {
                const val = e.target.value
                setEmail(val)
                updateLoginValidation(val, password)
              }}
            />

            <Field
              id="auth-password"
              label="Password"
              type="password"
              autoComplete="current-password"
              value={password}
              minLength={6}
              error={loginErrors.password}
              onBlur={() => {
                const nextTouched = { ...loginTouched, password: true }
                setLoginTouched(nextTouched)
                updateLoginValidation(email, password, nextTouched)
              }}
              onChange={(e) => {
                const val = e.target.value
                setPassword(val)
                updateLoginValidation(email, val)
              }}
            />

            <button
              className="btn btn-yellow"
              type="submit"
              disabled={submitting || googleLoading}
            >
              {submitting ? 'LOADING...' : 'PRESS START'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
