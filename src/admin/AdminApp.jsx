import { MotionConfig } from 'framer-motion'
import { usePathname } from '../shared/router.js'
import Backdrop from '../user/components/Backdrop/Backdrop.jsx'
import AdminHeader from './components/AdminHeader.jsx'
import AdminDashboardPage from './pages/AdminDashboardPage.jsx'
import AdminEventDetailPage from './pages/AdminEventDetailPage.jsx'

export default function AdminApp() {
  const { pathname } = usePathname()
  const eventMatch = pathname.match(/^\/admin\/events\/([^/]+)$/)

  return (
    <MotionConfig reducedMotion="user">
      <Backdrop />
      <AdminHeader />
      <main id="main">
        {eventMatch ? (
          <AdminEventDetailPage slug={decodeURIComponent(eventMatch[1])} />
        ) : (
          <AdminDashboardPage />
        )}
      </main>
      <footer className="footer">
        <div className="wrap">
          <p className="copy pixel" style={{ fontSize: '.68rem' }}>
            DISHA CET 2027 &mdash; ORGANIZER ADMIN CONSOLE
          </p>
        </div>
      </footer>
      <div className="crt" aria-hidden="true" />
    </MotionConfig>
  )
}
