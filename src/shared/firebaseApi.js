import {
  createUserWithEmailAndPassword,
  EmailAuthProvider,
  linkWithCredential,
  onAuthStateChanged,
  reauthenticateWithCredential,
  reauthenticateWithPopup,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updatePassword,
  updateProfile,
} from 'firebase/auth'
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  setDoc,
  where,
  writeBatch,
} from 'firebase/firestore'
import * as XLSX from 'xlsx'
import { categoryById, normalizeCategoryId } from './categories.js'
import { CET_DEPARTMENTS } from './constants.js'
import { auth, db, googleProvider } from './firebase.js'
import {
  LEGACY_PLACEHOLDER_SLUGS,
  SEED_EVENTS,
  SEED_VERSION,
} from './seedEvents.js'
import { validators } from './validators.js'

const pendingUserInit = new Map()
let seedPromise = null
const SEED_BY_SLUG = new Map(
  SEED_EVENTS.map((ev, idx) => [ev.slug, { ...ev, order: idx + 1, seed_version: SEED_VERSION }]),
)
const LEGACY_SLUG_SET = new Set(LEGACY_PLACEHOLDER_SLUGS)

export function getEventHintBySlug(slug) {
  const seed = slug ? SEED_BY_SLUG.get(slug) : null
  const cat = categoryById(seed?.category)
  return {
    categoryId: cat.id,
    color: cat.color,
    sprite: cat.sprite,
    label: cat.label,
  }
}

function mergeSeedEvent(row) {
  const slug = row?.slug || row?.id
  const seed = slug ? SEED_BY_SLUG.get(slug) : null
  if (!seed) return row
  return {
    ...row,
    ...seed,
    id: slug,
    venue: row.venue_announced ? row.venue : (row.venue || seed.venue),
    event_date: row.date_announced ? row.event_date : (row.event_date || seed.event_date),
    event_time: row.event_time ?? seed.event_time ?? '',
    venue_announced: Boolean(row.venue_announced),
    date_announced: Boolean(row.date_announced),
    registrationStatus: row.registrationStatus || seed.registrationStatus || 'open',
    allow_cancel: row.allow_cancel !== false,
    event_completed: Boolean(row.event_completed),
  }
}

function formatFirebaseError(err) {
  const code = err?.code || ''
  switch (code) {
    case 'auth/invalid-email':
      return 'Please enter a valid email address.'
    case 'auth/email-already-in-use':
      return 'An account with this email already exists.'
    case 'auth/weak-password':
      return 'Password must be at least 6 characters.'
    case 'auth/requires-recent-login':
      return 'Please sign out and sign in again with Google to set your password.'
    case 'auth/invalid-credential':
    case 'auth/user-not-found':
    case 'auth/wrong-password':
      return 'Invalid email or password.'
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment and try again.'
    case 'auth/popup-closed-by-user':
      return 'Google sign-in popup was closed before completing sign-in.'
    case 'auth/popup-blocked':
      return 'Sign-in popup was blocked by the browser. Please allow popups and try again.'
    case 'auth/cancelled-popup-request':
      return 'Google sign-in request was cancelled.'
    case 'auth/operation-not-allowed':
      return 'This sign-in method is currently unavailable. Please contact the organizers.'
    case 'auth/unauthorized-domain':
      return 'Sign-in is not authorized from this website address.'
    case 'permission-denied':
      return 'Permission denied. Please check that your account is signed in.'
    case 'unavailable':
      return 'Unable to reach the server right now. Check your internet connection.'
    default:
      return err?.message || 'An unexpected error occurred.'
  }
}

export function isProfileComplete(user) {
  if (!user) return false
  return Boolean(
    !validators.name(user.name) &&
      !validators.phone(user.mobile) &&
      !validators.department(user.department),
  )
}

function normalizeUserDoc(uid, data, firebaseUser = null) {
  const activeFirebaseUser = firebaseUser || auth.currentUser
  const name = String(
    data?.name || activeFirebaseUser?.displayName || 'CET Student',
  ).trim()
  const email = String(data?.email || activeFirebaseUser?.email || '')
    .trim()
    .toLowerCase()
  const mobile = String(data?.mobile || '').trim()
  const department = String(data?.department || '').trim().toUpperCase()
  const has_password = Boolean(
    activeFirebaseUser?.providerData?.some((p) => p.providerId === 'password'),
  )

  const user = {
    id: uid,
    name,
    email,
    mobile,
    department,
    has_password,
    photo_url: data?.photo_url || activeFirebaseUser?.photoURL || '',
    auth_provider: data?.auth_provider || 'password',
    created_at: data?.created_at || new Date().toISOString(),
  }

  return {
    ...user,
    profile_completed: isProfileComplete(user),
  }
}

async function ensureEventsSeeded() {
  const eventsCol = collection(db, 'events')
  let snap = await getDocs(eventsCol)
  const existingMap = new Map(snap.docs.map((d) => [d.id, { id: d.id, ...d.data() }]))

  const missingEvents = SEED_EVENTS.filter((ev) => !existingMap.has(ev.slug))
  const staleEvents = SEED_EVENTS.filter((ev) => {
    const existing = existingMap.get(ev.slug)
    return existing && existing.seed_version !== SEED_VERSION
  })
  const legacyDocIds = snap.docs
    .map((d) => d.id)
    .filter((id) => LEGACY_SLUG_SET.has(id))

  if (missingEvents.length > 0 || staleEvents.length > 0 || legacyDocIds.length > 0) {
    if (!seedPromise) {
      seedPromise = (async () => {
        if (missingEvents.length > 0) {
          try {
            const batch = writeBatch(db)
            for (const ev of missingEvents) {
              const seed = SEED_BY_SLUG.get(ev.slug)
              batch.set(doc(db, 'events', ev.slug), {
                ...seed,
                id: ev.slug,
              })
            }
            await batch.commit()
          } catch {
            // Fall back to in-memory seed catalog if unauthenticated/rules disallow create
          }
        }

        if (staleEvents.length > 0 || legacyDocIds.length > 0) {
          try {
            const syncBatch = writeBatch(db)
            for (const ev of staleEvents) {
              const seed = SEED_BY_SLUG.get(ev.slug)
              syncBatch.set(
                doc(db, 'events', ev.slug),
                { ...seed, id: ev.slug },
                { merge: true },
              )
            }
            for (const legacyId of legacyDocIds) {
              syncBatch.delete(doc(db, 'events', legacyId))
            }
            await syncBatch.commit()
          } catch {
            // Firestore rules may lock updates/deletes on events; in-memory merge handles display
          }
        }
      })().finally(() => {
        seedPromise = null
      })
    }

    await seedPromise
    snap = await getDocs(eventsCol)
  }

  const bySlug = new Map()
  for (const ev of SEED_EVENTS) {
    bySlug.set(ev.slug, { ...SEED_BY_SLUG.get(ev.slug), id: ev.slug })
  }
  for (const d of snap.docs) {
    const data = { id: d.id, ...d.data() }
    const slug = data.slug || d.id
    if (LEGACY_SLUG_SET.has(slug)) continue
    bySlug.set(slug, mergeSeedEvent(data))
  }

  return Array.from(bySlug.values())
}

function sortEvents(list) {
  return [...list].sort((a, b) => {
    const orderDiff = (a.order ?? 999) - (b.order ?? 999)
    if (orderDiff !== 0) return orderDiff
    return String(a.title || a.name || '').localeCompare(
      String(b.title || b.name || ''),
    )
  })
}

function normalizeResultItem(r) {
  const individualPoints = Number(r.individual_points ?? r.points ?? 0)
  const departmentPoints = Number(r.department_points ?? r.points ?? 0)
  return {
    position: Number(r.position),
    points: individualPoints,
    individual_points: individualPoints,
    department_points: departmentPoints,
    announced_at: r.announced_at,
    user_id: r.user_id,
    name: r.name,
    email: r.email || '',
    department: String(r.awarded_department || r.department || '').toUpperCase(),
  }
}

function serializeEvent(row, registeredSlugs = new Set(), resultsMap = new Map()) {
  const results = resultsMap.get(row.slug) || []
  const categoryId = normalizeCategoryId(row.category)
  const cat = categoryById(categoryId)
  const isTeam =
    row.eventType === 'team' ||
    Boolean(row.teamSize && Number(row.teamSize.max) > 1) ||
    /team|doubles|pair/i.test(String(row.participation_type || ''))
  const points = {
    first: Number(row.points_first ?? 10),
    second: Number(row.points_second ?? 6),
    third: Number(row.points_third ?? 4),
  }
  const title = row.name || row.title

  return {
    id: row.slug,
    slug: row.slug,
    name: title,
    title,
    category: categoryId,
    categoryLabel: cat.label,
    image_url: row.image_url,
    image: row.image || undefined,
    summary: row.summary,
    description: row.summary || row.description,
    fullDescription: row.description || row.summary,
    rules: Array.isArray(row.rules) ? row.rules : [],
    judgingCriteria: Array.isArray(row.judgingCriteria) ? row.judgingCriteria : [],
    venue: row.venue,
    venue_announced: Boolean(row.venue_announced),
    event_date: row.event_date,
    date_announced: Boolean(row.date_announced),
    event_time: row.event_time || '',
    date: row.date,
    time: row.time,
    participation_type: row.participation_type,
    eventType: isTeam ? 'team' : 'individual',
    teamSize: row.teamSize || (isTeam ? { min: 2, max: 6 } : undefined),
    registrationFee: row.registrationFee ?? 0,
    eligibility: row.eligibility || 'First-year CET students with valid college ID',
    prizes:
      row.prizes ||
      `1st: ${points.first} pts • 2nd: ${points.second} pts • 3rd: ${points.third} pts`,
    keywords: row.keywords || [cat.label, row.category, isTeam ? 'team' : 'solo', row.venue],
    registrationStatus: row.registrationStatus || 'open',
    allow_cancel: row.allow_cancel !== false,
    event_completed: Boolean(row.event_completed),
    points,
    contact: row.contact || undefined,
    coordinators:
      Array.isArray(row.coordinators) && row.coordinators.length > 0
        ? row.coordinators
        : row.contact
          ? [row.contact]
          : cat.coordinators || [],
    is_registered: registeredSlugs.has(row.slug),
    results,
  }
}

async function getOrCreateGoogleUserDoc(firebaseUser) {
  const uid = firebaseUser.uid
  const userRef = doc(db, 'users', uid)
  const snap = await getDoc(userRef)

  if (snap.exists()) {
    return normalizeUserDoc(uid, snap.data(), firebaseUser)
  }

  const initialData = {
    id: uid,
    name: firebaseUser.displayName || 'CET Student',
    email: (firebaseUser.email || '').toLowerCase(),
    mobile: '',
    department: '',
    photo_url: firebaseUser.photoURL || '',
    auth_provider: firebaseUser.providerData?.some(
      (p) => p.providerId === 'google.com',
    )
      ? 'google'
      : 'password',
    profile_completed: false,
    created_at: new Date().toISOString(),
  }

  await setDoc(userRef, initialData)
  return normalizeUserDoc(uid, initialData, firebaseUser)
}

async function buildUserProfilePayload(user) {
  if (!user) {
    return { user: null, registrations: [] }
  }

  const [eventsList, regSnap, resSnap] = await Promise.all([
    ensureEventsSeeded(),
    getDocs(query(collection(db, 'registrations'), where('user_id', '==', user.id))),
    getDocs(query(collection(db, 'results'), where('user_id', '==', user.id))),
  ])

  const eventMap = new Map(eventsList.map((ev) => [ev.slug, ev]))
  const resultByEvent = new Map()
  let totalPoints = 0

  for (const docSnap of resSnap.docs) {
    const r = docSnap.data()
    const indPts = Number(r.individual_points ?? r.points ?? 0)
    const deptPts = Number(r.department_points ?? r.points ?? 0)
    totalPoints += indPts
    resultByEvent.set(r.event_slug, {
      position: Number(r.position),
      points: indPts,
      department_points: deptPts,
    })
  }

  const registrations = regSnap.docs
    .map((docSnap) => {
      const reg = docSnap.data()
      const ev = eventMap.get(reg.event_slug)
      const res = resultByEvent.get(reg.event_slug)
      const cat = categoryById(ev?.category)
      return {
        registration_id: docSnap.id,
        reference: reg.reference || `DISHA-${docSnap.id.slice(0, 6).toUpperCase()}`,
        registered_at: reg.created_at,
        event_id: reg.event_slug,
        slug: reg.event_slug,
        title: ev?.title || ev?.name || reg.event_slug,
        category: cat.label,
        category_color: cat.color || '',
        event_type: ev?.eventType || (reg.team_name ? 'team' : 'individual'),
        allow_cancel: ev?.allow_cancel !== false,
        event_completed: Boolean(ev?.event_completed),
        venue: ev?.venue || '',
        event_date: ev?.event_date || '',
        event_time: ev?.event_time || '',
        mobile: reg.mobile || user.mobile || '',
        department: reg.department || user.department || '',
        college: reg.college || 'College of Engineering Trivandrum',
        year: reg.year || '',
        team_name: reg.team_name || '',
        event_meta: reg.event_meta && typeof reg.event_meta === 'object' ? reg.event_meta : {},
        leader_meta: reg.leader_meta && typeof reg.leader_meta === 'object' ? reg.leader_meta : {},
        members: Array.isArray(reg.members) ? reg.members : [],
        result_position: res?.position ?? null,
        result_points: res?.points ?? null,
        result_department_points: res?.department_points ?? null,
      }
    })
    .sort((a, b) =>
      String(b.registered_at || '').localeCompare(String(a.registered_at || '')),
    )

  return {
    user: {
      ...user,
      total_points: totalPoints,
    },
    registrations,
  }
}

export function subscribeAuthState(callback) {
  return onAuthStateChanged(auth, async (firebaseUser) => {
    if (!firebaseUser) {
      callback({ user: null, registrations: [] })
      return
    }

    try {
      const pending = pendingUserInit.get(firebaseUser.uid)
      if (pending) {
        await pending
      }
      const userDoc = await getOrCreateGoogleUserDoc(firebaseUser)
      const payload = await buildUserProfilePayload(userDoc)
      callback(payload)
    } catch (err) {
      console.error('[firebase auth state error]', err)
      callback({ user: null, registrations: [], error: formatFirebaseError(err) })
    }
  })
}

export async function refreshCurrentUser() {
  const current = auth.currentUser
  if (!current) {
    return { user: null, registrations: [] }
  }
  try {
    const userDoc = await getOrCreateGoogleUserDoc(current)
    return await buildUserProfilePayload(userDoc)
  } catch (err) {
    throw new Error(formatFirebaseError(err))
  }
}

export async function signupWithEmail({ name, email, mobile, department, password }) {
  const cleanName = String(name || '').trim()
  const cleanEmail = String(email || '').trim().toLowerCase()
  const cleanMobile = String(mobile || '').trim()
  const cleanDept = String(department || '').trim().toUpperCase()
  const cleanPassword = String(password || '')

  const nameErr = validators.name(cleanName)
  if (nameErr) throw new Error(nameErr)
  const emailErr = validators.email(cleanEmail)
  if (emailErr) throw new Error(emailErr)
  const mobileErr = validators.phone(cleanMobile)
  if (mobileErr) throw new Error(mobileErr)
  const deptErr = validators.department(cleanDept)
  if (deptErr) throw new Error(deptErr)
  const pwErr = validators.newPassword(cleanPassword)
  if (pwErr) throw new Error(pwErr)

  let resolveInit
  let uid = null

  try {
    const cred = await createUserWithEmailAndPassword(auth, cleanEmail, cleanPassword)
    uid = cred.user.uid

    const initPromise = new Promise((resolve) => {
      resolveInit = resolve
    })
    pendingUserInit.set(uid, initPromise)

    await updateProfile(cred.user, { displayName: cleanName })

    const userData = {
      id: uid,
      name: cleanName,
      email: cleanEmail,
      mobile: cleanMobile,
      department: cleanDept,
      photo_url: '',
      auth_provider: 'password',
      profile_completed: true,
      created_at: new Date().toISOString(),
    }

    await setDoc(doc(db, 'users', uid), userData)
    resolveInit()
    pendingUserInit.delete(uid)

    const user = normalizeUserDoc(uid, userData, cred.user)
    return await buildUserProfilePayload(user)
  } catch (err) {
    if (resolveInit) resolveInit()
    if (uid) pendingUserInit.delete(uid)
    throw new Error(formatFirebaseError(err))
  }
}

export async function loginWithEmail({ email, password }) {
  const cleanEmail = String(email || '').trim().toLowerCase()
  const cleanPassword = String(password || '')

  if (!cleanEmail || !cleanPassword) {
    throw new Error('Email and password are required.')
  }

  try {
    const cred = await signInWithEmailAndPassword(auth, cleanEmail, cleanPassword)
    const user = await getOrCreateGoogleUserDoc(cred.user)
    return await buildUserProfilePayload(user)
  } catch (err) {
    throw new Error(formatFirebaseError(err))
  }
}

export async function loginWithGoogle() {
  let resolveInit
  let uid = null

  try {
    const cred = await signInWithPopup(auth, googleProvider)
    uid = cred.user.uid

    const initPromise = new Promise((resolve) => {
      resolveInit = resolve
    })
    pendingUserInit.set(uid, initPromise)

    const user = await getOrCreateGoogleUserDoc(cred.user)
    resolveInit()
    pendingUserInit.delete(uid)

    const payload = await buildUserProfilePayload(user)
    return {
      ...payload,
      needsProfileCompletion: !user.profile_completed,
    }
  } catch (err) {
    if (resolveInit) resolveInit()
    if (uid) pendingUserInit.delete(uid)
    throw new Error(formatFirebaseError(err))
  }
}

export async function completeUserProfile(
  uid,
  { name, mobile, department, password = '', requirePassword = false },
) {
  const cleanName = String(name || '').trim()
  const cleanMobile = String(mobile || '').trim()
  const cleanDept = String(department || '').trim().toUpperCase()
  const cleanPassword = String(password || '')

  const nameErr = validators.name(cleanName)
  if (nameErr) throw new Error(nameErr)
  const mobileErr = validators.phone(cleanMobile)
  if (mobileErr) throw new Error(mobileErr)
  const deptErr = validators.department(cleanDept)
  if (deptErr) throw new Error(deptErr)
  if (requirePassword || cleanPassword.length > 0) {
    const pwErr = validators.newPassword(cleanPassword)
    if (pwErr) throw new Error(pwErr)
  }

  try {
    const currentUser = auth.currentUser
    if (cleanPassword) {
      if (!currentUser || currentUser.uid !== uid || !currentUser.email) {
        throw new Error('Please sign out and sign in again with Google to set your password.')
      }
      const hasPasswordProvider = currentUser.providerData?.some(
        (provider) => provider.providerId === 'password',
      )
      if (hasPasswordProvider) {
        await updatePassword(currentUser, cleanPassword)
      } else {
        try {
          const credential = EmailAuthProvider.credential(currentUser.email, cleanPassword)
          await linkWithCredential(currentUser, credential)
        } catch (linkErr) {
          if (linkErr?.code === 'auth/provider-already-linked') {
            await updatePassword(currentUser, cleanPassword)
          } else {
            throw linkErr
          }
        }
      }
    }

    const userRef = doc(db, 'users', uid)
    await setDoc(
      userRef,
      {
        name: cleanName,
        mobile: cleanMobile,
        department: cleanDept,
        profile_completed: true,
      },
      { merge: true },
    )

    if (currentUser && currentUser.uid === uid) {
      await updateProfile(currentUser, { displayName: cleanName })
    }

    const [regSnap, resSnap] = await Promise.all([
      getDocs(query(collection(db, 'registrations'), where('user_id', '==', uid))),
      getDocs(query(collection(db, 'results'), where('user_id', '==', uid))),
    ])

    if (!regSnap.empty || !resSnap.empty) {
      const batch = writeBatch(db)
      for (const d of regSnap.docs) {
        batch.update(d.ref, {
          name: cleanName,
          mobile: cleanMobile,
          department: cleanDept,
        })
      }
      for (const d of resSnap.docs) {
        batch.update(d.ref, {
          name: cleanName,
          department: cleanDept,
        })
      }
      await batch.commit()
    }

    const updatedSnap = await getDoc(userRef)
    const user = normalizeUserDoc(uid, updatedSnap.data(), auth.currentUser)
    return await buildUserProfilePayload(user)
  } catch (err) {
    throw new Error(formatFirebaseError(err))
  }
}

export async function changeUserPassword({ currentPassword = '', newPassword }) {
  const currentUser = auth.currentUser
  if (!currentUser || !currentUser.email) {
    throw new Error('Please sign in again before changing your password.')
  }

  const newPw = String(newPassword || '')
  const pwErr = validators.newPassword(newPw)
  if (pwErr) throw new Error(pwErr)

  const hasPassword = Boolean(
    currentUser.providerData?.some((p) => p.providerId === 'password'),
  )

  try {
    if (hasPassword) {
      const currentPw = String(currentPassword || '')
      if (!currentPw) {
        throw new Error('Enter your current password.')
      }
      if (currentPw === newPw) {
        throw new Error('New password must be different from your current password.')
      }
      try {
        const cred = EmailAuthProvider.credential(currentUser.email, currentPw)
        await reauthenticateWithCredential(currentUser, cred)
      } catch (reauthErr) {
        if (
          reauthErr?.code === 'auth/invalid-credential' ||
          reauthErr?.code === 'auth/wrong-password'
        ) {
          throw new Error('Current password is incorrect.')
        }
        throw reauthErr
      }
      await updatePassword(currentUser, newPw)
    } else {
      const cred = EmailAuthProvider.credential(currentUser.email, newPw)
      try {
        await linkWithCredential(currentUser, cred)
      } catch (linkErr) {
        if (linkErr?.code === 'auth/requires-recent-login') {
          await reauthenticateWithPopup(currentUser, googleProvider)
          await linkWithCredential(currentUser, cred)
        } else if (linkErr?.code === 'auth/provider-already-linked') {
          await updatePassword(currentUser, newPw)
        } else {
          throw linkErr
        }
      }
    }

    return await refreshCurrentUser()
  } catch (err) {
    if (err instanceof Error && !err.code) {
      throw err
    }
    throw new Error(formatFirebaseError(err))
  }
}

export async function logoutUser() {
  try {
    await signOut(auth)
  } catch (err) {
    throw new Error(formatFirebaseError(err))
  }
}

async function verifyAdminAccess(firebaseUser) {
  if (!firebaseUser) return null
  const uid = firebaseUser.uid
  const email = String(firebaseUser.email || '').trim().toLowerCase()

  const checks = [
    getDoc(doc(db, 'admins', uid)),
    ...(email ? [getDoc(doc(db, 'admins', email))] : []),
    getDoc(doc(db, 'users', uid)),
    ...(email ? [getDocs(collection(db, 'admin'))] : []),
  ]
  const [adminByUid, ...rest] = await Promise.allSettled(checks)
  const adminByEmail = email ? rest[0] : null
  const userDoc = email ? rest[1] : rest[0]
  const adminCollectionSnap = email ? rest[2] : null

  const isActiveAdminDoc = (snapResult) => {
    if (snapResult?.status !== 'fulfilled' || !snapResult.value?.exists()) {
      return false
    }
    const data = snapResult.value.data() || {}
    return data.active !== false
  }

  const isUserAdmin = () => {
    if (userDoc?.status !== 'fulfilled' || !userDoc.value?.exists()) {
      return false
    }
    const data = userDoc.value.data() || {}
    return data.role === 'admin' || data.is_admin === true
  }

  const isAdminCollectionBoolean = () => {
    if (!email || adminCollectionSnap?.status !== 'fulfilled') {
      return false
    }
    for (const d of adminCollectionSnap.value.docs) {
      const data = d.data() || {}
      for (const [key, val] of Object.entries(data)) {
        if (key.trim().toLowerCase() === email && val === true) {
          return true
        }
      }
    }
    return false
  }

  const authorized =
    isActiveAdminDoc(adminByUid) ||
    isActiveAdminDoc(adminByEmail) ||
    isUserAdmin() ||
    isAdminCollectionBoolean()

  if (!authorized) {
    return null
  }

  return {
    id: uid,
    email,
    name: String(
      (adminByUid?.status === 'fulfilled' && adminByUid.value?.data()?.name) ||
        (adminByEmail?.status === 'fulfilled' && adminByEmail.value?.data()?.name) ||
        (userDoc?.status === 'fulfilled' && userDoc.value?.data()?.name) ||
        firebaseUser.displayName ||
        email ||
        'Admin',
    ).trim(),
  }
}

export function subscribeAdminAuth(callback) {
  return onAuthStateChanged(auth, async (firebaseUser) => {
    if (!firebaseUser) {
      callback({ admin: null, error: '' })
      return
    }
    try {
      const admin = await verifyAdminAccess(firebaseUser)
      if (!admin) {
        callback({
          admin: null,
          error: 'Access denied. This account is not authorized as an admin.',
        })
        return
      }
      callback({ admin, error: '' })
    } catch (err) {
      callback({
        admin: null,
        error: formatFirebaseError(err),
      })
    }
  })
}

export async function loginAdminWithEmail({ email, password }) {
  const cleanEmail = String(email || '').trim().toLowerCase()
  const cleanPassword = String(password || '')

  const emailErr = validators.email(cleanEmail)
  if (emailErr) throw new Error(emailErr)
  const pwErr = validators.password(cleanPassword)
  if (pwErr) throw new Error(pwErr)

  try {
    const cred = await signInWithEmailAndPassword(auth, cleanEmail, cleanPassword)
    const admin = await verifyAdminAccess(cred.user)
    if (!admin) {
      await signOut(auth)
      throw new Error(
        'Access denied. This account is not authorized for the admin console.',
      )
    }
    return { admin }
  } catch (err) {
    if (err instanceof Error && !err.code) {
      throw err
    }
    throw new Error(formatFirebaseError(err))
  }
}

export async function loginAdminWithGoogle() {
  try {
    const cred = await signInWithPopup(auth, googleProvider)
    const admin = await verifyAdminAccess(cred.user)
    if (!admin) {
      await signOut(auth)
      throw new Error(
        'Access denied. This account is not authorized for the admin console.',
      )
    }
    return { admin }
  } catch (err) {
    if (err instanceof Error && !err.code) {
      throw err
    }
    throw new Error(formatFirebaseError(err))
  }
}

export async function fetchEvents(userId = null) {
  try {
    const [rawEvents, resultsSnap, userRegsSnap] = await Promise.all([
      ensureEventsSeeded(),
      getDocs(collection(db, 'results')),
      userId
        ? getDocs(
            query(collection(db, 'registrations'), where('user_id', '==', userId)),
          )
        : Promise.resolve(null),
    ])

    const registeredSlugs = new Set()
    if (userRegsSnap) {
      for (const d of userRegsSnap.docs) {
        registeredSlugs.add(d.data().event_slug)
      }
    }

    const resultsMap = new Map()
    for (const d of resultsSnap.docs) {
      const r = d.data()
      if (!resultsMap.has(r.event_slug)) resultsMap.set(r.event_slug, [])
      resultsMap.get(r.event_slug).push(normalizeResultItem(r))
    }

    for (const list of resultsMap.values()) {
      list.sort((a, b) => a.position - b.position)
    }

    const sortedEvents = sortEvents(rawEvents)
    return sortedEvents.map((ev) => serializeEvent(ev, registeredSlugs, resultsMap))
  } catch (err) {
    throw new Error(formatFirebaseError(err))
  }
}

export async function fetchEventDetail(slug, userId = null) {
  try {
    await ensureEventsSeeded()
    const eventSnap = await getDoc(doc(db, 'events', slug))
    const seedFallback = !LEGACY_SLUG_SET.has(slug) ? SEED_BY_SLUG.get(slug) : null
    if (!eventSnap.exists() && !seedFallback) {
      throw new Error('Event not found.')
    }

    const eventRow = mergeSeedEvent(
      eventSnap.exists() ? { id: eventSnap.id, ...eventSnap.data() } : { ...seedFallback, id: slug },
    )

    const [regsSnap, resultsSnap] = await Promise.all([
      getDocs(
        query(collection(db, 'registrations'), where('event_slug', '==', slug)),
      ),
      getDocs(query(collection(db, 'results'), where('event_slug', '==', slug))),
    ])

    const registeredSlugs = new Set()
    let registeredAt = null
    let registrationReference = null
    if (userId) {
      for (const d of regsSnap.docs) {
        const reg = d.data()
        if (reg.user_id === userId) {
          registeredSlugs.add(slug)
          registeredAt = reg.created_at || null
          registrationReference = reg.reference || null
          break
        }
      }
    }

    const results = resultsSnap.docs
      .map((d) => normalizeResultItem(d.data()))
      .sort((a, b) => a.position - b.position)

    const resultsMap = new Map([[slug, results]])

    return {
      ...serializeEvent(eventRow, registeredSlugs, resultsMap),
      registration_count: regsSnap.size,
      registered_at: registeredAt,
      registration_reference: registrationReference,
    }
  } catch (err) {
    throw new Error(formatFirebaseError(err))
  }
}

export async function registerForEvent(slug, user, details = {}) {
  if (!user) {
    throw new Error('Please login to register for an event.')
  }

  const participant = details.participant || {}
  const finalName = String(participant.name || user.name || '').trim()
  const finalMobile = String(participant.phone || user.mobile || '').trim()
  const finalDept = String(participant.department || user.department || '')
    .trim()
    .toUpperCase()

  const nameErr = validators.name(finalName)
  if (nameErr) throw new Error(nameErr)
  const mobileErr = validators.phone(finalMobile)
  if (mobileErr) throw new Error(mobileErr)
  const deptErr = validators.department(finalDept)
  if (deptErr) throw new Error(deptErr)

  try {
    const eventSnap = await getDoc(doc(db, 'events', slug))
    const eventData = eventSnap.exists() ? eventSnap.data() : {}
    if (eventData?.event_completed) {
      throw new Error('This event has already been completed.')
    }
    const currentStatus = eventData?.registrationStatus || 'open'
    if (currentStatus === 'closed') {
      throw new Error('Registration for this event is currently closed.')
    }

    if (!isProfileComplete(user)) {
      await completeUserProfile(user.id, {
        name: finalName,
        mobile: finalMobile,
        department: finalDept,
      })
    }

    const regRef = doc(db, 'registrations', `${slug}_${user.id}`)
    const existing = await getDoc(regRef)
    if (existing.exists()) {
      const data = existing.data()
      return {
        ok: true,
        already_registered: true,
        registered_at: data.created_at || null,
        reference: data.reference || `DISHA-${Date.now().toString(36).toUpperCase()}`,
      }
    }

    const createdAt = new Date().toISOString()
    const reference = `DISHA-${Date.now().toString(36).toUpperCase()}`
    await setDoc(regRef, {
      event_slug: slug,
      user_id: user.id,
      name: finalName,
      email: user.email,
      mobile: finalMobile,
      department: finalDept,
      college: String(participant.college || '').trim(),
      year: String(participant.year || '').trim(),
      team_name: String(details.meta?.bandName || details.teamName || '').trim(),
      event_meta: details.meta && typeof details.meta === 'object' ? details.meta : {},
      leader_meta:
        participant.meta && typeof participant.meta === 'object' ? participant.meta : {},
      members: Array.isArray(details.members) ? details.members : [],
      reference,
      created_at: createdAt,
    })

    return {
      ok: true,
      already_registered: false,
      registered_at: createdAt,
      reference,
    }
  } catch (err) {
    throw new Error(formatFirebaseError(err))
  }
}

export async function unregisterFromEvent(slug, userId) {
  if (!userId) {
    throw new Error('Authentication required.')
  }

  try {
    const eventSnap = await getDoc(doc(db, 'events', slug))
    if (eventSnap.exists() && eventSnap.data()?.event_completed) {
      throw new Error('Cannot cancel registration after the event is completed.')
    }
    if (eventSnap.exists() && eventSnap.data()?.allow_cancel === false) {
      throw new Error('Cancellation is currently closed for this event.')
    }

    const resSnap = await getDocs(
      query(collection(db, 'results'), where('event_slug', '==', slug)),
    )
    const hasResult = resSnap.docs.some((d) => d.data().user_id === userId)
    if (hasResult) {
      throw new Error(
        'Cannot cancel registration after winning results are announced.',
      )
    }

    await deleteDoc(doc(db, 'registrations', `${slug}_${userId}`))
    return { ok: true }
  } catch (err) {
    throw new Error(formatFirebaseError(err))
  }
}

export async function updateEventVenueAndSchedule(
  slug,
  { venue = '', event_date = '', event_time = '' },
) {
  const cleanVenue = String(venue || '').trim()
  const cleanDate = String(event_date || '').trim()
  const cleanTime = String(event_time || '').trim()

  if (!cleanVenue) {
    throw new Error('Please enter a venue to announce.')
  }

  try {
    const eventRef = doc(db, 'events', slug)
    const payload = {
      venue: cleanVenue,
      venue_announced: true,
      ...(cleanDate ? { event_date: cleanDate, date_announced: true } : {}),
      event_time: cleanTime,
    }
    await setDoc(eventRef, payload, { merge: true })
    return { ok: true, ...payload }
  } catch (err) {
    throw new Error(formatFirebaseError(err))
  }
}

export async function setEventRegistrationStatus(slug, status) {
  const next = status === 'closed' ? 'closed' : 'open'
  try {
    const eventRef = doc(db, 'events', slug)
    await setDoc(eventRef, { registrationStatus: next }, { merge: true })
    return { ok: true, registrationStatus: next }
  } catch (err) {
    throw new Error(formatFirebaseError(err))
  }
}

export async function setEventAllowCancel(slug, allowCancel) {
  const next = Boolean(allowCancel)
  try {
    const eventRef = doc(db, 'events', slug)
    await setDoc(eventRef, { allow_cancel: next }, { merge: true })
    return { ok: true, allow_cancel: next }
  } catch (err) {
    throw new Error(formatFirebaseError(err))
  }
}

export async function setEventCompleted(slug, completed) {
  const next = Boolean(completed)
  try {
    const eventRef = doc(db, 'events', slug)
    const payload = {
      event_completed: next,
      ...(next ? { registrationStatus: 'closed', allow_cancel: false } : {}),
    }
    await setDoc(eventRef, payload, { merge: true })
    return { ok: true, ...payload }
  } catch (err) {
    throw new Error(formatFirebaseError(err))
  }
}

export async function fetchLeaderboard() {
  try {
    const eventSnap = await getDoc(doc(db, 'events', slug))
    if (eventSnap.exists() && eventSnap.data()?.event_completed) {
      throw new Error('Cannot cancel registration after the event is completed.')
    }
    if (eventSnap.exists() && eventSnap.data()?.allow_cancel === false) {
      throw new Error('Cancellation is currently closed for this event.')
    }

    const resSnap = await getDocs(collection(db, 'results'))

    const deptMap = new Map()
    for (const dept of CET_DEPARTMENTS) {
      deptMap.set(dept.code, {
        department: dept.code,
        total_points: 0,
        first_places: 0,
        second_places: 0,
        third_places: 0,
        total_podiums: 0,
      })
    }

    const indMap = new Map()

    for (const d of resSnap.docs) {
      const r = d.data()
      const pos = Number(r.position)
      const indPts = Number(r.individual_points ?? r.points ?? 0)
      const deptPts = Number(r.department_points ?? r.points ?? 0)
      const deptCode = String(r.awarded_department || r.department || '').toUpperCase()

      if (deptCode) {
        if (!deptMap.has(deptCode)) {
          deptMap.set(deptCode, {
            department: deptCode,
            total_points: 0,
            first_places: 0,
            second_places: 0,
            third_places: 0,
            total_podiums: 0,
          })
        }
        const entry = deptMap.get(deptCode)
        entry.total_points += deptPts
        if (pos === 1) entry.first_places += 1
        if (pos === 2) entry.second_places += 1
        if (pos === 3) entry.third_places += 1
        entry.total_podiums += 1
      }

      if (r.user_id) {
        if (!indMap.has(r.user_id)) {
          indMap.set(r.user_id, {
            user_id: r.user_id,
            name: r.name || 'Student',
            department: String(r.department || deptCode || '').toUpperCase(),
            total_points: 0,
            first_places: 0,
            second_places: 0,
            third_places: 0,
            total_podiums: 0,
          })
        }
        const person = indMap.get(r.user_id)
        person.total_points += indPts
        if (pos === 1) person.first_places += 1
        if (pos === 2) person.second_places += 1
        if (pos === 3) person.third_places += 1
        person.total_podiums += 1
      }
    }

    const departments = Array.from(deptMap.values()).sort((a, b) => {
      if (b.total_points !== a.total_points) return b.total_points - a.total_points
      if (b.first_places !== a.first_places) return b.first_places - a.first_places
      if (b.second_places !== a.second_places) return b.second_places - a.second_places
      return a.department.localeCompare(b.department)
    })

    const individuals = Array.from(indMap.values()).sort((a, b) => {
      if (b.total_points !== a.total_points) return b.total_points - a.total_points
      if (b.first_places !== a.first_places) return b.first_places - a.first_places
      if (b.second_places !== a.second_places) return b.second_places - a.second_places
      if (b.third_places !== a.third_places) return b.third_places - a.third_places
      return String(a.name).localeCompare(String(b.name))
    })

    return {
      departments,
      individuals,
    }
  } catch (err) {
    throw new Error(formatFirebaseError(err))
  }
}

export async function fetchAdminEvents() {
  try {
    const [rawEvents, regsSnap, resSnap] = await Promise.all([
      ensureEventsSeeded(),
      getDocs(collection(db, 'registrations')),
      getDocs(collection(db, 'results')),
    ])

    const regCounts = new Map()
    for (const d of regsSnap.docs) {
      const slug = d.data().event_slug
      regCounts.set(slug, (regCounts.get(slug) || 0) + 1)
    }

    const resCounts = new Map()
    for (const d of resSnap.docs) {
      const slug = d.data().event_slug
      resCounts.set(slug, (resCounts.get(slug) || 0) + 1)
    }

    return sortEvents(rawEvents).map((ev) => {
      const resultsCount = resCounts.get(ev.slug) || 0
      const categoryId = normalizeCategoryId(ev.category)
      return {
        id: ev.slug,
        slug: ev.slug,
        title: ev.title || ev.name,
        category: categoryId,
        categoryLabel: categoryById(categoryId).label,
        image_url: ev.image_url,
        venue: ev.venue,
        venue_announced: Boolean(ev.venue_announced),
        event_date: ev.event_date,
        date_announced: Boolean(ev.date_announced),
        event_time: ev.event_time || '',
        participation_type: ev.participation_type,
        registrationStatus: ev.registrationStatus || 'open',
        allow_cancel: ev.allow_cancel !== false,
        event_completed: Boolean(ev.event_completed),
        registration_count: regCounts.get(ev.slug) || 0,
        results_announced: resultsCount > 0,
        results_count: resultsCount,
      }
    })
  } catch (err) {
    throw new Error(formatFirebaseError(err))
  }
}

export async function fetchAdminEventDetail(slug) {
  try {
    await ensureEventsSeeded()
    const eventSnap = await getDoc(doc(db, 'events', slug))
    const seedFallback = !LEGACY_SLUG_SET.has(slug) ? SEED_BY_SLUG.get(slug) : null
    if (!eventSnap.exists() && !seedFallback) {
      throw new Error('Event not found.')
    }
    const event = mergeSeedEvent(
      eventSnap.exists() ? { id: eventSnap.id, ...eventSnap.data() } : { ...seedFallback, id: slug },
    )
    const categoryId = normalizeCategoryId(event.category)

    const [regsSnap, resSnap] = await Promise.all([
      getDocs(
        query(collection(db, 'registrations'), where('event_slug', '==', slug)),
      ),
      getDocs(query(collection(db, 'results'), where('event_slug', '==', slug))),
    ])

    const registrations = regsSnap.docs
      .map((d) => {
        const reg = d.data()
        return {
          registration_id: d.id,
          registered_at: reg.created_at,
          user_id: reg.user_id,
          name: reg.name,
          email: reg.email,
          mobile: reg.mobile,
          department: reg.department,
          college: reg.college || '',
          year: reg.year || '',
          team_name: reg.team_name || '',
          members: Array.isArray(reg.members) ? reg.members : [],
          reference: reg.reference || '',
        }
      })
      .sort((a, b) =>
        String(a.registered_at || '').localeCompare(String(b.registered_at || '')),
      )

    const results = resSnap.docs
      .map((d) => normalizeResultItem(d.data()))
      .sort((a, b) => a.position - b.position)

    return {
      event: {
        id: event.slug,
        slug: event.slug,
        title: event.title || event.name,
        category: categoryId,
        categoryLabel: categoryById(categoryId).label,
        image_url: event.image_url,
        summary: event.summary,
        venue: event.venue,
        venue_announced: Boolean(event.venue_announced),
        event_date: event.event_date,
        date_announced: Boolean(event.date_announced),
        event_time: event.event_time || '',
        participation_type: event.participation_type,
        registrationStatus: event.registrationStatus || 'open',
        allow_cancel: event.allow_cancel !== false,
        event_completed: Boolean(event.event_completed),
        points: {
          first: Number(event.points_first ?? 10),
          second: Number(event.points_second ?? 6),
          third: Number(event.points_third ?? 4),
        },
      },
      registrations,
      results,
    }
  } catch (err) {
    throw new Error(formatFirebaseError(err))
  }
}

export async function announceEventResults(slug, placementsInput) {
  try {
    const eventSnap = await getDoc(doc(db, 'events', slug))
    if (!eventSnap.exists()) {
      throw new Error('Event not found.')
    }
    const event = eventSnap.data()

    const defaultPts = {
      1: Number(event.points_first ?? 10),
      2: Number(event.points_second ?? 6),
      3: Number(event.points_third ?? 4),
    }

    const rawList = Array.isArray(placementsInput)
      ? placementsInput
      : [
          {
            position: 1,
            userId: placementsInput?.firstUserId,
            individualPoints: placementsInput?.firstIndividualPoints ?? defaultPts[1],
            departmentPoints: placementsInput?.firstDepartmentPoints ?? defaultPts[1],
            department: placementsInput?.firstDepartment,
          },
          {
            position: 2,
            userId: placementsInput?.secondUserId,
            individualPoints: placementsInput?.secondIndividualPoints ?? defaultPts[2],
            departmentPoints: placementsInput?.secondDepartmentPoints ?? defaultPts[2],
            department: placementsInput?.secondDepartment,
          },
          {
            position: 3,
            userId: placementsInput?.thirdUserId,
            individualPoints: placementsInput?.thirdIndividualPoints ?? defaultPts[3],
            departmentPoints: placementsInput?.thirdDepartmentPoints ?? defaultPts[3],
            department: placementsInput?.thirdDepartment,
          },
        ]

    const placements = rawList
      .filter((p) => Boolean(p?.userId))
      .map((p) => ({
        position: Number(p.position),
        userId: String(p.userId),
        individualPoints: Number(p.individualPoints ?? defaultPts[p.position] ?? 0),
        departmentPoints: Number(p.departmentPoints ?? defaultPts[p.position] ?? 0),
        department: p.department ? String(p.department).trim().toUpperCase() : '',
      }))

    if (placements.length === 0 || !placements.some((p) => p.position === 1)) {
      throw new Error('1st place winner must be selected.')
    }

    for (const p of placements) {
      if (
        Number.isNaN(p.individualPoints) ||
        p.individualPoints < 0 ||
        Number.isNaN(p.departmentPoints) ||
        p.departmentPoints < 0
      ) {
        throw new Error('Individual and department points must be 0 or greater.')
      }
    }

    const uniqueUsers = new Set(placements.map((p) => p.userId))
    if (uniqueUsers.size !== placements.length) {
      throw new Error(
        'The same student cannot hold multiple positions in one event.',
      )
    }

    const regsSnap = await getDocs(
      query(collection(db, 'registrations'), where('event_slug', '==', slug)),
    )
    const regByUserId = new Map()
    for (const d of regsSnap.docs) {
      const reg = d.data()
      regByUserId.set(reg.user_id, reg)
    }

    for (const p of placements) {
      if (!regByUserId.has(p.userId)) {
        throw new Error(
          'All selected winners must be registered participants of this event.',
        )
      }
    }

    const existingResSnap = await getDocs(
      query(collection(db, 'results'), where('event_slug', '==', slug)),
    )

    const batch = writeBatch(db)
    for (const d of existingResSnap.docs) {
      batch.delete(d.ref)
    }

    const announcedAt = new Date().toISOString()
    for (const p of placements) {
      const student = regByUserId.get(p.userId)
      const deptCode = p.department || String(student.department || '').toUpperCase()
      const resRef = doc(db, 'results', `${slug}_${p.position}`)
      batch.set(resRef, {
        event_slug: slug,
        position: p.position,
        user_id: p.userId,
        name: student.name,
        email: student.email,
        department: deptCode,
        awarded_department: deptCode,
        individual_points: p.individualPoints,
        department_points: p.departmentPoints,
        points: p.individualPoints,
        announced_at: announcedAt,
      })
    }

    await batch.commit()
    return await fetchAdminEventDetail(slug)
  } catch (err) {
    throw new Error(formatFirebaseError(err))
  }
}

export async function clearEventResults(slug) {
  try {
    const existingResSnap = await getDocs(
      query(collection(db, 'results'), where('event_slug', '==', slug)),
    )
    const batch = writeBatch(db)
    for (const d of existingResSnap.docs) {
      batch.delete(d.ref)
    }
    await batch.commit()
    return { ok: true, results: [] }
  } catch (err) {
    throw new Error(formatFirebaseError(err))
  }
}

export function downloadRegistrationsExcel(slug, registrations) {
  const rows = registrations.map((row, index) => ({
    'Sl No': index + 1,
    Reference: row.reference || '',
    Name: row.name || '',
    Email: row.email || '',
    Mobile: row.mobile || '',
    Department: row.department || '',
    College: row.college || '',
    Year: row.year || '',
    'Team Name': row.team_name || '',
    'Team Members': Array.isArray(row.members)
      ? row.members.map((m) => `${m.name} (${m.email})`).join(', ')
      : '',
    'Registered At': row.registered_at || '',
  }))

  const worksheet = XLSX.utils.json_to_sheet(rows)
  worksheet['!cols'] = [
    { wch: 7 },
    { wch: 16 },
    { wch: 24 },
    { wch: 28 },
    { wch: 15 },
    { wch: 12 },
    { wch: 30 },
    { wch: 10 },
    { wch: 20 },
    { wch: 36 },
    { wch: 24 },
  ]

  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Registrations')
  XLSX.writeFile(workbook, `${slug}-registrations.xlsx`)
}
