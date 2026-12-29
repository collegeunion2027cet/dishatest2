import { useState } from 'react'
import { CET_DEPARTMENTS } from '../../shared/constants.js'
import {
  loginWithGoogle,
  logoutUser,
  signupWithEmail,
} from '../../shared/firebaseApi.js'
import { navigate } from '../../shared/router.js'
import CompleteProfileForm from '../components/CompleteProfileForm.jsx'
import GoogleSignInButton from '../components/GoogleSignInButton.jsx'

export default function SignupPage({ user, onAuthSuccess, search }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [mobile, setMobile] = useState('')
  const [department, setDepartment] = useState(CET_DEPARTMENTS[0].code)
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [error, setError] = useState('')
  const [pendingUser, setPendingUser] = useState(null)

  const params = new URLSearchParams(search || '')
  const nextPath = params.get('next') || '/profile'
  const safeNextPath = nextPath.startsWith('/') ? nextPath : '/profile'

  const activeIncompleteUser =
    pendingUser || (user && !user.profile_completed ? user : null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      setSubmitting(true)
      setError('')
      const data = await signupWithEmail({
        name,
        email,
        mobile,
        department,
        password,
      })
      onAuthSuccess(data)
      navigate(safeNextPath)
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
      const data = await loginWithGoogle()
      onAuthSuccess(data)
      if (data.needsProfileCompletion) {
        setPendingUser(data.user)
        return
      }
      navigate(safeNextPath)
    } catch (err) {
      setError(err.message)
    } finally {
      setGoogleLoading(false)
    }
  }

  if (activeIncompleteUser) {
    return (
      <div className="container page-container">
        <div className="auth-card">
          <span className="badge badge-solid">Almost Done</span>
          <h1 className="auth-title" style={{ marginTop: '12px' }}>
            Complete Profile
          </h1>
          <p className="auth-subtitle">
            Add your mobile number and CET department to finish setting up your Disha &apos;27 account.
          </p>

          <CompleteProfileForm
            user={activeIncompleteUser}
            onCancel={async () => {
              await logoutUser()
              setPendingUser(null)
              onAuthSuccess({ user: null, registrations: [] })
            }}
            onSuccess={(updatedData) => {
              setPendingUser(null)
              onAuthSuccess(updatedData)
              navigate(safeNextPath)
            }}
          />
        </div>
      </div>
    )
  }

  return (
    <div className="container page-container">
      <div className="auth-card">
        <span className="badge">Create Account</span>
        <h1 className="auth-title" style={{ marginTop: '12px' }}>
          Sign Up
        </h1>
        <p className="auth-subtitle">
          Sign up quickly with Google or enter your CET fresher details below.
        </p>

        {error && <div className="alert">{error}</div>}

        <GoogleSignInButton
          onClick={handleGoogleSignIn}
          disabled={submitting}
          loading={googleLoading}
          label="Sign up with Google"
        />

        <div className="auth-divider">or</div>

        <form className="form-stack" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="signup-name">Full Name</label>
            <input
              id="signup-name"
              type="text"
              className="input"
              placeholder="Your full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="signup-email">Email ID</label>
            <input
              id="signup-email"
              type="email"
              className="input"
              placeholder="you@cet.ac.in"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="signup-mobile">Mobile Number</label>
            <input
              id="signup-mobile"
              type="tel"
              className="input"
              placeholder="10-digit mobile number"
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="signup-dept">Department</label>
            <select
              id="signup-dept"
              className="select"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              required
            >
              {CET_DEPARTMENTS.map((dept) => (
                <option key={dept.code} value={dept.code}>
                  {dept.label}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="signup-password">Password</label>
            <input
              id="signup-password"
              type="password"
              className="input"
              placeholder="Minimum 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={6}
              required
            />
          </div>

          <button
            type="submit"
            className="btn"
            disabled={submitting || googleLoading}
          >
            {submitting ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <div
          style={{
            marginTop: '24px',
            paddingTop: '20px',
            borderTop: '1.5px solid #000000',
            display: 'grid',
            gap: '10px',
          }}
        >
          <span style={{ fontSize: '14px', color: 'var(--muted)' }}>
            Already have an account?
          </span>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() =>
              navigate(
                params.get('next')
                  ? `/login?next=${encodeURIComponent(params.get('next'))}`
                  : '/login',
              )
            }
          >
            Back to Login
          </button>
        </div>
      </div>
    </div>
  )
}
