import { createElement, type FC } from 'react'
import type { LessonVisualProps } from '../../lessons/types'
import { TableScene } from './TableScene'
import type { TableFrame } from './types'

/** Builds a lesson Visual from frames keyed by scene id. The first frame is the fallback. */
export function tableVisual(frames: Record<string, TableFrame>, label: string): FC<LessonVisualProps> {
  const first = Object.values(frames)[0]
  function Visual({ stepId }: LessonVisualProps) {
    return createElement(TableScene, { frame: (stepId && frames[stepId]) || first, label })
  }
  return Visual
}
