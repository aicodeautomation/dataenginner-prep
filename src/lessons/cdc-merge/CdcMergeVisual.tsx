import { FlatScene } from '../../components/scene/FlatScene'
import type { LessonVisualProps } from '../types'
import { cdcFrame } from './scene'

export function CdcMergeVisual({ stepId }: LessonVisualProps) {
  return <FlatScene frame={cdcFrame(stepId)} label="Change events becoming SCD Type 2 versions of customer 9" />
}
