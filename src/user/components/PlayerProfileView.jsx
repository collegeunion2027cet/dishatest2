import { useState } from 'react'
import { Link } from 'react-router-dom'
import { POSITION_LABELS } from '../../shared/constants.js'
import { refreshCurrentUser, unregisterFromEvent } from '../../shared/firebaseApi.js'
import ChangePasswordForm from './ChangePasswordForm.jsx'
import CompleteProfileForm from './CompleteProfileForm.jsx'

function formatRegisteredDate(isoString) {
  if (!isoString) return 'Recorded'
  const date = new Date(isoString)
  if (Number.isNaN(date.getTime())) return String(isoString)
  return date.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

export default function PlayerProfileView({
  user,
  registrations = [],
  onAuthSuccess,
  onLogout,
  initialFeedback = '',
}) {
  const [panelMode, setPanelMode] = useState('view')
  const [feedback, setFeedback] = useState(initialFeedback)
  const [regError, setRegError] = useState('')
  const [cancellingSlug, setCancellingSlug] = useState('')

  const toggleMode = (nextMode) => {
    setFeedback('')
    setPanelMode((prev) => (prev === nextMode ? 'view' : nextMode))
  }

  const handleCancelRegistration = async (reg) => {
    if (!window.confirm(`Cancel your registration for ${reg.title}?`)) return
    try {
      setCancellingSlug(reg.slug)
      setRegError('')
      setFeedback('')
      await unregisterFromEvent(reg.slug, user.id)
      const updated = await refreshCurrentUser()
      onAuthSuccess(updated)
      setFeedback(`Cancelled registration for ${reg.title}.`)
    } catch (err) {
      setRegError(err.message)
    } finally {
      setCancellingSlug('')
    }
  }

  return (
    <div className="wrap page narrow">
      <div className="profile-header">
        <div>
          <p className="pixel kicker">PLAYER PROFILE</p>
          <h1 className="pixel" style={{ marginBottom: '.25rem' }}>
            {user.name}
          </h1>
          <p style={{ margin: 0, color: 'var(--muted)' }}>{user.email}</p>
          <div className="profile-header-actions">
            <button
              type="button"
              className={`btn btn-sm ${panelMode === 'edit' ? 'btn-yellow' : 'btn-ghost'}`}
              onClick={() => toggleMode('edit')}
            >
              Edit profile
            </button>
            <button
              type="button"
              className={`btn btn-sm ${panelMode === 'password' ? 'btn-yellow' : 'btn-ghost'}`}
              onClick={() => toggleMode('password')}
            >
              {user.has_password ? 'Edit password' : 'Set password'}
            </button>
          </div>
        </div>
        <div className="profile-stats">
          <div className="profile-stat">
            <span className="pixel profile-stat-label">SCORE</span>
            <strong className="pixel profile-stat-val" style={{ color: 'var(--yellow)' }}>
              {user.total_points ?? 0} PTS
            </strong>
          </div>
          <div className="profile-stat">
            <span className="pixel profile-stat-label">EVENTS</span>
            <strong className="pixel profile-stat-val" style={{ color: 'var(--green)' }}>
              {registrations.length}
            </strong>
          </div>
        </div>
      </div>

      {feedback && <div className="alert-box ok">{feedback}</div>}
      {regError && <div className="alert-box err">{regError}</div>}

      {panelMode !== 'view' && (
        <div className="panel profile-panel">
          <div className="panel-head profile-panel-head">
            <h2 className="pixel">
              {panelMode === 'edit'
                ? 'Edit profile'
                : user.has_password
                  ? 'Edit password'
                  : 'Set password'}
            </h2>
          </div>

          {panelMode === 'edit' && (
            <CompleteProfileForm
              user={user}
              submitLabel="SAVE PROFILE"
              onCancel={() => setPanelMode('view')}
              onSuccess={(updatedData) => {
                onAuthSuccess(updatedData)
                setPanelMode('view')
                setFeedback('Profile updated.')
              }}
            />
          )}

          {panelMode === 'password' && (
            <ChangePasswordForm
              user={user}
              onCancel={() => setPanelMode('view')}
              onSuccess={(updatedData) => {
                onAuthSuccess(updatedData)
                setPanelMode('view')
                setFeedback('Password updated successfully.')
              }}
            />
          )}
        </div>
      )}

      <div className="panel profile-panel">
        <div className="panel-head profile-panel-head">
          <h2 className="pixel">Registered events ({registrations.length})</h2>
          <Link to="/#events" className="btn btn-yellow btn-sm">
            Browse events
          </Link>
        </div>

        {registrations.length ? (
          <div className="profile-reg-list">
            {registrations.map((r) => (
              <article className="profile-reg-card" key={r.registration_id}>
                <div className="profile-reg-top">
                  <div>
                    <div className="profile-reg-badges">
                      {r.category && (
                        <span
                          className="badge"
                          style={r.category_color ? { '--accent': r.category_color } : undefined}
                        >
                          {r.category}
                        </span>
                      )}
                      <span className="badge">
                        {r.event_type === 'team' ? 'Team Event' : 'Individual'}
                      </span>
                      {r.result_position ? (
                        <span className="badge" style={{ '--accent': '#ffd447' }}>
                          {POSITION_LABELS[r.result_position]} (+{r.result_points} pts)
                        </span>
                      ) : (
                        <span className="badge" style={{ '--accent': '#a3e635' }}>
                          Registered
                        </span>
                      )}
                    </div>
                    <h3 className="pixel profile-reg-title">
                      <Link to={`/events/${r.slug}`}>{r.title}</Link>
                    </h3>
                  </div>
                  <div style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap' }}>
                    <Link to={`/events/${r.slug}`} className="btn btn-ghost btn-sm">
                      Event details
                    </Link>
                    {r.event_completed ? (
                      <button type="button" className="btn btn-sm" disabled>
                        Completed
                      </button>
                    ) : (
                      !r.result_position &&
                      (r.allow_cancel !== false ? (
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          disabled={cancellingSlug === r.slug}
                          onClick={() => handleCancelRegistration(r)}
                        >
                          {cancellingSlug === r.slug
                            ? 'Cancelling...'
                            : 'Cancel registration'}
                        </button>
                      ) : (
                        <button type="button" className="btn btn-sm" disabled>
                          Cancellation closed
                        </button>
                      ))
                    )}
                  </div>
                </div>

                <dl className="profile-reg-meta">
                  <div>
                    <dt>Pass Reference</dt>
                    <dd className="profile-mono">{r.reference}</dd>
                  </div>
                  <div>
                    <dt>Registered On</dt>
                    <dd>{formatRegisteredDate(r.registered_at)}</dd>
                  </div>
                  <div>
                    <dt>Schedule</dt>
                    <dd>
                      {r.event_date || 'To be announced'}
                      {r.event_time ? ` · ${r.event_time}` : ''}
                    </dd>
                  </div>
                  {r.event_meta &&
                    Object.entries(r.event_meta)
                      .filter(([, v]) => Boolean(v))
                      .map(([k, v]) => (
                        <div key={k}>
                          <dt>{k.replace(/([A-Z])/g, ' $1')}</dt>
                          <dd>{v}</dd>
                        </div>
                      ))}
                  {r.leader_meta &&
                    Object.entries(r.leader_meta)
                      .filter(([, v]) => Boolean(v))
                      .map(([k, v]) => (
                        <div key={`l-${k}`}>
                          <dt>{k === 'gameId' ? 'In-Game ID' : k}</dt>
                          <dd>{v}</dd>
                        </div>
                      ))}
                </dl>

                {(r.team_name || (r.members && r.members.length > 0)) && (
                  <div className="profile-reg-team">
                    {r.team_name && (
                      <p className="profile-reg-team-name">
                        <strong>Team:</strong> {r.team_name}
                      </p>
                    )}
                    {r.members && r.members.length > 0 && (
                      <ul className="profile-reg-members">
                        {r.members.map((m, idx) => {
                          const metaVals = m.meta
                            ? Object.values(m.meta).filter(Boolean).join(', ')
                            : ''
                          return (
                            <li key={`${r.registration_id}-m-${idx}`}>
                              {m.name}
                              {m.email ? ` (${m.email})` : ''}
                              {metaVals ? ` — ${metaVals}` : ''}
                            </li>
                          )
                        })}
                      </ul>
                    )}
                  </div>
                )}
              </article>
            ))}
          </div>
        ) : (
          <p style={{ margin: 0, color: 'var(--muted)' }}>
            No entries yet. <Link to="/#events">Pick an event</Link> to register.
          </p>
        )}
      </div>

      <div className="actions" style={{ justifyContent: 'space-between', marginTop: '1.25rem' }}>
        <button type="button" className="btn btn-ghost" onClick={onLogout}>
          Sign out
        </button>
        <Link to="/#events" className="btn btn-yellow">
          Explore events
        </Link>
      </div>
    </div>
  )
}
