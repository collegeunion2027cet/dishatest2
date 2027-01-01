import { motion } from 'framer-motion'
import { Menu, User, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import icon from '../../../assets/images/disha-icon.png'

const links = [
  { label: 'Home', to: '/' },
  { label: 'Events', to: '/#events' },
  { label: 'Leaderboard', to: '/#leaderboard' },
]

export default function Navbar({ user }) {
  const { pathname, hash, key } = useLocation()
  const [open, setOpen] = useState(false)

  useEffect(() => setOpen(false), [key])
  useEffect(() => {
    const esc = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [])

  const isActive = (to) => {
    if (
      to === '/#events' &&
      (pathname.startsWith('/events') ||
        pathname.startsWith('/category') ||
        pathname.startsWith('/register'))
    ) {
      return true
    }
    if (to === '/') return pathname === '/' && !hash
    return pathname === '/' && hash === to.slice(1)
  }

  return (
    <header className="nav">
      <div className="wrap nav-inner">
        <Link to="/" className="brand">
          <img src={icon} alt="" width="44" height="44" />
          <span className="pixel">
            DISHA<small>CET 2027</small>
          </span>
        </Link>
        <button
          className="nav-toggle"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls="main-nav"
          aria-label={open ? 'Close menu' : 'Open menu'}
        >
          {open ? <X /> : <Menu />}
        </button>
        <nav id="main-nav" className={open ? 'open' : ''} aria-label="Main">
          {links.map((l) => (
            <Link
              key={l.label}
              to={l.to}
              className={isActive(l.to) ? 'active' : ''}
              aria-current={isActive(l.to) ? 'page' : undefined}
            >
              {l.label}
              {isActive(l.to) && (
                <motion.span layoutId="nav-marker" className="nav-marker" />
              )}
            </Link>
          ))}
          <Link to={user ? '/profile' : '/login'} className="btn btn-yellow btn-sm">
            <User size={16} aria-hidden="true" />
            {user ? user.name?.split(' ')[0] || 'Player' : 'Login / Register'}
          </Link>
        </nav>
      </div>
    </header>
  )
}
