import type { LessonId, LessonModule, TopicGroup, TopicGroupId } from './types'

export type TopicNavLesson = {
  id: LessonId
  title: string
  summary: string
  eyebrow: string
}

export type TopicNavGroup = {
  id: TopicGroupId
  title: string
  blurb: string
  lessons: TopicNavLesson[]
}

export function buildTopicNav(
  groups: TopicGroup[],
  lessonModules: LessonModule[],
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
      })),
  }))
}
