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
  flowId?: string
}

export type LessonVisualProps = {
  stepIndex: number
  playing: boolean
  stepId?: string
  flowId?: string
}

export type LessonModule = {
  id: LessonId
  title: string
  summary: string
  topicGroupId: TopicGroupId
  eyebrow: string
  durationMin: number
  accent: string
  steps: LessonStep[]
  Visual: FC<LessonVisualProps>
}
