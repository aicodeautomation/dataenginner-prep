import { FlatScene } from '../../components/scene/FlatScene'
import type { LessonVisualProps } from '../types'
import { SCENE_IDS, medallionFrame } from './scene'

export function MedallionVisual({ stepId }: LessonVisualProps) {
  return <FlatScene frame={medallionFrame(stepId)} label="Order rows moving from bronze to silver, through a quality gate, to gold" />
}

MedallionVisual.scenes = SCENE_IDS
MedallionVisual.frameAt = (id: string) => medallionFrame(id)
