import { describe, expect, it } from 'vitest'
import { lessons } from '../lessons/registry'
import { checkRows, runSql } from './runSql'

/**
 * Every lesson ends with a timed exercise that has a rubric and a model
 * answer. SQL model answers must pass their own tests, and the starter must
 * not, so the test is meaningful. Python and PySpark exercises are checked by
 * pytest (exercises/); here we only check the files are wired up.
 */

describe.each(lessons.map((lesson) => [lesson.id, lesson] as const))('%s exercise', (id, lesson) => {
  const ex = lesson.exercise

  it('ends the lesson with a timed exercise, a rubric and a model answer', () => {
    expect(ex, `${id} has no exercise`).toBeDefined()
    expect(ex!.minutes).toBeGreaterThanOrEqual(5)
    expect(ex!.minutes).toBeLessThanOrEqual(45)
    expect(ex!.prompt.length).toBeGreaterThan(40)
    expect(ex!.rubric.length).toBeGreaterThanOrEqual(3)
    expect(ex!.rubric.every((item) => item.points > 0 && item.text.length > 10)).toBe(true)
    expect(ex!.model.source.trim().length).toBeGreaterThan(20)
  })

  if (ex?.kind === 'sql') {
    it('is a runnable SQL exercise whose model answer passes and whose starter does not', async () => {
      expect(ex.sql).toBeDefined()
      const model = await runSql(ex.sql!.setup, ex.model.source, ex.sql!.repeat)
      if (!model.ok) throw new Error(model.error)
      const report = checkRows(model, ex.sql!)
      expect(report.problems, 'model answer').toEqual([])
      const starter = await runSql(ex.sql!.setup, ex.sql!.starter, ex.sql!.repeat)
      expect(starter.ok && checkRows(starter, ex.sql!).pass, 'starter should not pass yet').toBe(false)
    }, 30_000)
  }

  if (ex?.kind === 'python' || ex?.kind === 'pyspark') {
    it('points at a pytest exercise folder', () => {
      expect(ex.py).toBeDefined()
      // pyFiles() throws at import time when exercises/<module> lacks starter.py, solution.py or a test file.
      expect(ex.py!.starter).toMatch(/NotImplementedError/)
      expect(ex.model.source).not.toMatch(/NotImplementedError/)
      expect(ex.py!.tests).toMatch(/def test_/)
      if (ex.kind === 'pyspark') expect(ex.py!.tests).toMatch(/spark/)
    })
  }
})
