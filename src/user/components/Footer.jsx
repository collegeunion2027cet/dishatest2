import { ArrowUp } from 'lucide-react'
import { Link } from 'react-router-dom'
import icon from '../../assets/images/disha-icon.png'
import { site } from '../../shared/site.js'

function InstagramIcon({ size = 20 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  )
}

function LinkedinIcon({ size = 20 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect x="2" y="9" width="4" height="12" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  )
}

const SOCIAL_ICONS = [
  { key: 'instagram', label: 'Instagram', Icon: InstagramIcon },
  { key: 'linkedin', label: 'LinkedIn', Icon: LinkedinIcon },
]

export default function Footer() {
  const scrollTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const socialUrlMap = new Map(
    (site.socials || []).map((s) => [String(s.label).toLowerCase(), s.url]),
  )

  return (
    <footer className="footer">
      <div className="footer-stars" aria-hidden="true" />
      <div className="wrap footer-inner">
        <div className="footer-grid">
          <div className="footer-brand">
            <Link to="/" className="footer-logo">
              <img src={icon} alt="DISHA CET" width="56" height="56" />
              <span className="pixel">
                DISHA {site.year}
                <small>CET FRESHERS&apos; FEST</small>
              </span>
            </Link>
            <p className="footer-desc">
              120+ events across 10 categories at College of Engineering
              Trivandrum — flagship stages, arts, music, tech, and sports.
            </p>
            <div className="footer-cta-row">
              <Link to="/#categories" className="btn btn-yellow btn-sm">
                Categories
              </Link>
              <Link to="/#leaderboard" className="btn btn-ghost btn-sm">
                Leaderboard
              </Link>
            </div>
          </div>

          <nav className="footer-col" aria-label="Explore">
            <h2 className="pixel">EXPLORE</h2>
            <ul className="footer-list">
              <li>
                <Link to="/">Home</Link>
              </li>
              <li>
                <Link to="/#categories">Event Categories</Link>
              </li>
              <li>
                <Link to="/#main-fs-fashion-show">Main Events</Link>
              </li>
              <li>
                <Link to="/#leaderboard">Leaderboard</Link>
              </li>
              <li>
                <Link to="/login">Login / Profile</Link>
              </li>
            </ul>
          </nav>

          <div className="footer-col">
            <h2 className="pixel">CONNECT</h2>
            <div className="footer-social-icons" aria-label="Social media">
              {SOCIAL_ICONS.map((item) => {
                const url = socialUrlMap.get(item.key)
                const IconComp = item.Icon
                const content = (
                  <>
                    <IconComp size={20} aria-hidden="true" />
                    <span>{item.label}</span>
                  </>
                )
                return url ? (
                  <a
                    key={item.key}
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    className="footer-social-btn"
                    aria-label={item.label}
                  >
                    {content}
                  </a>
                ) : (
                  <span
                    key={item.key}
                    className="footer-social-btn is-pending"
                    aria-label={item.label}
                  >
                    {content}
                  </span>
                )
              })}
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p className="copy">
            &copy; {site.year} DISHA CET &middot; College of Engineering Trivandrum
          </p>

          <button
            type="button"
            className="btn btn-ghost btn-sm footer-top-btn"
            onClick={scrollTop}
            aria-label="Back to top"
          >
            <ArrowUp size={14} aria-hidden="true" /> Top
          </button>
        </div>
      </div>
    </footer>
  )
}
