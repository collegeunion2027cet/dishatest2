import { X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { loginWithEmail, loginWithGoogle } from '../../shared/firebaseApi.js'
import { validators } from '../../shared/validators.js'
import GoogleSignInButton from './GoogleSignInButton.jsx'
import Field from './UI/Field.jsx'

export default function LoginModal({
  open,
  onClose,
  onSuccess,
  defaultMode = 'login',
}) {
  const [mode, setMode] = useState(defaultMode)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [touched, setTouched] = useState({})
  const [fieldErrors, setFieldErrors] = useState({})
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)

  useEffect(() => {
    if (!open) return
    setMode(defaultMode)
    setError('')
    setFieldErrors({})
    setTouched({})
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, defaultMode, onClose])

  if (!open) return null

  const validateAll = (nextEmail, nextPw) => {
    const errs = {}
    const eErr = validators.email(nextEmail)
    if (eErr) errs.email = eErr
    const pErr = validators.password(nextPw)
    if (pErr) errs.password = pErr
    return errs
  }

  const updateValidation = (nextEmail, nextPw, activeTouched = touched) => {
    const all = validateAll(nextEmail, nextPw)
    const visible = {}
    for (const k of Object.keys(all)) {
      if (activeTouched[k]) visible[k] = all[k]
    }
    setFieldErrors(visible)
  }

  const handleGoogle = async () => {
    try {
      setGoogleLoading(true)
      setError('')
      const data = await loginWithGoogle()
      onSuccess(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setGoogleLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const allTouched = { email: true, password: true }
    setTouched(allTouched)
    const errs = validateAll(email, password)
    setFieldErrors(errs)
    if (Object.keys(errs).length > 0) return

    try {
      setSubmitting(true)
      setError('')
      const data = await loginWithEmail({ email, password })
      onSuccess(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div
      className="auth-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.()
      }}
    >
      <div className="panel auth-modal-card">
        <div className="auth-modal-head">
          <h2 id="auth-modal-title" className="pixel">
            {mode === 'signup' ? 'New player' : 'Player sign in'}
          </h2>
          {onClose && (
            <button
              type="button"
              className="auth-modal-close"
              onClick={onClose}
              aria-label="Close login popup"
            >
              <X size={18} />
            </button>
          )}
        </div>

        <p className="note" style={{ marginTop: 0 }}>
          {mode === 'signup'
            ? 'Continue with Google to save your profile, event entries, and leaderboard points.'
            : 'Sign in with Google or email & password to save your profile, event entries, and leaderboard points.'}
        </p>

        {error && <div className="alert-box err">{error}</div>}

        <GoogleSignInButton
          onClick={handleGoogle}
          disabled={submitting}
          loading={googleLoading}
        />

        {mode === 'login' && <div className="auth-divider">or</div>}

        <div
          className="auth-tabs"
          role="tablist"
          aria-label="Auth mode"
          style={
            mode === 'signup'
              ? { marginTop: '1.3rem', marginBottom: 0 }
              : undefined
          }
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
          <form onSubmit={handleSubmit} noValidate>
            <Field
              id="modal-login-email"
              label="Email"
              type="email"
              autoComplete="email"
              value={email}
              error={fieldErrors.email}
              onBlur={() => {
                const next = { ...touched, email: true }
                setTouched(next)
                updateValidation(email, password, next)
              }}
              onChange={(e) => {
                const val = e.target.value
                setEmail(val)
                updateValidation(val, password)
              }}
            />

            <Field
              id="modal-login-password"
              label="Password"
              type="password"
              autoComplete="current-password"
              value={password}
              error={fieldErrors.password}
              onBlur={() => {
                const next = { ...touched, password: true }
                setTouched(next)
                updateValidation(email, password, next)
              }}
              onChange={(e) => {
                const val = e.target.value
                setPassword(val)
                updateValidation(email, val)
              }}
            />

            <button
              type="submit"
              className="btn btn-yellow"
              style={{ width: '100%' }}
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
