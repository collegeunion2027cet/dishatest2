import { useState } from 'react'
import { POSITION_LABELS } from '../../shared/constants.js'
import { navigate } from '../../shared/router.js'
import CompleteProfileForm from '../components/CompleteProfileForm.jsx'
import PixelDataLoader from '../components/UI/PixelDataLoader.jsx'

export default function ProfilePage({
  user,
  registrations,
  authLoading,
  search,
  onProfileUpdated,
  onLogout,
}) {
  const [editing, setEditing] = useState(false)
  const [savedMsg, setSavedMsg] = useState('')

  const params = new URLSearchParams(search || '')
  const nextPath = params.get('next') || ''
  const safeNextPath = nextPath.startsWith('/') ? nextPath : ''

  if (authLoading) {
    return (
      <div className="wrap page">
        <PixelDataLoader label="LOADING PROFILE" sprite="coin" />
      </div>
    )
  }

  if (!user) {
    return (
      <div className="container page-container">
        <div className="auth-card">
          <h1 className="auth-title">Profile</h1>
          <p className="auth-subtitle">You are not logged in.</p>
          <button type="button" className="btn" onClick={() => navigate('/login')}>
            Go to Login
          </button>
        </div>
      </div>
    )
  }

  const showProfileForm = !user.profile_completed || editing

  return (
    <div className="container page-container">
      <div
        className="back-row"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '12px',
          flexWrap: 'wrap',
        }}
      >
        <button type="button" className="btn btn-outline btn-sm" onClick={() => navigate('/')}>
          &larr; Back to Home
        </button>
        <button type="button" className="btn btn-sm" onClick={onLogout}>
          Logout
        </button>
      </div>

      {savedMsg && <div className="alert alert-solid">{savedMsg}</div>}

      <div className="detail-layout">
        <div className="detail-box">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '12px',
              flexWrap: 'wrap',
            }}
          >
            <span className="badge">Participant Profile</span>
            {user.profile_completed && !editing && (
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => {
                  setSavedMsg('')
                  setEditing(true)
                }}
              >
                Edit Profile
              </button>
            )}
          </div>

          <h1 style={{ margin: '12px 0 18px', fontSize: '30px', fontWeight: 900 }}>
            {user.name}
          </h1>

          {!user.profile_completed && (
            <div className="alert">
              Complete your mobile number, CET department, and password to register for events.
            </div>
          )}

          {showProfileForm ? (
            <CompleteProfileForm
              user={user}
              submitLabel={safeNextPath ? 'Save & Return to Event' : 'Save Profile'}
              onCancel={
                user.profile_completed
                  ? () => setEditing(false)
                  : undefined
              }
              onSuccess={(updatedData) => {
                onProfileUpdated?.(updatedData)
                setEditing(false)
                if (safeNextPath) {
                  navigate(safeNextPath)
                } else {
                  setSavedMsg('Profile updated.')
                }
              }}
            />
          ) : (
            <>
              <div className="hero-meta-row">
                <span className="hero-meta-label">Email</span>
                <span className="hero-meta-val">{user.email}</span>
              </div>
              <div className="hero-meta-row">
                <span className="hero-meta-label">Mobile</span>
                <span className="hero-meta-val">{user.mobile || 'Not set'}</span>
              </div>
              <div className="hero-meta-row">
                <span className="hero-meta-label">Department</span>
                <span className="hero-meta-val">{user.department || 'Not set'}</span>
              </div>
              <div className="hero-meta-row">
                <span className="hero-meta-label">Total Points Earned</span>
                <span className="hero-meta-val">{user.total_points ?? 0} pts</span>
              </div>
            </>
          )}
        </div>

        {user.profile_completed && (
          <div className="panel">
            <div className="panel-header">
              <h2 className="panel-title">Registered Events</h2>
              <span className="panel-tag">{registrations.length}</span>
            </div>

            {registrations.length === 0 ? (
              <div className="empty-state">
                <p style={{ margin: '0 0 14px' }}>You haven&apos;t registered for any events yet.</p>
                <button type="button" className="btn btn-sm" onClick={() => navigate('/')}>
                  Browse Events
                </button>
              </div>
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Event</th>
                      <th>Category</th>
                      <th>Result</th>
                      <th className="num-col">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {registrations.map((reg) => (
                      <tr key={reg.registration_id}>
                        <td>
                          <strong>{reg.title}</strong>
                          <div style={{ fontSize: '12px', color: 'var(--muted)' }}>
                            {reg.event_date} &bull; {reg.venue}
                          </div>
                        </td>
                        <td>{reg.category}</td>
                        <td>
                          {reg.result_position ? (
                            <span className="badge badge-solid">
                              {POSITION_LABELS[reg.result_position]} (+{reg.result_points} pts)
                            </span>
                          ) : (
                            <span>Registered</span>
                          )}
                        </td>
                        <td className="num-col">
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => navigate(`/events/${reg.slug}`)}
                          >
                            Open
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
