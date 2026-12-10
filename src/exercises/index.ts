import type { Exercise, LessonId } from '../lessons/types'
import { pyExercises } from './pyExercises'
import { sqlExercises } from './sql'
import { sqlModelingExercises } from './sqlModeling'
import { sqlPipelineExercises } from './sqlPipelines'
import { textExercises } from './text'

/** Every lesson's closing exercise, keyed by lesson id. */
export const exercises: Partial<Record<LessonId, Exercise>> = {
  ...sqlExercises,
  ...sqlModelingExercises,
  ...sqlPipelineExercises,
  ...pyExercises,
  ...textExercises,
}
