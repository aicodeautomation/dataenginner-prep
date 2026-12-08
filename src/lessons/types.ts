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
  /** 1-based line numbers to highlight as the part this step is about. */
  highlight?: number[]
}

/** What role a step plays in the story. Shown as a tag above the title. */
export type StepKind = 'problem' | 'concept' | 'technique' | 'pitfall' | 'result' | 'interview'

export type CalloutKind = 'key' | 'notice' | 'pitfall' | 'interview'

export type StepCallout = {
  kind: CalloutKind
  text: string
}

/** A live counter shown above the stage. Values are set per step. */
export type LessonMetric = {
  id: string
  label: string
  unit?: string
}

export type MetricValue = number | string | null

export type LessonStep = {
  id: string
  title: string
  /** Short label for the step timeline. Defaults to the title. */
  short?: string
  kind?: StepKind
  body: string
  callout?: StepCallout
  /** Metric values at this step, keyed by LessonMetric.id. Missing ids show a dash. */
  metrics?: Record<string, MetricValue>
  /** Metric ids that changed in a way worth calling out (drawn in the accent). */
  metricFocus?: string[]
  progress: number
  code?: StepCode
  flowId?: string
}

export type LearnItem = {
  text: string
  /** The step that teaches it. The item ticks once the learner reaches that step. */
  stepId: string
}

export type VisualVariant = 'flat' | 'iso'

export type LessonVisualProps = {
  stepIndex: number
  /** Illustration style, for lessons that offer more than one. */
  variant?: VisualVariant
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
  metrics?: LessonMetric[]
  learn?: LearnItem[]
  /** Illustration styles this lesson's visual can draw. The first is the default. */
  variants?: VisualVariant[]
  Visual: FC<LessonVisualProps>
}
