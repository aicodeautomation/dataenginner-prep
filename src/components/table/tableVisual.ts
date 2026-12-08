import { createElement } from 'react'
import type { LessonVisualProps, SceneVisual } from '../../lessons/types'
import { TableScene } from './TableScene'
import type { TableFrame } from './types'

/** Builds a lesson Visual from frames keyed by scene id. The first frame is the fallback. */
export function tableVisual(frames: Record<string, TableFrame>, label: string): SceneVisual & { frames: Record<string, TableFrame> } {
  const first = Object.values(frames)[0]
  function Visual({ stepId }: LessonVisualProps) {
    return createElement(TableScene, { frame: (stepId && frames[stepId]) || first, label })
  }
  Visual.scenes = Object.keys(frames)
  Visual.frames = frames
  return Visual
}
