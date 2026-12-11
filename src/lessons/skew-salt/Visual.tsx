import { FlatScene } from '../../components/scene/FlatScene'
import type { LessonVisualProps } from '../types'
import { SCENE_IDS, skewFrame } from './scene'

export function SkewSaltVisual({ stepId }: LessonVisualProps) {
  return <FlatScene frame={skewFrame(stepId)} label="Fact rows for a hot key piling onto one join task, then spread by salt" />
}

SkewSaltVisual.scenes = SCENE_IDS
SkewSaltVisual.frameAt = (id: string) => skewFrame(id)
