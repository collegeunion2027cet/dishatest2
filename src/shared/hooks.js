import { useEffect, useSyncExternalStore } from 'react'

const KEY = 'disha.fx'
const listeners = new Set()

function readFx() {
  try {
    const saved = localStorage.getItem(KEY)
    if (saved) return saved === 'on'
  } catch {
    /* ignore */
  }
  if (typeof window !== 'undefined' && window.matchMedia) {
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  }
  return true
}

let currentFx = readFx()
const applyFx = () => {
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.fx = currentFx ? 'on' : 'off'
  }
}
applyFx()

export function setFx(on) {
  currentFx = on
  applyFx()
  try {
    localStorage.setItem(KEY, on ? 'on' : 'off')
  } catch {
    /* ignore */
  }
  listeners.forEach((l) => l())
}

const subscribeFx = (l) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

export const useFx = () => useSyncExternalStore(subscribeFx, () => currentFx)

export function useTilt(enabled) {
  useEffect(() => {
    if (!enabled) return
    let last = null
    const reset = () => {
      last?.style.removeProperty('--rx')
      last?.style.removeProperty('--ry')
      last = null
    }
    const move = (e) => {
      if (e.pointerType !== 'mouse') return
      const el = e.target?.closest?.('.card, .world, .shot')
      if (el !== last) reset()
      if (!el) return
      const r = el.getBoundingClientRect()
      el.style.setProperty('--rx', `${((e.clientY - r.top) / r.height - 0.5) * -14}deg`)
      el.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 16}deg`)
      last = el
    }
    window.addEventListener('pointermove', move)
    return () => {
      window.removeEventListener('pointermove', move)
      reset()
    }
  }, [enabled])
}

export function useTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · DISHA CET 2027` : 'DISHA CET 2027'
  }, [title])
}

export const validators = {
  name: (v) => (String(v || '').trim().length >= 2 ? '' : 'Enter a name with at least 2 characters.'),
  email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v || '').trim()) ? '' : 'Enter a valid email, like player@example.com.'),
  phone: (v) => (/^[+\d\s-]{8,15}$/.test(String(v || '').trim()) ? '' : 'Enter a valid 10-digit mobile number.'),
  required: (v) => (String(v || '').trim() ? '' : 'This field is required.'),
}
