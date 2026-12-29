import { Link } from 'react-router-dom'
import icon from '../../assets/images/disha-icon.png'
import { categories } from '../../shared/categories.js'
import { site } from '../../shared/site.js'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer-cols">
          <div>
            <img src={icon} alt="DISHA" width="72" height="72" />
            <p>
              DISHA CET {site.year}. Press Start. Enter DISHA.
            </p>
          </div>
          <nav aria-label="Footer">
            <h2 className="pixel">QUEST MAP</h2>
            <Link to="/">Home</Link>
            <Link to="/#events">Events</Link>
            <Link to="/#leaderboard">Leaderboard</Link>
            <Link to="/login">Login / Register</Link>
          </nav>
          <nav aria-label="Categories">
            <h2 className="pixel">WORLDS</h2>
            {categories.map((c) => (
              <Link key={c.id} to={`/?category=${c.id}#events`}>
                {c.label}
              </Link>
            ))}
          </nav>
          <div>
            <h2 className="pixel">CONNECT</h2>
            {site.socials.map((s) =>
              s.url ? (
                <a key={s.label} href={s.url} target="_blank" rel="noreferrer">
                  {s.label}
                </a>
              ) : (
                <span key={s.label}>{s.label} — link coming soon</span>
              ),
            )}
          </div>
        </div>
        <p className="copy">© {site.year} DISHA CET. All rights reserved.</p>
      </div>
    </footer>
  )
}
