import { exercises } from '../exercises'
import { LESSON_EVIDENCE, MERGED_INTO, STUDY } from './evidence.generated'
import { mergeLessons } from './merge'
import { topicGroups } from './topicGroups'
import { aiLessons } from './tracks/ai'
import { aiDataLessons } from './tracks/aiData'
import { behavioralLessons } from './tracks/behavioral'
import { modelingLessons } from './tracks/modeling'
import { pipelineLessons } from './tracks/pipelines'
import { pythonLessons } from './tracks/python'
import { qualityLessons } from './tracks/quality'
import { sparkLessons } from './tracks/spark'
import { sqlLessons } from './tracks/sql'
import { storageLessons } from './tracks/storage'
import { streamingLessons } from './tracks/streaming'
import { systemDesignLessons } from './tracks/systemDesign'
import type { LessonId, LessonModule } from './types'

const raw = [
  ...sqlLessons,
  ...pythonLessons,
  ...modelingLessons,
  ...storageLessons,
  ...pipelineLessons,
  ...qualityLessons,
  ...sparkLessons,
  ...streamingLessons,
  ...systemDesignLessons,
  ...behavioralLessons,
  ...aiLessons,
  ...aiDataLessons,
]
const byId = new Map(raw.map((lesson) => [lesson.id, lesson]))
const pick = (id: LessonId) => {
  const lesson = byId.get(id)
  if (!lesson) throw new Error(`unknown lesson ${id}`)
  return lesson
}

/**
 * Lessons the interview study folds together, because reports ask them as one
 * question (research/gaps.md, "merge"). The base keeps its id and URL.
 */
const MERGES: { base: LessonId; extras: LessonId[]; title: string; summary: string }[] = [
  {
    base: 'sql-query-order',
    extras: ['sql-where-having'],
    title: 'How a query runs: the logical order, WHERE and HAVING',
    summary: 'FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY. Then why WHERE filters rows and HAVING filters groups.',
  },
  {
    base: 'cdc-basics',
    extras: ['cdc-apply-merge'],
    title: 'CDC: read the changelog, then apply it with MERGE',
    summary: 'What a change event carries, then one MERGE that closes the old version and opens the new one.',
  },
  {
    base: 'spark-skew',
    extras: ['spark-aqe', 'spark-salting'],
    title: 'Skew: find the hot key, let AQE split it, salt when you must',
    summary: 'One hot key parks most rows on one task. AQE splits the skewed partition; salting spreads the key when AQE cannot.',
  },
]

const folded = new Set(MERGES.flatMap((m) => m.extras))
const mergedById = new Map(
  MERGES.map((m) => [
    m.base,
    mergeLessons(pick(m.base), m.extras.map(pick), {
      title: m.title,
      summary: m.summary,
      prereqs: [...new Set([...(pick(m.base).prereqs ?? []), ...m.extras.flatMap((id) => pick(id).prereqs ?? [])])].filter(
        (id) => id !== m.base && !m.extras.includes(id),
      ),
    }),
  ]),
)

const remap = (id: LessonId) => (MERGED_INTO[id] as LessonId | undefined) ?? id

const prepared: LessonModule[] = raw
  .filter((lesson) => !folded.has(lesson.id))
  .map((lesson) => mergedById.get(lesson.id) ?? lesson)
  .map((lesson) => ({
    ...lesson,
    prereqs: lesson.prereqs ? [...new Set(lesson.prereqs.map(remap))].filter((id) => id !== lesson.id) : undefined,
    exercise: exercises[lesson.id],
  }))

/** How much the study says a lesson matters: share of sources that mention it, then its topic weight. */
export function lessonScore(id: LessonId): number {
  const ev = LESSON_EVIDENCE[id]
  return ev ? ev.sources / STUDY + ev.weight / 100 : 0
}

/**
 * Orders one track by interview weight while keeping prerequisites first: at
 * each point, the heaviest lesson whose same-track prerequisites are all placed.
 */
function orderTrack(track: LessonModule[]): LessonModule[] {
  const ids = new Set(track.map((l) => l.id))
  const placed: LessonModule[] = []
  const left = [...track]
  while (left.length) {
    const ready = left.filter((l) => (l.prereqs ?? []).every((p) => !ids.has(p) || placed.some((x) => x.id === p)))
    const pool = ready.length ? ready : left
    // Ties keep the authored ladder order.
    const next = pool.reduce((best, l) => (lessonScore(l.id) > lessonScore(best.id) + 1e-9 ? l : best), pool[0])
    placed.push(next)
    left.splice(left.indexOf(next), 1)
  }
  return placed
}

/** Every built lesson: tracks by interview weight, then lessons by weight within prerequisites. */
export const lessons: LessonModule[] = topicGroups.flatMap((group) =>
  orderTrack(prepared.filter((lesson) => lesson.topicGroupId === group.id)),
)

/** Old lesson URLs, pointed at the lesson that now opens that story. */
export const LEGACY_LESSON_IDS: Record<string, LessonId> = {
  'sql-windows': 'sql-ranking-ties',
  'shuffle-join': 'spark-shuffle',
  'skew-salt': 'spark-skew',
  'star-grain': 'model-grain',
  'cdc-merge': 'cdc-basics',
  'medallion-flow': 'medallion-layers',
  ...(MERGED_INTO as Record<string, LessonId>),
}

export function getLesson(id: string): LessonModule | undefined {
  return lessons.find((lesson) => lesson.id === id)
}

export function isLessonId(id: string): id is LessonId {
  return lessons.some((lesson) => lesson.id === id)
}

/** The next built lesson on the same track, so a learner can climb the ladder. */
export function nextLessonInTrack(lesson: LessonModule): LessonModule | undefined {
  const track = lessons.filter((item) => item.topicGroupId === lesson.topicGroupId)
  return track[track.indexOf(lesson) + 1]
}
