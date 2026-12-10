import { FlatScene } from '../../components/scene/FlatScene'
import type { LessonVisualProps } from '../types'
import { SCENE_IDS, cdcFrame } from './scene'

export function CdcMergeVisual({ stepId }: LessonVisualProps) {
  return <FlatScene frame={cdcFrame(stepId)} label="Change events becoming SCD Type 2 versions of customer 9" />
}

CdcMergeVisual.scenes = SCENE_IDS
CdcMergeVisual.frameAt = (id: string) => cdcFrame(id)
