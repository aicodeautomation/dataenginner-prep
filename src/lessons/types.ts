import type { FC } from 'react'

export type LessonId =
  | 'sql-windows'
  | 'shuffle-join'
  | 'cdc-merge'
  | 'star-grain'
  | 'medallion-flow'
  | 'skew-salt'

export type TopicGroupId =
  | 'sql'
  | 'modeling'
  | 'pipelines'
  | 'spark'
  | 'warehousing'
  | 'streaming'
  | 'system-design'
  | 'behavioral'

export type TopicGroup = {
  id: TopicGroupId
  title: string
  blurb: string
}

export type StepCode = {
  language: 'sql' | 'python' | 'text'
  title?: string
  source: string
}

export type LessonStep = {
  id: string
  title: string
  body: string
  progress: number
  code?: StepCode
}

export type LessonVisualProps = {
  stepIndex: number
  playing: boolean
}

export type LessonModule = {
  id: LessonId
  title: string
  summary: string
  topicGroupId: TopicGroupId
  /** Short label for the lesson eyebrow. */
  topic: string
  durationMin: number
  accent: string
  steps: LessonStep[]
  Visual: FC<LessonVisualProps>
}
