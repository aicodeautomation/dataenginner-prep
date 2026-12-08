import { useSyncExternalStore } from 'react'
import type { LessonId } from '../lessons/types'

/**
 * What the learner has done, kept in this browser only. A lesson counts as done
 * once its last step is reached. The last lesson opened is where "/" resumes.
 */
type Progress = {
  done: LessonId[]
  last: LessonId | null
}

const KEY = 'conduit:progress:v1'
const EMPTY: Progress = { done: [], last: null }

function read(): Progress {
  try {
    const raw = window.localStorage.getItem(KEY)
    if (!raw) return EMPTY
    const parsed = JSON.parse(raw) as Partial<Progress>
    return {
      done: Array.isArray(parsed.done) ? parsed.done : [],
      last: typeof parsed.last === 'string' ? parsed.last : null,
    }
  } catch {
    return EMPTY
  }
}

let snapshot: Progress = typeof window === 'undefined' ? EMPTY : read()
const listeners = new Set<() => void>()

function write(next: Progress) {
  snapshot = next
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    // Private mode or storage full: progress lives for this tab only.
  }
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  const onStorage = (event: StorageEvent) => {
    if (event.key !== KEY) return
    snapshot = read()
    listener()
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}

export function useProgress(): Progress {
  return useSyncExternalStore(subscribe, () => snapshot, () => EMPTY)
}

export function getProgress(): Progress {
  return snapshot
}

export function markOpened(id: LessonId) {
  if (snapshot.last === id) return
  write({ ...snapshot, last: id })
}

export function markDone(id: LessonId) {
  if (snapshot.done.includes(id)) return
  write({ ...snapshot, done: [...snapshot.done, id] })
}
