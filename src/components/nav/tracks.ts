import { lessons } from '../../lessons/registry'
import { plannedLessons } from '../../lessons/roadmap'
import { topicGroups } from '../../lessons/topicGroups'
import { buildTopicNav, type TopicNavGroup } from '../../lessons/topicNav'
import type { LessonId, TopicGroupId } from '../../lessons/types'

/** One folder colour per track, so a track reads the same in the menu, search and lesson header. */
const TRACK_HUE: Record<TopicGroupId, string> = {
  sql: '#2f8f9d',
  python: '#2e6f40',
  modeling: '#5a8f5e',
  storage: '#7a63b8',
  pipelines: '#d08a48',
  spark: '#c0564a',
  streaming: '#3f78b5',
  ai: '#b8578f',
  'system-design': '#8a7d3c',
  behavioral: '#647a82',
}

export type Track = TopicNavGroup & {
  /** 1-based position on the course, shown as "01". */
  number: number
  hue: string
}

export const tracks: Track[] = buildTopicNav(topicGroups, lessons, plannedLessons).map((group, index) => ({
  ...group,
  number: index + 1,
  hue: TRACK_HUE[group.id] ?? '#647a82',
}))

export const builtLessonCount = lessons.length

export function trackNumber(n: number): string {
  return String(n).padStart(2, '0')
}

export function trackOf(id: TopicGroupId): Track | undefined {
  return tracks.find((track) => track.id === id)
}

/** Where a lesson sits in its track: "Lesson 2 of 5". */
export function positionInTrack(lessonId: LessonId): { track: Track; index: number; count: number } | undefined {
  for (const track of tracks) {
    const index = track.lessons.findIndex((lesson) => lesson.id === lessonId)
    if (index >= 0) return { track, index, count: track.lessons.length }
  }
  return undefined
}

/** Where "Learn" and "/" go: the last lesson opened, or the first lesson of the course. */
export function resumePath(last: string | null): string {
  const id = last && lessons.some((lesson) => lesson.id === last) ? last : lessons[0]?.id
  return id ? `/lessons/${id}` : '/lessons'
}
