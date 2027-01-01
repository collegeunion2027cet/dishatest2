import { ArrowLeft, Download } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { categoryById } from '../../shared/categories.js'
import { CET_DEPARTMENTS, POSITION_LABELS } from '../../shared/constants.js'
import {
  announceEventResults,
  clearEventResults,
  downloadRegistrationsExcel,
  fetchAdminEventDetail,
  getEventHintBySlug,
} from '../../shared/firebaseApi.js'
import { navigate } from '../../shared/router.js'
import PixelDataLoader from '../../user/components/UI/PixelDataLoader.jsx'

function buildInitialPlacements(event, existingResults) {
  const defaults = {
    1: event?.points?.first ?? 10,
    2: event?.points?.second ?? 6,
    3: event?.points?.third ?? 4,
  }
  return [1, 2, 3].map((pos) => {
    const found = existingResults.find((r) => r.position === pos)
    return {
      position: pos,
      userId: found?.user_id?.toString() || '',
      department: found?.department || '',
      individualPoints:
        found?.individual_points ?? found?.points ?? defaults[pos],
      departmentPoints:
        found?.department_points ?? found?.points ?? defaults[pos],
    }
  })
}

export default function AdminEventDetailPage({ slug }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [feedback, setFeedback] = useState('')

  const [placements, setPlacements] = useState(() =>
    buildInitialPlacements(null, []),
  )

  const loadDetails = useCallback(async () => {
    try {
      setLoading(true)
      setError('')
      const payload = await fetchAdminEventDetail(slug)
      setData(payload)
      setPlacements(
        buildInitialPlacements(payload.event, payload.results || []),
      )
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [slug])

  useEffect(() => {
    loadDetails()
  }, [loadDetails])

  const updatePlacement = (position, patch) => {
    setPlacements((prev) =>
      prev.map((item) =>
        item.position === position ? { ...item, ...patch } : item,
      ),
    )
  }

  const handleWinnerChange = (position, userId, registrations) => {
    const selected = registrations.find((s) => s.user_id === userId)
    updatePlacement(position, {
      userId,
      department: selected?.department || '',
    })
  }

  const handleAnnounceResults = async (e) => {
    e.preventDefault()
    try {
      setSaving(true)
      setError('')
      setFeedback('')
      await announceEventResults(slug, placements)
      setFeedback(
        'Results announced. Individual & department leaderboards updated.',
      )
      await loadDetails()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleClearResults = async () => {
    try {
      setSaving(true)
      setError('')
      setFeedback('')
      await clearEventResults(slug)
      setFeedback('Event results cleared.')
      await loadDetails()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    const hint = getEventHintBySlug(slug)
    return (
      <div className="wrap page" style={{ '--accent': hint.color }}>
        <PixelDataLoader label="LOADING EVENT CONSOLE" sprite={hint.sprite} />
      </div>
    )
  }

  if (!data?.event) {
    return (
      <div className="wrap page">
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => navigate('/admin')}
        >
          <ArrowLeft size={16} aria-hidden="true" /> Back to All Events
        </button>
        <div className="alert-box err" style={{ marginTop: '1rem' }}>
          {error || 'Event not found.'}
        </div>
      </div>
    )
  }

  const { event, registrations, results } = data
  const cat = categoryById(event.category)

  return (
    <div className="wrap page" style={{ '--accent': cat.color }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
          marginBottom: '1.5rem',
        }}
      >
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => navigate('/admin')}
        >
          <ArrowLeft size={16} aria-hidden="true" /> Back to All Events
        </button>

        <button
          type="button"
          className="btn btn-yellow btn-sm"
          onClick={() => downloadRegistrationsExcel(event.slug, registrations)}
        >
          <Download size={16} aria-hidden="true" /> Download Excel (.xlsx) (
          {registrations.length})
        </button>
      </div>

      {error && <div className="alert-box err">{error}</div>}
      {feedback && <div className="alert-box ok">{feedback}</div>}

      <div className="panel" style={{ marginBottom: '1.5rem' }}>
        <span className="badge">{cat.label}</span>
        <h1 className="pixel" style={{ marginTop: '.8rem' }}>
          {event.title}
        </h1>
        <p style={{ margin: 0, color: 'var(--muted)' }}>
          {event.event_date} &bull; {event.venue} &bull;{' '}
          {event.participation_type}
        </p>
      </div>

      <div className="detail">
        <div className="panel">
          <div className="panel-head">
            <h2 className="pixel" style={{ margin: 0 }}>
              Registered Students ({registrations.length})
            </h2>
          </div>

          {registrations.length === 0 ? (
            <p className="lead" style={{ margin: 0 }}>
              No students have registered for {event.title} yet.
            </p>
          ) : (
            <div className="table-wrap">
              <table className="px-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Mobile</th>
                    <th>Dept</th>
                    <th>Ref</th>
                  </tr>
                </thead>
                <tbody>
                  {registrations.map((student, idx) => (
                    <tr key={student.registration_id}>
                      <td>{idx + 1}</td>
                      <td>
                        <strong>{student.name}</strong>
                        {student.team_name && (
                          <div
                            style={{ fontSize: '.82rem', color: 'var(--muted)' }}
                          >
                            Team: {student.team_name}
                          </div>
                        )}
                      </td>
                      <td>{student.email}</td>
                      <td>{student.mobile}</td>
                      <td>{student.department}</td>
                      <td style={{ fontSize: '.82rem', color: 'var(--orange)' }}>
                        {student.reference || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <aside className="panel facts">
          <h2
            className="pixel"
            style={{ margin: 0, fontSize: '.9rem', color: 'var(--yellow)' }}
          >
            Award Points &amp; Results
          </h2>
          <p style={{ margin: 0, color: 'var(--muted)', fontSize: '.9rem' }}>
            Select winners and specify the individual points and department
            points awarded. Both leaderboards sum these totals across events.
          </p>

          {registrations.length === 0 ? (
            <div className="alert-box" style={{ marginBottom: 0 }}>
              At least one registered student is required before announcing
              winners.
            </div>
          ) : (
            <form onSubmit={handleAnnounceResults}>
              {placements.map((slot) => (
                <div
                  key={slot.position}
                  style={{
                    padding: '.85rem',
                    marginBottom: '1rem',
                    background: 'var(--navy)',
                    border: '2px solid #2b3a6b',
                  }}
                >
                  <div
                    className="pixel"
                    style={{
                      fontSize: '.7rem',
                      color: 'var(--green)',
                      marginBottom: '.65rem',
                    }}
                  >
                    {POSITION_LABELS[slot.position]}
                  </div>

                  <div className="field" style={{ marginBottom: '.7rem' }}>
                    <label htmlFor={`winner-${slot.position}`}>
                      Winner{slot.position === 1 ? ' *' : ' (Optional)'}
                    </label>
                    <select
                      id={`winner-${slot.position}`}
                      value={slot.userId}
                      onChange={(e) =>
                        handleWinnerChange(
                          slot.position,
                          e.target.value,
                          registrations,
                        )
                      }
                      required={slot.position === 1}
                    >
                      <option value="">
                        {slot.position === 1
                          ? '-- Select 1st Place --'
                          : '-- Optional / None --'}
                      </option>
                      {registrations.map((s) => (
                        <option key={s.user_id} value={s.user_id}>
                          {s.name} ({s.department}) — {s.email}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="field" style={{ marginBottom: '.7rem' }}>
                    <label htmlFor={`dept-${slot.position}`}>
                      Respective Department
                    </label>
                    <select
                      id={`dept-${slot.position}`}
                      value={slot.department}
                      onChange={(e) =>
                        updatePlacement(slot.position, {
                          department: e.target.value,
                        })
                      }
                      disabled={!slot.userId}
                    >
                      <option value="">-- Auto from winner --</option>
                      {CET_DEPARTMENTS.map((d) => (
                        <option key={d.code} value={d.code}>
                          {d.code}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr',
                      gap: '.6rem',
                    }}
                  >
                    <div className="field" style={{ marginBottom: 0 }}>
                      <label htmlFor={`ind-pts-${slot.position}`}>
                        Individual Pts
                      </label>
                      <input
                        id={`ind-pts-${slot.position}`}
                        type="number"
                        min="0"
                        step="1"
                        value={slot.individualPoints}
                        onChange={(e) =>
                          updatePlacement(slot.position, {
                            individualPoints: e.target.value,
                          })
                        }
                        disabled={!slot.userId}
                        required={Boolean(slot.userId)}
                      />
                    </div>

                    <div className="field" style={{ marginBottom: 0 }}>
                      <label htmlFor={`dept-pts-${slot.position}`}>
                        Dept Pts
                      </label>
                      <input
                        id={`dept-pts-${slot.position}`}
                        type="number"
                        min="0"
                        step="1"
                        value={slot.departmentPoints}
                        onChange={(e) =>
                          updatePlacement(slot.position, {
                            departmentPoints: e.target.value,
                          })
                        }
                        disabled={!slot.userId}
                        required={Boolean(slot.userId)}
                      />
                    </div>
                  </div>
                </div>
              ))}

              <div style={{ display: 'grid', gap: '.7rem' }}>
                <button
                  type="submit"
                  className="btn btn-yellow"
                  disabled={saving}
                >
                  {saving ? 'PUBLISHING...' : 'ANNOUNCE RESULTS'}
                </button>
                {results.length > 0 && (
                  <button
                    type="button"
                    className="btn btn-ghost"
                    disabled={saving}
                    onClick={handleClearResults}
                  >
                    CLEAR RESULTS
                  </button>
                )}
              </div>
            </form>
          )}

          {results.length > 0 && (
            <div style={{ marginTop: '.8rem' }}>
              <h3
                className="pixel"
                style={{ fontSize: '.75rem', color: 'var(--green)' }}
              >
                Published Winners
              </h3>
              <div className="podium-list">
                {results.map((winner) => (
                  <div key={winner.position} className="podium-row">
                    <div>
                      <span className="badge">
                        {POSITION_LABELS[winner.position]}
                      </span>
                      <div style={{ marginTop: '.35rem', fontWeight: 700 }}>
                        {winner.name}
                      </div>
                      <div style={{ fontSize: '.85rem', color: 'var(--muted)' }}>
                        Dept: {winner.department}
                      </div>
                    </div>
                    <div
                      style={{
                        textAlign: 'right',
                        fontSize: '.78rem',
                        lineHeight: 1.5,
                      }}
                    >
                      <div className="pixel" style={{ fontSize: '.65rem', color: 'var(--yellow)' }}>
                        +{winner.individual_points} IND
                      </div>
                      <div className="pixel" style={{ fontSize: '.65rem', color: 'var(--green)' }}>
                        +{winner.department_points} DEPT
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  )
}
