import { useState } from 'react'
import { loginWithGoogle, logoutUser } from '../../shared/firebaseApi.js'
import { navigate } from '../../shared/router.js'
import CompleteProfileForm from '../components/CompleteProfileForm.jsx'
import GoogleSignInButton from '../components/GoogleSignInButton.jsx'

export default function SignupPage({ user, onAuthSuccess, search }) {
  const [googleLoading, setGoogleLoading] = useState(false)
  const [error, setError] = useState('')
  const [pendingUser, setPendingUser] = useState(null)

  const params = new URLSearchParams(search || '')
  const nextPath = params.get('next') || '/profile'
  const safeNextPath = nextPath.startsWith('/') ? nextPath : '/profile'

  const activeIncompleteUser =
    pendingUser || (user && !user.profile_completed ? user : null)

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
            Add your mobile number, CET department, and password to finish setting up your Disha &apos;27 account.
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
          Continue with Google to set up your Disha &apos;27 account.
        </p>

        {error && <div className="alert">{error}</div>}

        <GoogleSignInButton
          onClick={handleGoogleSignIn}
          loading={googleLoading}
        />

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
