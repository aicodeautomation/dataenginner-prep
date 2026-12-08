import { FlatScene } from '../../components/scene/FlatScene'
import { IsoScene } from '../../components/scene/IsoScene'
import type { LessonVisualProps } from '../types'
import { shuffleFrame } from './scene'

export function ShuffleJoinVisual({ stepId, variant }: LessonVisualProps) {
  const frame = shuffleFrame(stepId)
  const label = 'Orders and customers rows moving between executors'
  return variant === 'iso' ? <IsoScene frame={frame} label={label} /> : <FlatScene frame={frame} label={label} />
}
