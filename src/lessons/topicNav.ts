import type { LessonId, LessonLevel, LessonModule, PlannedLesson, TopicGroup, TopicGroupId } from './types'

export type TopicNavLesson = {
  id: LessonId
  title: string
  summary: string
  eyebrow: string
  level: LessonLevel
  durationMin: number
}

export type TopicNavGroup = {
  id: TopicGroupId
  title: string
  blurb: string
  lessons: TopicNavLesson[]
  planned: PlannedLesson[]
}

export function buildTopicNav(
  groups: TopicGroup[],
  lessonModules: LessonModule[],
  planned: Partial<Record<TopicGroupId, PlannedLesson[]>> = {},
): TopicNavGroup[] {
  return groups.map((group) => ({
    id: group.id,
    title: group.title,
    blurb: group.blurb,
    lessons: lessonModules
      .filter((lesson) => lesson.topicGroupId === group.id)
      .map((lesson) => ({
        id: lesson.id,
        title: lesson.title,
        summary: lesson.summary,
        eyebrow: lesson.eyebrow,
        level: lesson.level,
        durationMin: lesson.durationMin,
      })),
    planned: planned[group.id] ?? [],
  }))
}
