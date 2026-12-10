import type { Exercise, ExerciseKind, RubricItem } from '../lessons/types'

/** The starter, solution and tests of every Python and PySpark exercise, read from exercises/ at build time. */
const files = import.meta.glob('../../exercises/*/*/*.py', { query: '?raw', import: 'default', eager: true }) as Record<string, string>

export function pyFiles(module: string) {
  const dir = `../../exercises/${module}/`
  const starter = files[`${dir}starter.py`]
  const solution = files[`${dir}solution.py`]
  const tests = Object.entries(files).find(([path]) => path.startsWith(`${dir}test_`))?.[1]
  if (!starter || !solution || !tests) throw new Error(`exercises/${module} needs starter.py, solution.py and a test_*.py`)
  return { starter, solution, tests }
}

/** A runnable Python or PySpark exercise: the model answer is the tested solution file. */
export function pyExercise(
  kind: Extract<ExerciseKind, 'python' | 'pyspark'>,
  module: string,
  ex: { minutes: number; prompt: string; given?: string[]; rubric: RubricItem[]; notes?: string },
): Exercise {
  const f = pyFiles(module)
  return {
    kind,
    minutes: ex.minutes,
    prompt: ex.prompt,
    given: ex.given,
    rubric: ex.rubric,
    model: { language: 'python', source: f.solution, notes: ex.notes },
    py: { module, starter: f.starter, tests: f.tests },
  }
}

/** Shorthand for a rubric line. */
export const r = (points: number, text: string): RubricItem => ({ points, text })
