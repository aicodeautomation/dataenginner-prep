import type { Exercise } from '../lessons/types'

/** Where a lesson's rubric ticks are kept: one JSON array of item indexes. */
export const rubricKey = (lessonId: string) => `conduit:rubric:${lessonId}`

/** The share of rubric points that likely passes this part of a round. */
export const PASS_SHARE = 0.7

export function passMark(exercise: Exercise): number {
  return Math.ceil(maxScore(exercise) * PASS_SHARE)
}

export function maxScore(exercise: Exercise): number {
  return exercise.rubric.reduce((sum, item) => sum + item.points, 0)
}

export function scoreOf(exercise: Exercise, ticked: Set<number>): number {
  return exercise.rubric.reduce((sum, item, i) => sum + (ticked.has(i) ? item.points : 0), 0)
}

export function parseTicks(raw: string | null): Set<number> {
  try {
    const parsed: unknown = JSON.parse(raw ?? '[]')
    return new Set(Array.isArray(parsed) ? parsed.filter((n): n is number => typeof n === 'number') : [])
  } catch {
    return new Set()
  }
}

/** The saved score for a lesson's exercise, read from this browser. */
export function rubricScore(lessonId: string, exercise: Exercise): { got: number; max: number } {
  let raw: string | null = null
  try {
    raw = window.localStorage.getItem(rubricKey(lessonId))
  } catch {
    // Storage unavailable.
  }
  return { got: scoreOf(exercise, parseTicks(raw)), max: maxScore(exercise) }
}
