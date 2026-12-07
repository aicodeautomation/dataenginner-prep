import type { FC } from 'react'

export type LessonId = 'sql-windows' | 'shuffle-join' | 'cdc-merge'

export type LessonStep = {
  id: string
  title: string
  body: string
  progress: number
}

export type LessonVisualProps = {
  stepIndex: number
  playing: boolean
}

export type LessonModule = {
  id: LessonId
  title: string
  summary: string
  topic: string
  durationMin: number
  accent: string
  steps: LessonStep[]
  Visual: FC<LessonVisualProps>
}
