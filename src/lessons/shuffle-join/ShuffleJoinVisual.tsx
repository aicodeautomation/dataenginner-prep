import { FlatScene } from '../../components/scene/FlatScene'
import type { LessonVisualProps } from '../types'
import { shuffleFrame } from './scene'

export function ShuffleJoinVisual({ stepId }: LessonVisualProps) {
  return <FlatScene frame={shuffleFrame(stepId)} label="Orders and customers rows moving between executors" />
}
