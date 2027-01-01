import { useEffect, useState } from 'react'
import { logoutUser, subscribeAdminAuth } from '../shared/firebaseApi.js'
import { usePathname } from '../shared/router.js'
import AdminHeader from './components/AdminHeader.jsx'
import AdminDashboardPage from './pages/AdminDashboardPage.jsx'
import AdminEventDetailPage from './pages/AdminEventDetailPage.jsx'
import AdminLoginPage from './pages/AdminLoginPage.jsx'

export default function AdminApp() {
  const { pathname } = usePathname()
  const eventMatch = pathname.match(/^\/admin\/events\/([^/]+)$/)

  const [authState, setAuthState] = useState({
    loading: true,
    admin: null,
    error: '',
  })

  useEffect(() => {
    const unsubscribe = subscribeAdminAuth((data) => {
      setAuthState({
        loading: false,
        admin: data.admin || null,
        error: data.error || '',
      })
    })
    return () => unsubscribe()
  }, [])

  const handleLogout = async () => {
    try {
      await logoutUser()
    } finally {
      setAuthState({ loading: false, admin: null, error: '' })
    }
  }

  if (authState.loading) {
    return (
      <div className="adm-shell">
        <div className="adm-login-wrap">
          <div className="adm-loading" role="status">
            <span className="adm-spinner" aria-hidden="true" />
            Checking admin access...
          </div>
        </div>
      </div>
    )
  }

  if (!authState.admin) {
    return (
      <div className="adm-shell">
        <AdminLoginPage
          initialError={authState.error}
          onAuthSuccess={(admin) =>
            setAuthState({ loading: false, admin, error: '' })
          }
        />
      </div>
    )
  }

  return (
    <div className="adm-shell">
      <AdminHeader admin={authState.admin} onLogout={handleLogout} />
      <main id="main" className="adm-main">
        {eventMatch ? (
          <AdminEventDetailPage slug={decodeURIComponent(eventMatch[1])} />
        ) : (
          <AdminDashboardPage />
        )}
      </main>
      <footer className="adm-footer">
        <div className="adm-wrap">
          DISHA CET 2027 &mdash; Organizer Admin Console
        </div>
      </footer>
    </div>
  )
}
