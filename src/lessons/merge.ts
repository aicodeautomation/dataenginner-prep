import { tableVisual } from '../components/table/tableVisual'
import type { TableFrame } from '../components/table/types'
import type { LessonModule, LessonStep, SceneVisual } from './types'

type Framed = SceneVisual & { frames?: Record<string, TableFrame> }

/**
 * Folds follow-on lessons into a base lesson, for topics interviews ask as one
 * question (skew, then AQE, then salting). The base keeps its id, so its URL
 * and progress still work. Each folded lesson drops its warm-up (it recalled
 * the base) and keeps its check, so the merged lesson still opens with recall
 * and closes with a check.
 *
 * Lessons that share a Visual reuse it. Table lessons get one table visual
 * with the folded lesson's frames prefixed by its id.
 */
export function mergeLessons(
  base: LessonModule,
  extras: LessonModule[],
  patch: Pick<LessonModule, 'title' | 'summary'> & Partial<LessonModule>,
): LessonModule {
  const shared = extras.every((extra) => extra.Visual === base.Visual)
  let Visual = base.Visual
  if (!shared) {
    const frames: Record<string, TableFrame> = { ...(base.Visual as Framed).frames }
    for (const extra of extras) {
      const own = (extra.Visual as Framed).frames
      if (!own) throw new Error(`${extra.id}: only lessons with a shared visual or table frames can be merged`)
      for (const [key, frame] of Object.entries(own)) frames[`${extra.id}:${key}`] = frame
    }
    Visual = tableVisual(frames, `${base.title}, then ${extras.map((e) => e.title).join(', ')}`)
  }

  const prefix = (extra: LessonModule, step: LessonStep): LessonStep => {
    const scene = step.scene ?? step.id
    return { ...step, id: `${extra.id}-${step.id}`, scene: shared ? scene : `${extra.id}:${scene}` }
  }
  const steps = [
    ...base.steps,
    ...extras.flatMap((extra) => extra.steps.filter((s) => s.kind !== 'recall').map((s) => prefix(extra, s))),
  ].map((step, i, all) => ({ ...step, progress: Number(((i + 1) / all.length).toFixed(3)) }))

  const metrics = [...(base.metrics ?? [])]
  for (const extra of extras) for (const m of extra.metrics ?? []) if (!metrics.some((x) => x.id === m.id)) metrics.push(m)

  return {
    ...base,
    durationMin: base.durationMin + extras.reduce((sum, e) => sum + e.durationMin, 0),
    steps,
    metrics,
    learn: [
      ...(base.learn ?? []),
      ...extras.flatMap((extra) =>
        (extra.learn ?? []).map((item) => ({ ...item, stepId: `${extra.id}-${item.stepId}` })),
      ),
    ],
    Visual,
    ...patch,
  }
}
