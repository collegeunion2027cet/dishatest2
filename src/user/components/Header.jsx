import { navigate } from '../../shared/router.js'

export default function Header({ user, currentPath }) {
  const scrollToSection = (sectionId) => {
    if (currentPath !== '/') {
      navigate('/')
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' })
      }, 60)
      return
    }
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <header className="site-header">
      <div className="container header-inner">
        <div
          className="brand"
          role="button"
          tabIndex={0}
          onClick={() => navigate('/')}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') navigate('/')
          }}
        >
          <span className="brand-mark">DISHA &apos;27</span>
          <span className="brand-sub">CET Freshers&apos; Fest</span>
        </div>

        <nav className="nav-links" aria-label="Primary navigation">
          <button
            type="button"
            className={`nav-link ${currentPath === '/' ? 'active' : ''}`}
            onClick={() => navigate('/')}
          >
            Home
          </button>
          <button
            type="button"
            className="nav-link"
            onClick={() => scrollToSection('leaderboard')}
          >
            Leaderboard
          </button>
          <button
            type="button"
            className="nav-link"
            onClick={() => scrollToSection('events')}
          >
            Events
          </button>
        </nav>

        <div className="header-actions">
          {user ? (
            <button
              type="button"
              className={`btn btn-sm ${currentPath === '/profile' ? 'btn-outline' : ''}`}
              onClick={() => navigate('/profile')}
            >
              Profile ({user.name?.split(' ')[0] || 'Student'})
            </button>
          ) : (
            <button
              type="button"
              className={`btn btn-sm ${currentPath === '/login' || currentPath === '/signup' ? 'btn-outline' : ''}`}
              onClick={() => navigate('/login')}
            >
              Login
            </button>
          )}
        </div>
      </div>
    </header>
  )
}
