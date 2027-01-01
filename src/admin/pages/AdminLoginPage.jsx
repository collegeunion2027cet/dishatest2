import { useState } from 'react'
import icon from '../../assets/images/disha-icon.png'
import {
  loginAdminWithEmail,
  loginAdminWithGoogle,
  logoutUser,
} from '../../shared/firebaseApi.js'
import { validators } from '../../shared/validators.js'

export default function AdminLoginPage({ onAuthSuccess, initialError = '' }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [error, setError] = useState(initialError)
  const [submitting, setSubmitting] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)

  const handleEmailSubmit = async (e) => {
    e.preventDefault()
    const errs = {}
    const emailErr = validators.email(email)
    if (emailErr) errs.email = emailErr
    const pwErr = validators.password(password)
    if (pwErr) errs.password = pwErr
    setFieldErrors(errs)

    if (Object.keys(errs).length > 0) {
      return
    }

    try {
      setSubmitting(true)
      setError('')
      const { admin } = await loginAdminWithEmail({ email, password })
      onAuthSuccess(admin)
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const handleGoogleSignIn = async () => {
    try {
      setGoogleLoading(true)
      setError('')
      const { admin } = await loginAdminWithGoogle()
      onAuthSuccess(admin)
    } catch (err) {
      setError(err.message)
    } finally {
      setGoogleLoading(false)
    }
  }

  return (
    <div className="adm-login-wrap">
      <div className="adm-login-card">
        <div className="adm-login-brand">
          <img src={icon} alt="" width="36" height="36" />
          <div>
            <h1>Admin Sign In</h1>
            <p>DISHA &apos;27 Organizer Console</p>
          </div>
        </div>

        {(error || initialError) && (
          <div className="adm-alert adm-alert-err">
            {error || initialError}
            {initialError && !error && (
              <div style={{ marginTop: '0.5rem' }}>
                <button
                  type="button"
                  className="adm-btn"
                  onClick={() => {
                    logoutUser().catch(() => {})
                    setError('')
                  }}
                >
                  Switch account
                </button>
              </div>
            )}
          </div>
        )}

        <form onSubmit={handleEmailSubmit} noValidate>
          <div className="adm-field">
            <label htmlFor="adm-login-email">Email</label>
            <input
              id="adm-login-email"
              type="email"
              autoComplete="email"
              placeholder="organizer@cet.ac.in"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                if (fieldErrors.email) {
                  setFieldErrors((prev) => ({
                    ...prev,
                    email: validators.email(e.target.value),
                  }))
                }
              }}
            />
            {fieldErrors.email && (
              <span className="adm-field-error">{fieldErrors.email}</span>
            )}
          </div>

          <div className="adm-field">
            <label htmlFor="adm-login-password">Password</label>
            <input
              id="adm-login-password"
              type="password"
              autoComplete="current-password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value)
                if (fieldErrors.password) {
                  setFieldErrors((prev) => ({
                    ...prev,
                    password: validators.password(e.target.value),
                  }))
                }
              }}
            />
            {fieldErrors.password && (
              <span className="adm-field-error">{fieldErrors.password}</span>
            )}
          </div>

          <button
            type="submit"
            className="adm-btn adm-btn-primary adm-btn-block"
            disabled={submitting || googleLoading}
            style={{ marginTop: '0.35rem' }}
          >
            {submitting ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <div className="adm-divider">or</div>

        <button
          type="button"
          className="adm-btn adm-btn-block"
          disabled={submitting || googleLoading}
          onClick={handleGoogleSignIn}
        >
          {googleLoading ? 'Connecting...' : 'Continue with Google'}
        </button>

        <p className="adm-login-note">
          Only accounts authorized in the <code>admin</code> / <code>admins</code>{' '}
          collection can access this console.
        </p>

        <div style={{ marginTop: '1rem', textAlign: 'center' }}>
          <a href="/" className="adm-back-link">
            Back to Public Site
          </a>
        </div>
      </div>
    </div>
  )
}
