import { useCallback, useSyncExternalStore } from 'react'

/**
 * Motion preference: the system setting (prefers-reduced-motion) unless the
 * learner picks one in the player. Their pick is remembered on this device.
 */
export type MotionChoice = 'system' | 'full' | 'reduced'

const KEY = 'conduit:motion'
const QUERY = '(prefers-reduced-motion: reduce)'
const listeners = new Set<() => void>()

function readChoice(): MotionChoice {
  try {
    const v = window.localStorage.getItem(KEY)
    return v === 'full' || v === 'reduced' ? v : 'system'
  } catch {
    return 'system'
  }
}

function systemReduced(): boolean {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia(QUERY).matches
}

function subscribe(cb: () => void) {
  listeners.add(cb)
  const mq = typeof window.matchMedia === 'function' ? window.matchMedia(QUERY) : null
  mq?.addEventListener('change', cb)
  return () => {
    listeners.delete(cb)
    mq?.removeEventListener('change', cb)
  }
}

const snapshot = () => `${readChoice()}:${systemReduced() ? 1 : 0}`

export function useMotion() {
  const snap = useSyncExternalStore(subscribe, snapshot, () => 'system:0')
  const [choice, sys] = snap.split(':') as [MotionChoice, string]
  const reduced = choice === 'reduced' || (choice === 'system' && sys === '1')
  const setChoice = useCallback((next: MotionChoice) => {
    try {
      if (next === 'system') window.localStorage.removeItem(KEY)
      else window.localStorage.setItem(KEY, next)
    } catch {
      // Storage unavailable: the choice lasts until reload.
    }
    document.documentElement.dataset.motion = next === 'system' ? '' : next
    for (const cb of listeners) cb()
  }, [])
  return { reduced, choice, systemReduced: sys === '1', setChoice }
}

/** Apply a saved choice before first paint, so CSS motion tokens follow it too. */
export function applySavedMotion() {
  const choice = readChoice()
  if (choice !== 'system') document.documentElement.dataset.motion = choice
}

/** Reads a duration token such as --dur-scene in milliseconds. */
export function durationToken(name: string, fallback: number): number {
  if (typeof window === 'undefined') return fallback
  const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
  const n = Number.parseFloat(raw)
  if (!Number.isFinite(n)) return fallback
  return raw.endsWith('ms') ? n : n * 1000
}
