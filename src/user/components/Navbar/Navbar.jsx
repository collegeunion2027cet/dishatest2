import { motion } from 'framer-motion'
import { Menu, User, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import heroLogo from '../../../assets/images/disha-hero-logo.png'
import { useAuthModal } from '../../AuthModalContext.jsx'

const links = [
  { label: 'Home', to: '/' },
  { label: 'Events', to: '/#events' },
  { label: 'Leaderboard', to: '/#leaderboard' },
]

export default function Navbar({ user }) {
  const { requireLogin } = useAuthModal()
  const { pathname, hash, key } = useLocation()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => setOpen(false), [key, pathname, hash])

  useEffect(() => {
    const esc = (e) => e.key === 'Escape' && setOpen(false)
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('keydown', esc)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('keydown', esc)
      window.removeEventListener('scroll', onScroll)
    }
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
    <header className={`nav${scrolled ? ' is-scrolled' : ''}${open ? ' is-open' : ''}`}>
      <div className="wrap nav-inner">
        <Link to="/" className="brand" onClick={() => setOpen(false)}>
          <img
            src={heroLogo}
            alt=""
            className="brand-logo"
            width="38"
            height="38"
          />
          <span className="pixel brand-text">
            DISHA&apos;27
            <small>CET FRESHERS&apos; FEST</small>
          </span>
        </Link>

        <button
          type="button"
          className="nav-toggle"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-controls="main-nav"
          aria-label={open ? 'Close menu' : 'Open menu'}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>

        <nav id="main-nav" className={open ? 'open' : ''} aria-label="Main">
          <div className="nav-links-group">
            {links.map((l) => {
              const active = isActive(l.to)
              return (
                <Link
                  key={l.label}
                  to={l.to}
                  className={active ? 'active' : ''}
                  aria-current={active ? 'page' : undefined}
                  onClick={() => setOpen(false)}
                >
                  {l.label}
                  {active && (
                    <motion.span layoutId="nav-marker" className="nav-marker" />
                  )}
                </Link>
              )
            })}
          </div>

          <Link
            to={user ? '/profile' : '/login'}
            className="btn btn-yellow btn-sm nav-cta"
            onClick={(e) => {
              setOpen(false)
              if (!user && !requireLogin('/profile')) {
                e.preventDefault()
              }
            }}
          >
            <User size={15} aria-hidden="true" />
            <span>{user ? user.name?.split(' ')[0] || 'Profile' : 'Login'}</span>
          </Link>
        </nav>
      </div>
    </header>
  )
}
