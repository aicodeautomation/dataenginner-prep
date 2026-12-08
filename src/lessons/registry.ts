import { topicGroups } from './topicGroups'
import { aiLessons } from './tracks/ai'
import { modelingLessons } from './tracks/modeling'
import { pipelineLessons } from './tracks/pipelines'
import { sparkLessons } from './tracks/spark'
import { sqlLessons } from './tracks/sql'
import { storageLessons } from './tracks/storage'
import { streamingLessons } from './tracks/streaming'
import type { LessonId, LessonModule } from './types'

const all = [...sqlLessons, ...modelingLessons, ...storageLessons, ...pipelineLessons, ...sparkLessons, ...streamingLessons, ...aiLessons]

/** Every built lesson, in track order, then ladder order within a track. */
export const lessons: LessonModule[] = topicGroups.flatMap((group) =>
  all.filter((lesson) => lesson.topicGroupId === group.id),
)

/** Old lesson URLs from before the split, pointed at the lesson that now opens that story. */
export const LEGACY_LESSON_IDS: Record<string, LessonId> = {
  'sql-windows': 'sql-ranking-ties',
  'shuffle-join': 'spark-shuffle',
  'skew-salt': 'spark-skew',
  'star-grain': 'model-grain',
  'cdc-merge': 'cdc-basics',
  'medallion-flow': 'medallion-layers',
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
