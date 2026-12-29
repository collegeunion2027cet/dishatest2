import { motion } from 'framer-motion'
import PixelSprite from './UI/PixelSprite.jsx'
import Reveal from './UI/Reveal.jsx'

export default function LeaderboardSection({ leaderboard, loading }) {
  const departments = leaderboard?.departments || []
  const individuals = leaderboard?.individuals || []

  return (
    <motion.section
      id="leaderboard"
      className="section wrap"
      aria-labelledby="leaderboard-title"
      initial={{ opacity: 0, y: 110 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
    >
      <Reveal>
        <p className="kicker pixel">LIVE STANDINGS</p>
        <h2 id="leaderboard-title" className="pixel">
          Leaderboards
        </h2>
        <p className="note">
          Showing sum total individual and department points awarded across all
          events.
        </p>
      </Reveal>

      {loading ? (
        <div className="panel" style={{ marginTop: '1.5rem' }}>
          <p className="pixel" style={{ fontSize: '.75rem', margin: 0 }}>
            LOADING SCOREBOARD...
          </p>
        </div>
      ) : (
        <div className="lb-grid">
          <Reveal className="panel" delay={0}>
            <div className="panel-head">
              <h3 className="pixel">Department Total Points</h3>
              <PixelSprite name="trophy" size={24} />
            </div>
            <div className="table-wrap">
              <table className="px-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Dept</th>
                    <th className="num">1st</th>
                    <th className="num">2nd</th>
                    <th className="num">3rd</th>
                    <th className="num">Total Pts</th>
                  </tr>
                </thead>
                <tbody>
                  {departments.map((dept, index) => (
                    <tr key={dept.department}>
                      <td>{index + 1}</td>
                      <td>
                        <strong>{dept.department}</strong>
                      </td>
                      <td className="num">{dept.first_places}</td>
                      <td className="num">{dept.second_places}</td>
                      <td className="num">{dept.third_places}</td>
                      <td className="num">{dept.total_points}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Reveal>

          <Reveal className="panel" delay={0.12}>
            <div className="panel-head">
              <h3 className="pixel">Individual Total Points</h3>
              <PixelSprite name="star" size={24} />
            </div>
            {individuals.length === 0 ? (
              <p className="lead" style={{ margin: 0 }}>
                No results announced yet. Podium winners will appear on the
                arcade board as soon as events finish.
              </p>
            ) : (
              <div className="table-wrap">
                <table className="px-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Player</th>
                      <th>Dept</th>
                      <th className="num">Podiums</th>
                      <th className="num">Total Pts</th>
                    </tr>
                  </thead>
                  <tbody>
                    {individuals.map((person, index) => (
                      <tr key={person.user_id}>
                        <td>{index + 1}</td>
                        <td>
                          <strong>{person.name}</strong>
                        </td>
                        <td>{person.department}</td>
                        <td className="num">{person.total_podiums}</td>
                        <td className="num">{person.total_points}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Reveal>
        </div>
      )}
    </motion.section>
  )
}
