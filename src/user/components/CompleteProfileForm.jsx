import { useState } from 'react'
import { CET_DEPARTMENTS } from '../../shared/constants.js'
import { completeUserProfile } from '../../shared/firebaseApi.js'
import { validators } from '../../shared/validators.js'
import Field from './UI/Field.jsx'

const FIELD_DOM_IDS = {
  name: 'complete-name',
  mobile: 'complete-mobile',
  department: 'complete-dept',
  password: 'complete-password',
  confirmPassword: 'complete-confirm-password',
}

export default function CompleteProfileForm({
  user,
  onSuccess,
  submitLabel = 'SAVE PROFILE',
  onCancel,
}) {
  const needsPassword = !user?.profile_completed
  const [name, setName] = useState(user?.name || '')
  const [mobile, setMobile] = useState(user?.mobile || '')
  const [department, setDepartment] = useState(
    user?.department || CET_DEPARTMENTS[0].code,
  )
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [touched, setTouched] = useState({})
  const [fieldErrors, setFieldErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const validateAll = (vals) => {
    const errs = {}
    const add = (key, msg) => {
      if (msg) errs[key] = msg
    }
    add('name', validators.name(vals.name))
    add('mobile', validators.phone(vals.mobile))
    add('department', validators.department(vals.department))
    if (needsPassword) {
      add('password', validators.newPassword(vals.password))
      add(
        'confirmPassword',
        validators.confirmPassword(vals.password, vals.confirmPassword),
      )
    }
    return errs
  }

  const updateFieldValidation = (nextVals, activeTouched = touched) => {
    const all = validateAll(nextVals)
    const visible = {}
    for (const key of Object.keys(all)) {
      if (activeTouched[key]) visible[key] = all[key]
    }
    setFieldErrors(visible)
  }

  const markTouched = (field, nextVals) => {
    const nextTouched = { ...touched, [field]: true }
    setTouched(nextTouched)
    updateFieldValidation(nextVals, nextTouched)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const currentVals = { name, mobile, department, password, confirmPassword }
    const allTouched = {
      name: true,
      mobile: true,
      department: true,
      ...(needsPassword ? { password: true, confirmPassword: true } : {}),
    }
    setTouched(allTouched)
    const errs = validateAll(currentVals)
    setFieldErrors(errs)

    const firstKey = Object.keys(errs)[0]
    if (firstKey) {
      setError('Please fix the highlighted fields.')
      document.getElementById(FIELD_DOM_IDS[firstKey])?.focus()
      return
    }

    try {
      setSubmitting(true)
      setError('')
      const data = await completeUserProfile(user.id, {
        name,
        mobile,
        department,
        password,
        requirePassword: needsPassword,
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
      <form onSubmit={handleSubmit} noValidate>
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
          error={fieldErrors.name}
          onBlur={() =>
            markTouched('name', { name, mobile, department, password, confirmPassword })
          }
          onChange={(e) => {
            const val = e.target.value
            setName(val)
            updateFieldValidation({
              name: val,
              mobile,
              department,
              password,
              confirmPassword,
            })
          }}
        />

        <Field
          id="complete-mobile"
          label="Mobile number"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="10-digit mobile number"
          value={mobile}
          error={fieldErrors.mobile}
          onBlur={() =>
            markTouched('mobile', {
              name,
              mobile,
              department,
              password,
              confirmPassword,
            })
          }
          onChange={(e) => {
            const val = e.target.value
            setMobile(val)
            updateFieldValidation({
              name,
              mobile: val,
              department,
              password,
              confirmPassword,
            })
          }}
        />

        <div className="field">
          <label htmlFor="complete-dept">
            Department<span aria-hidden="true"> *</span>
          </label>
          <select
            id="complete-dept"
            value={department}
            aria-invalid={Boolean(fieldErrors.department)}
            aria-describedby={
              fieldErrors.department ? 'complete-dept-error' : undefined
            }
            onBlur={() =>
              markTouched('department', {
                name,
                mobile,
                department,
                password,
                confirmPassword,
              })
            }
            onChange={(e) => {
              const val = e.target.value
              setDepartment(val)
              updateFieldValidation({
                name,
                mobile,
                department: val,
                password,
                confirmPassword,
              })
            }}
            required
          >
            {CET_DEPARTMENTS.map((dept) => (
              <option key={dept.code} value={dept.code}>
                {dept.label}
              </option>
            ))}
          </select>
          {fieldErrors.department && (
            <p className="error" id="complete-dept-error">
              {fieldErrors.department}
            </p>
          )}
        </div>

        {needsPassword && (
          <>
            <Field
              id="complete-password"
              label="Password"
              type="password"
              autoComplete="new-password"
              placeholder="Min 6 chars, 1 letter & 1 number"
              minLength={6}
              value={password}
              error={fieldErrors.password}
              onBlur={() =>
                markTouched('password', {
                  name,
                  mobile,
                  department,
                  password,
                  confirmPassword,
                })
              }
              onChange={(e) => {
                const val = e.target.value
                setPassword(val)
                const nextTouched = confirmPassword
                  ? { ...touched, confirmPassword: true }
                  : touched
                if (confirmPassword && !touched.confirmPassword) {
                  setTouched(nextTouched)
                }
                updateFieldValidation(
                  {
                    name,
                    mobile,
                    department,
                    password: val,
                    confirmPassword,
                  },
                  nextTouched,
                )
              }}
            />

            <Field
              id="complete-confirm-password"
              label="Confirm password"
              type="password"
              autoComplete="new-password"
              placeholder="Re-enter your password"
              minLength={6}
              value={confirmPassword}
              error={fieldErrors.confirmPassword}
              onBlur={() =>
                markTouched('confirmPassword', {
                  name,
                  mobile,
                  department,
                  password,
                  confirmPassword,
                })
              }
              onChange={(e) => {
                const val = e.target.value
                setConfirmPassword(val)
                const nextTouched = val
                  ? { ...touched, confirmPassword: true }
                  : touched
                if (val && !touched.confirmPassword) {
                  setTouched(nextTouched)
                }
                updateFieldValidation(
                  {
                    name,
                    mobile,
                    department,
                    password,
                    confirmPassword: val,
                  },
                  nextTouched,
                )
              }}
            />
          </>
        )}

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
