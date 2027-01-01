import { ArrowLeft, Download } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { categoryById } from '../../shared/categories.js'
import { CET_DEPARTMENTS, POSITION_LABELS } from '../../shared/constants.js'
import {
  announceEventResults,
  clearEventResults,
  downloadRegistrationsExcel,
  fetchAdminEventDetail,
  setEventAllowCancel,
  setEventCompleted,
  setEventRegistrationStatus,
  updateEventVenueAndSchedule,
} from '../../shared/firebaseApi.js'
import { navigate } from '../../shared/router.js'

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
  const [venueInput, setVenueInput] = useState('')
  const [dateInput, setDateInput] = useState('')
  const [timeInput, setTimeInput] = useState('')
  const [updatingMeta, setUpdatingMeta] = useState(false)

  const loadDetails = useCallback(async () => {
    try {
      setLoading(true)
      setError('')
      const payload = await fetchAdminEventDetail(slug)
      setData(payload)
      setVenueInput(payload.event?.venue || '')
      setDateInput(
        payload.event?.date_announced ? payload.event?.event_date || '' : '',
      )
      setTimeInput(payload.event?.event_time || '')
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

  const handleSaveVenue = async (e) => {
    e.preventDefault()
    try {
      setUpdatingMeta(true)
      setError('')
      setFeedback('')
      await updateEventVenueAndSchedule(slug, {
        venue: venueInput,
        event_date: dateInput,
        event_time: timeInput,
      })
      setFeedback('Venue and schedule announced.')
      await loadDetails()
    } catch (err) {
      setError(err.message)
    } finally {
      setUpdatingMeta(false)
    }
  }

  const handleToggleRegistration = async () => {
    const isClosed = data?.event?.registrationStatus === 'closed'
    const nextStatus = isClosed ? 'open' : 'closed'
    try {
      setUpdatingMeta(true)
      setError('')
      setFeedback('')
      await setEventRegistrationStatus(slug, nextStatus)
      setFeedback(
        nextStatus === 'closed'
          ? 'Registration closed for this event.'
          : 'Registration re-opened for this event.',
      )
      await loadDetails()
    } catch (err) {
      setError(err.message)
    } finally {
      setUpdatingMeta(false)
    }
  }

  const handleToggleCancel = async () => {
    const allowCancel = data?.event?.allow_cancel !== false
    const nextAllow = !allowCancel
    try {
      setUpdatingMeta(true)
      setError('')
      setFeedback('')
      await setEventAllowCancel(slug, nextAllow)
      setFeedback(
        nextAllow
          ? 'Cancel registration re-opened for registered students.'
          : 'Cancel registration closed. Registered students can no longer cancel.',
      )
      await loadDetails()
    } catch (err) {
      setError(err.message)
    } finally {
      setUpdatingMeta(false)
    }
  }

  const handleToggleCompleted = async () => {
    const isCompleted = Boolean(data?.event?.event_completed)
    const nextCompleted = !isCompleted
    try {
      setUpdatingMeta(true)
      setError('')
      setFeedback('')
      await setEventCompleted(slug, nextCompleted)
      setFeedback(
        nextCompleted
          ? 'Event marked as completed. Registration and cancellation are closed.'
          : 'Event marked as active again.',
      )
      await loadDetails()
    } catch (err) {
      setError(err.message)
    } finally {
      setUpdatingMeta(false)
    }
  }

  if (loading) {
    return (
      <div className="adm-wrap">
        <div className="adm-loading" role="status">
          <span className="adm-spinner" aria-hidden="true" />
          Loading event details...
        </div>
      </div>
    )
  }

  if (!data?.event) {
    return (
      <div className="adm-wrap">
        <button
          type="button"
          className="adm-btn"
          onClick={() => navigate('/admin')}
        >
          <ArrowLeft size={15} aria-hidden="true" /> Back to All Events
        </button>
        <div className="adm-alert adm-alert-err" style={{ marginTop: '1rem' }}>
          {error || 'Event not found.'}
        </div>
      </div>
    )
  }

  const { event, registrations, results } = data
  const cat = categoryById(event.category)

  return (
    <div className="adm-wrap">
      <div className="adm-detail-bar">
        <button
          type="button"
          className="adm-btn"
          onClick={() => navigate('/admin')}
        >
          <ArrowLeft size={15} aria-hidden="true" /> Back to All Events
        </button>

        <button
          type="button"
          className="adm-btn adm-btn-primary"
          onClick={() => downloadRegistrationsExcel(event.slug, registrations)}
        >
          <Download size={15} aria-hidden="true" /> Download Excel (.xlsx) (
          {registrations.length})
        </button>
      </div>

      {error && <div className="adm-alert adm-alert-err">{error}</div>}
      {feedback && <div className="adm-alert adm-alert-ok">{feedback}</div>}

      <div className="adm-panel" style={{ marginBottom: '1.25rem' }}>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap', marginBottom: '0.6rem' }}>
          <span className="adm-badge">{cat.label}</span>
          <span
            className={`adm-badge ${
              event.registrationStatus === 'closed'
                ? 'adm-badge-red'
                : 'adm-badge-green'
            }`}
          >
            {event.registrationStatus === 'closed'
              ? 'Registration Closed'
              : 'Registration Open'}
          </span>
          <span
            className={`adm-badge ${
              event.allow_cancel === false ? 'adm-badge-red' : 'adm-badge-green'
            }`}
          >
            {event.allow_cancel === false
              ? 'Cancel Closed'
              : 'Cancel Open'}
          </span>
          {event.event_completed && (
            <span className="adm-badge adm-badge-green">Event Completed</span>
          )}
          <span
            className={`adm-badge ${
              results.length > 0 ? 'adm-badge-green' : 'adm-badge-amber'
            }`}
          >
            {results.length > 0 ? 'Results Announced' : 'Results Pending'}
          </span>
        </div>
        <h1 className="adm-title">{event.title}</h1>
        <p className="adm-subtitle">
          {event.event_date || 'Date TBA'}
          {event.event_time ? ` · ${event.event_time}` : ''} &bull;{' '}
          {event.venue || 'Venue TBA'} &bull; {event.participation_type}
        </p>
      </div>

      <div className="adm-controls-grid">
        <form className="adm-panel" onSubmit={handleSaveVenue}>
          <div className="adm-panel-head">
            <h2 className="adm-panel-title">Announce Venue &amp; Schedule</h2>
            {event.venue_announced && (
              <span className="adm-badge adm-badge-green">Announced</span>
            )}
          </div>
          <div className="adm-venue-fields">
            <div className="adm-field" style={{ marginBottom: 0 }}>
              <label htmlFor="adm-venue-input">Venue *</label>
              <input
                id="adm-venue-input"
                type="text"
                placeholder="e.g. CET Main Ground"
                value={venueInput}
                onChange={(e) => setVenueInput(e.target.value)}
                required
              />
            </div>
            <div className="adm-field" style={{ marginBottom: 0 }}>
              <label htmlFor="adm-date-input">Date (Optional)</label>
              <input
                id="adm-date-input"
                type="text"
                placeholder="e.g. 18 Jan 2027"
                value={dateInput}
                onChange={(e) => setDateInput(e.target.value)}
              />
            </div>
            <div className="adm-field" style={{ marginBottom: 0 }}>
              <label htmlFor="adm-time-input">Time (Optional)</label>
              <input
                id="adm-time-input"
                type="text"
                placeholder="e.g. 10:00 AM"
                value={timeInput}
                onChange={(e) => setTimeInput(e.target.value)}
              />
            </div>
          </div>
          <button
            type="submit"
            className="adm-btn adm-btn-primary"
            disabled={updatingMeta}
          >
            {updatingMeta ? 'Saving...' : 'Announce Venue'}
          </button>
        </form>

        <div className="adm-panel" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1rem' }}>
          <div>
            <div className="adm-panel-head">
              <h2 className="adm-panel-title">Registration Control</h2>
            </div>
            <p className="adm-subtitle" style={{ margin: 0 }}>
              {event.registrationStatus === 'closed'
                ? 'Registration is closed. Students cannot submit new entries.'
                : 'Registration is open for new entries.'}
              <br />
              {event.allow_cancel === false
                ? 'Cancellation is closed. Registered students cannot cancel.'
                : 'Registered students can cancel their entries.'}
            </p>
          </div>
          <div style={{ display: 'grid', gap: '0.55rem' }}>
            <button
              type="button"
              className={`adm-btn adm-btn-block ${
                event.registrationStatus === 'closed'
                  ? 'adm-btn-primary'
                  : 'adm-btn-danger'
              }`}
              disabled={updatingMeta}
              onClick={handleToggleRegistration}
            >
              {updatingMeta
                ? 'Updating...'
                : event.registrationStatus === 'closed'
                  ? 'Re-open Registration'
                  : 'Close Registration'}
            </button>
            <button
              type="button"
              className={`adm-btn adm-btn-block ${
                event.allow_cancel === false
                  ? 'adm-btn-primary'
                  : 'adm-btn-danger'
              }`}
              disabled={updatingMeta}
              onClick={handleToggleCancel}
            >
              {updatingMeta
                ? 'Updating...'
                : event.allow_cancel === false
                  ? 'Re-open Cancel Registration'
                  : 'Close Cancel Registration'}
            </button>
            <button
              type="button"
              className={`adm-btn adm-btn-block ${
                event.event_completed ? '' : 'adm-btn-primary'
              }`}
              disabled={updatingMeta}
              onClick={handleToggleCompleted}
            >
              {updatingMeta
                ? 'Updating...'
                : event.event_completed
                  ? 'Undo Event Completed'
                  : 'Mark Event Completed'}
            </button>
          </div>
        </div>
      </div>

      <div className="adm-detail-grid">
        <div className="adm-panel">
          <div className="adm-panel-head">
            <h2 className="adm-panel-title">
              Registered Students ({registrations.length})
            </h2>
          </div>

          {registrations.length === 0 ? (
            <p className="adm-subtitle" style={{ margin: 0 }}>
              No students have registered for {event.title} yet.
            </p>
          ) : (
            <div className="adm-table-wrap">
              <table className="adm-table">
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
                          <div className="adm-sub-line">
                            Team: {student.team_name}
                          </div>
                        )}
                        {student.members?.length > 0 && (
                          <div className="adm-sub-line">
                            Members: {student.members.map((m) => m.name).join(', ')}
                          </div>
                        )}
                      </td>
                      <td>{student.email}</td>
                      <td>{student.mobile}</td>
                      <td>{student.department}</td>
                      <td className="adm-ref">{student.reference || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <aside className="adm-panel">
          <div className="adm-panel-head">
            <h2 className="adm-panel-title">Award Points &amp; Results</h2>
          </div>
          <p className="adm-subtitle" style={{ margin: '0 0 1rem' }}>
            Select winners and assign individual &amp; department points.
          </p>

          {registrations.length === 0 ? (
            <div className="adm-alert" style={{ marginBottom: 0 }}>
              At least one registered student is required before announcing
              winners.
            </div>
          ) : (
            <form onSubmit={handleAnnounceResults}>
              {placements.map((slot) => (
                <div key={slot.position} className="adm-slot-card">
                  <div className="adm-slot-title">
                    {POSITION_LABELS[slot.position]}
                  </div>

                  <div className="adm-field">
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

                  <div className="adm-field">
                    <label htmlFor={`dept-${slot.position}`}>
                      Department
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

                  <div className="adm-two-col">
                    <div className="adm-field" style={{ marginBottom: 0 }}>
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

                    <div className="adm-field" style={{ marginBottom: 0 }}>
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

              <div style={{ display: 'grid', gap: '0.55rem' }}>
                <button
                  type="submit"
                  className="adm-btn adm-btn-primary adm-btn-block"
                  disabled={saving}
                >
                  {saving ? 'Publishing...' : 'Announce Results'}
                </button>
                {results.length > 0 && (
                  <button
                    type="button"
                    className="adm-btn adm-btn-danger adm-btn-block"
                    disabled={saving}
                    onClick={handleClearResults}
                  >
                    Clear Results
                  </button>
                )}
              </div>
            </form>
          )}

          {results.length > 0 && (
            <div style={{ marginTop: '1.25rem' }}>
              <h3 className="adm-slot-title">Published Winners</h3>
              <div className="adm-winners">
                {results.map((winner) => (
                  <div key={winner.position} className="adm-winner-row">
                    <div>
                      <span className="adm-badge">
                        {POSITION_LABELS[winner.position]}
                      </span>
                      <div style={{ marginTop: '0.3rem', fontWeight: 600 }}>
                        {winner.name}
                      </div>
                      <div className="adm-sub-line">
                        Dept: {winner.department}
                      </div>
                    </div>
                    <div className="adm-winner-pts">
                      <strong>+{winner.individual_points} IND</strong>
                      <span>+{winner.department_points} DEPT</span>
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
