import { useCallback, useEffect, useState } from 'react'
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom'
import {
  refreshCurrentUser,
  subscribeAuthState,
} from '../shared/firebaseApi.js'
import { AuthModalContext } from './AuthModalContext.jsx'
import LoginModal from './components/LoginModal.jsx'
import MainLayout from './MainLayout.jsx'
import CategoryEventsPage from './pages/CategoryEventsPage.jsx'
import EventDetailPage from './pages/EventDetailPage.jsx'
import HomePage from './pages/HomePage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'
import RegisterPage from './pages/RegisterPage.jsx'

function ToSection({ id }) {
  const { search } = useLocation()
  return <Navigate to={{ pathname: '/', search, hash: `#${id}` }} replace />
}

export default function UserApp() {
  const navigate = useNavigate()
  const [authState, setAuthState] = useState({
    loading: true,
    user: null,
    registrations: [],
    error: '',
  })
  const [loginPrompt, setLoginPrompt] = useState({
    open: false,
    redirectTo: '',
  })

  useEffect(() => {
    const unsubscribe = subscribeAuthState((data) => {
      setAuthState({
        loading: false,
        user: data.user || null,
        registrations: data.registrations || [],
        error: data.error || '',
      })
    })
    return () => unsubscribe()
  }, [])

  const refreshMe = useCallback(async () => {
    try {
      const data = await refreshCurrentUser()
      setAuthState({
        loading: false,
        user: data.user || null,
        registrations: data.registrations || [],
        error: '',
      })
    } catch (err) {
      setAuthState({
        loading: false,
        user: null,
        registrations: [],
        error: err.message || '',
      })
    }
  }, [])

  const handleAuthSuccess = (data) => {
    setAuthState({
      loading: false,
      user: data.user || null,
      registrations: data.registrations || [],
      error: '',
    })
  }

  const requireLogin = useCallback(
    (redirectTo) => {
      if (authState.user) return true
      setLoginPrompt({ open: true, redirectTo: redirectTo || '' })
      return false
    },
    [authState.user],
  )

  const handleModalAuthSuccess = (data) => {
    const target = loginPrompt.redirectTo
    handleAuthSuccess(data)
    setLoginPrompt({ open: false, redirectTo: '' })
    if (data.needsProfileCompletion) {
      navigate('/profile', {
        state: target ? { from: target } : undefined,
      })
      return
    }
    if (target) {
      navigate(target)
    }
  }

  return (
    <AuthModalContext.Provider value={{ requireLogin }}>
      <Routes>
      <Route
        element={
          <MainLayout user={authState.user} authError={authState.error} />
        }
      >
        <Route index element={<HomePage user={authState.user} />} />
        <Route path="events" element={<ToSection id="events" />} />
        <Route
          path="category/:categoryId"
          element={<CategoryEventsPage user={authState.user} />}
        />
        <Route
          path="events/:slug"
          element={
            <EventDetailPage
              user={authState.user}
              onRegistrationChanged={refreshMe}
            />
          }
        />
        <Route
          path="register/:slug"
          element={
            <RegisterPage
              user={authState.user}
              onAuthSuccess={handleAuthSuccess}
              onRegistrationChanged={refreshMe}
            />
          }
        />
        <Route path="about" element={<ToSection id="about" />} />
        <Route
          path="login"
          element={
            <LoginPage
              user={authState.user}
              registrations={authState.registrations}
              authLoading={authState.loading}
              onAuthSuccess={handleAuthSuccess}
              defaultMode="login"
            />
          }
        />
        <Route
          path="signup"
          element={
            <LoginPage
              user={authState.user}
              registrations={authState.registrations}
              authLoading={authState.loading}
              onAuthSuccess={handleAuthSuccess}
              defaultMode="signup"
            />
          }
        />
        <Route
          path="profile"
          element={
            <LoginPage
              user={authState.user}
              registrations={authState.registrations}
              authLoading={authState.loading}
              onAuthSuccess={handleAuthSuccess}
              defaultMode="login"
            />
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
    <LoginModal
      open={loginPrompt.open}
      onClose={() => setLoginPrompt({ open: false, redirectTo: '' })}
      onSuccess={handleModalAuthSuccess}
    />
  </AuthModalContext.Provider>
  )
}
