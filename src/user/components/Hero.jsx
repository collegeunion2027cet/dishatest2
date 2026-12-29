export default function Hero({ eventCount, categoryCount }) {
  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <section className="hero-section">
      <div className="container hero-grid">
        <div>
          <span className="hero-kicker">College of Engineering Trivandrum</span>
          <h1 className="hero-title">DISHA &apos;27</h1>
          <p className="hero-subtitle">
            The official freshers&apos; fest of CET. Compete across {categoryCount}{' '}
            categories, earn points for your department, and track live standings.
          </p>
          <div className="hero-cta">
            <button
              type="button"
              className="btn"
              onClick={() => scrollTo('events')}
            >
              Explore Events
            </button>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => scrollTo('leaderboard')}
            >
              View Leaderboard
            </button>
          </div>
        </div>

        <aside className="hero-meta-box" aria-label="Fest overview">
          <div className="hero-meta-row">
            <span className="hero-meta-label">Edition</span>
            <span className="hero-meta-val">Disha 2027</span>
          </div>
          <div className="hero-meta-row">
            <span className="hero-meta-label">Venue</span>
            <span className="hero-meta-val">CET Campus, Trivandrum</span>
          </div>
          <div className="hero-meta-row">
            <span className="hero-meta-label">Categories</span>
            <span className="hero-meta-val">{categoryCount} Divisions</span>
          </div>
          <div className="hero-meta-row">
            <span className="hero-meta-label">Total Events</span>
            <span className="hero-meta-val">{eventCount} Competitions</span>
          </div>
          <div className="hero-meta-row">
            <span className="hero-meta-label">Points Rule</span>
            <span className="hero-meta-val">1st: 10 | 2nd: 6 | 3rd: 4</span>
          </div>
        </aside>
      </div>
    </section>
  )
}
