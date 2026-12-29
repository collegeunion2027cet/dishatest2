import { useState } from 'react'
import { CET_DEPARTMENTS } from '../../shared/constants.js'
import { completeUserProfile } from '../../shared/firebaseApi.js'
import Field from './UI/Field.jsx'

export default function CompleteProfileForm({
  user,
  onSuccess,
  submitLabel = 'SAVE PROFILE',
  onCancel,
}) {
  const [name, setName] = useState(user?.name || '')
  const [mobile, setMobile] = useState(user?.mobile || '')
  const [department, setDepartment] = useState(
    user?.department || CET_DEPARTMENTS[0].code,
  )
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      setSubmitting(true)
      setError('')
      const data = await completeUserProfile(user.id, {
        name,
        mobile,
        department,
      })
      onSuccess(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      {error && <div className="alert-box err">{error}</div>}
      <form onSubmit={handleSubmit}>
        <Field
          id="complete-email"
          label="Email"
          type="email"
          value={user?.email || ''}
          disabled
          required={false}
        />

        <Field
          id="complete-name"
          label="Full name"
          type="text"
          placeholder="Your full name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <Field
          id="complete-mobile"
          label="Mobile number"
          type="tel"
          placeholder="10-digit mobile number"
          value={mobile}
          onChange={(e) => setMobile(e.target.value)}
        />

        <div className="field">
          <label htmlFor="complete-dept">
            Department<span aria-hidden="true"> *</span>
          </label>
          <select
            id="complete-dept"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            required
          >
            {CET_DEPARTMENTS.map((dept) => (
              <option key={dept.code} value={dept.code}>
                {dept.label}
              </option>
            ))}
          </select>
        </div>

        <div className="actions" style={{ justifyContent: 'flex-start' }}>
          <button type="submit" className="btn btn-yellow" disabled={submitting}>
            {submitting ? 'SAVING...' : submitLabel}
          </button>
          {onCancel && (
            <button
              type="button"
              className="btn btn-ghost"
              disabled={submitting}
              onClick={onCancel}
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </>
  )
}
