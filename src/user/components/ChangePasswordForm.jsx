import { useState } from 'react'
import { changeUserPassword } from '../../shared/firebaseApi.js'
import { validators } from '../../shared/validators.js'
import Field from './UI/Field.jsx'

const FIELD_DOM_IDS = {
  currentPassword: 'cp-current-password',
  newPassword: 'cp-new-password',
  confirmPassword: 'cp-confirm-password',
}

export default function ChangePasswordForm({ user, onSuccess, onCancel }) {
  const hasPassword = Boolean(user?.has_password)
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [touched, setTouched] = useState({})
  const [fieldErrors, setFieldErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const validateAll = (vals) => {
    const errs = {}
    if (hasPassword && !vals.currentPassword) {
      errs.currentPassword = 'Enter your current password.'
    }
    const newPwErr = validators.newPassword(vals.newPassword)
    if (newPwErr) {
      errs.newPassword = newPwErr
    } else if (hasPassword && vals.currentPassword && vals.currentPassword === vals.newPassword) {
      errs.newPassword = 'New password must be different from your current password.'
    }
    const confirmErr = validators.confirmPassword(vals.newPassword, vals.confirmPassword)
    if (confirmErr) errs.confirmPassword = confirmErr
    return errs
  }

  const updateValidation = (nextVals, activeTouched = touched) => {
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
    updateValidation(nextVals, nextTouched)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const vals = { currentPassword, newPassword, confirmPassword }
    const allTouched = {
      ...(hasPassword ? { currentPassword: true } : {}),
      newPassword: true,
      confirmPassword: true,
    }
    setTouched(allTouched)
    const errs = validateAll(vals)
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
      const updatedData = await changeUserPassword({
        currentPassword,
        newPassword,
      })
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      onSuccess(updatedData)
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
        {hasPassword && (
          <Field
            id="cp-current-password"
            label="Current password"
            type="password"
            autoComplete="current-password"
            placeholder="Enter current password"
            value={currentPassword}
            error={fieldErrors.currentPassword}
            onBlur={() =>
              markTouched('currentPassword', {
                currentPassword,
                newPassword,
                confirmPassword,
              })
            }
            onChange={(e) => {
              const val = e.target.value
              setCurrentPassword(val)
              updateValidation({
                currentPassword: val,
                newPassword,
                confirmPassword,
              })
            }}
          />
        )}

        <Field
          id="cp-new-password"
          label="New password"
          type="password"
          autoComplete="new-password"
          placeholder="Min 6 chars, 1 letter & 1 number"
          minLength={6}
          value={newPassword}
          error={fieldErrors.newPassword}
          onBlur={() =>
            markTouched('newPassword', {
              currentPassword,
              newPassword,
              confirmPassword,
            })
          }
          onChange={(e) => {
            const val = e.target.value
            setNewPassword(val)
            const nextTouched = confirmPassword
              ? { ...touched, confirmPassword: true }
              : touched
            if (confirmPassword && !touched.confirmPassword) {
              setTouched(nextTouched)
            }
            updateValidation(
              { currentPassword, newPassword: val, confirmPassword },
              nextTouched,
            )
          }}
        />

        <Field
          id="cp-confirm-password"
          label="Confirm new password"
          type="password"
          autoComplete="new-password"
          placeholder="Re-enter new password"
          minLength={6}
          value={confirmPassword}
          error={fieldErrors.confirmPassword}
          onBlur={() =>
            markTouched('confirmPassword', {
              currentPassword,
              newPassword,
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
            updateValidation(
              { currentPassword, newPassword, confirmPassword: val },
              nextTouched,
            )
          }}
        />

        <div className="actions" style={{ justifyContent: 'flex-start' }}>
          <button type="submit" className="btn btn-yellow" disabled={submitting}>
            {submitting
              ? 'UPDATING...'
              : hasPassword
                ? 'UPDATE PASSWORD'
                : 'SET PASSWORD'}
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
