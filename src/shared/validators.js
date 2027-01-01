import { CET_DEPARTMENTS } from './constants.js'

const VALID_DEPT_CODES = new Set(CET_DEPARTMENTS.map((d) => d.code))

/** Validate participant/student full name. */
export function validateName(value) {
  return String(value || '').trim().length >= 2
    ? ''
    : 'Enter a name with at least 2 characters.'
}

/** Validate email address format. */
export function validateEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || '').trim())
    ? ''
    : 'Enter a valid email, like player@example.com.'
}

/**
 * Validate a 10-digit Indian mobile number (with optional +91/0 prefix)
 * or international E.164 mobile number starting with +.
 */
export function validateMobile(value) {
  const raw = String(value || '').trim()
  if (!raw) return 'Enter your mobile number.'
  if (!/^\+?[\d\s-]+$/.test(raw)) {
    return 'Mobile number can only use digits, spaces, hyphens, or leading +.'
  }

  const digits = raw.replace(/\D/g, '')
  if (raw.startsWith('+') && !raw.startsWith('+91')) {
    if (digits.length < 10 || digits.length > 15 || /^(\d)\1+$/.test(digits)) {
      return 'Enter a valid mobile number (10–15 digits).'
    }
    return ''
  }

  let local = digits
  if (digits.length === 12 && digits.startsWith('91')) {
    local = digits.slice(2)
  } else if (digits.length === 11 && digits.startsWith('0')) {
    local = digits.slice(1)
  }

  if (!/^[6-9]\d{9}$/.test(local)) {
    return 'Enter a valid 10-digit mobile number starting with 6, 7, 8, or 9.'
  }
  if (/^(\d)\1{9}$/.test(local)) {
    return 'Enter a valid mobile number.'
  }
  return ''
}

/** Validate CET department code selection. */
export function validateDepartment(value) {
  const code = String(value || '').trim().toUpperCase()
  return VALID_DEPT_CODES.has(code) ? '' : 'Please select your department.'
}

/** Validate password on login (required, minimum 6 characters). */
export function validatePassword(value) {
  const pw = String(value || '')
  if (!pw) return 'Enter your password.'
  if (pw.length < 6) return 'Password must be at least 6 characters.'
  return ''
}

/** Validate new password on account setup (6+ chars, no spaces, letters & numbers). */
export function validateNewPassword(value) {
  const pw = String(value || '')
  if (!pw) return 'Enter a password.'
  if (/\s/.test(pw)) return 'Password cannot contain spaces.'
  if (pw.length < 6) return 'Password must be at least 6 characters.'
  if (!/[A-Za-z]/.test(pw) || !/\d/.test(pw)) {
    return 'Password must include at least one letter and one number.'
  }
  return ''
}

/** Validate that confirm password matches password. */
export function validateConfirmPassword(password, confirmPassword) {
  const confirm = String(confirmPassword || '')
  if (!confirm) return 'Re-enter your password.'
  if (String(password || '') !== confirm) return 'Passwords do not match.'
  return ''
}

export const validators = {
  name: validateName,
  email: validateEmail,
  phone: validateMobile,
  department: validateDepartment,
  password: validatePassword,
  newPassword: validateNewPassword,
  confirmPassword: validateConfirmPassword,
  required: (v) => (String(v || '').trim() ? '' : 'This field is required.'),
}
