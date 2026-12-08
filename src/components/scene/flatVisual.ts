import { createElement } from 'react'
import type { LessonVisualProps, SceneVisual } from '../../lessons/types'
import { buildFrame, type BoxDef, type FrameSpec, type TokenDef } from './build'
import { FlatScene } from './FlatScene'
import type { SceneFrame } from './types'

/**
 * Builds a lesson Visual from flat-scene specs keyed by scene id. The first
 * spec is the fallback. frameAt lets tests check every frame fits the stage.
 */
export function flatVisual(
  boxes: BoxDef[],
  tokens: Record<string, TokenDef>,
  specs: Record<string, FrameSpec>,
  label: string,
  legend?: SceneFrame['legend'],
): SceneVisual & { frameAt: (id: string) => SceneFrame } {
  const firstId = Object.keys(specs)[0]
  const frameAt = (id: string) => buildFrame(boxes, tokens, specs[id] ?? specs[firstId], legend)
  function Visual({ stepId }: LessonVisualProps) {
    return createElement(FlatScene, { frame: frameAt(stepId ?? firstId), label })
  }
  Visual.scenes = Object.keys(specs)
  Visual.frameAt = frameAt
  return Visual
}
