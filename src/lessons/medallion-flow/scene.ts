import { buildFrame, rowY, type BoxDef, type FrameSpec, type TokenDef } from '../../components/scene/build'
import type { SceneFrame } from '../../components/scene/types'

/**
 * Bronze, silver, a gate, then gold and quarantine. Bronze keeps its raw rows
 * for the whole lesson; silver rows are typed copies that fly out of them.
 * Teal = a good row, red = a row that fails the gate.
 */

const BRONZE: BoxDef = { id: 'bronze', label: 'Bronze', sub: 'raw JSON', x: 2, y: 4, w: 23, h: 49 }
const SILVER: BoxDef = { id: 'silver', label: 'Silver', sub: 'typed', x: 28, y: 4, w: 23, h: 49 }
const GATE: BoxDef = { id: 'gate', label: 'Gate', x: 54, y: 4, w: 11, h: 49 }
const GOLD: BoxDef = { id: 'gold', label: 'Gold', sub: 'revenue', x: 68, y: 4, w: 30, h: 22 }
const QUAR: BoxDef = { id: 'quar', label: 'Quarantine', x: 68, y: 31, w: 30, h: 22 }
const BOXES = [BRONZE, SILVER, GATE, GOLD, QUAR]

const W = 20
const tokens: Record<string, TokenDef> = {
  b1: { label: '100, "20.00"', shape: 'outline', hue: 'a', w: W },
  b1d: { label: '100, "20.00"', shape: 'outline', hue: 'a', w: W },
  b2: { label: '101, "40.00"', shape: 'outline', hue: 'a', w: W },
  b3: { label: 'null, "-5.00"', shape: 'outline', hue: 'danger', w: W },
  s1: { label: '100 · 20.00', shape: 'filled', hue: 'a', w: W, spawnFrom: 'b1' },
  s1d: { label: '100 · 20.00', shape: 'filled', hue: 'a', w: W, spawnFrom: 'b1d' },
  s2: { label: '101 · 40.00', shape: 'filled', hue: 'a', w: W, spawnFrom: 'b2' },
  s3: { label: 'null · -5.00', shape: 'filled', hue: 'danger', w: W, spawnFrom: 'b3' },
  r1: { label: 'id set', shape: 'outline', hue: 'neutral', w: 9.5 },
  r2: { label: 'amt≥0', shape: 'outline', hue: 'neutral', w: 9.5 },
  g: { label: '03-01 · 60.00', shape: 'filled', hue: 'a', w: 24, spawnFrom: 's2' },
}

const col = (box: BoxDef) => box.x + box.w / 2
const row = (box: BoxDef, r: number) => rowY(box, r * 1.3)

const bronze: FrameSpec['tokens'] = {
  b1: { x: col(BRONZE), y: row(BRONZE, 0) },
  b1d: { x: col(BRONZE), y: row(BRONZE, 1), tag: 'dup' },
  b2: { x: col(BRONZE), y: row(BRONZE, 2) },
  b3: { x: col(BRONZE), y: row(BRONZE, 3) },
}

const silver: FrameSpec['tokens'] = {
  ...bronze,
  s1: { x: col(SILVER), y: row(SILVER, 0), order: 0 },
  s2: { x: col(SILVER), y: row(SILVER, 1), order: 1 },
  s3: { x: col(SILVER), y: row(SILVER, 2), order: 2 },
}

const gated: FrameSpec['tokens'] = {
  ...silver,
  s1: { x: col(SILVER), y: row(SILVER, 0), tag: '✓' },
  s2: { x: col(SILVER), y: row(SILVER, 1), tag: '✓' },
  s3: { x: col(QUAR), y: row(QUAR, 0), tag: 'null id' },
}

const rules = (hue: 'a' | 'danger'): FrameSpec['tokens'] => ({
  r1: { x: col(GATE), y: row(GATE, 0), hue },
  r2: { x: col(GATE), y: row(GATE, 1), hue },
})

const LEGEND: SceneFrame['legend'] = [
  { hue: 'neutral', shape: 'outline', label: 'raw row (strings)' },
  { hue: 'neutral', shape: 'filled', label: 'typed row' },
  { hue: 'a', shape: 'filled', label: 'good row' },
  { hue: 'danger', shape: 'filled', label: 'fails the check' },
]

const SPECS: Record<string, FrameSpec> = {
  bronze: {
    boxes: { bronze: { tone: 'accent' }, silver: { tone: 'muted' }, gate: { tone: 'muted' }, gold: { tone: 'muted' }, quar: { tone: 'muted' } },
    tokens: bronze,
    notes: [{ id: 'n', x: 13.5, y: 44, text: 'landed as received' }],
  },
  silver: {
    boxes: { bronze: {}, silver: { tone: 'accent' }, gate: { tone: 'muted' }, gold: { tone: 'muted' }, quar: { tone: 'muted' } },
    tokens: { ...silver, s1d: { x: col(SILVER), y: row(SILVER, 0), dim: true } },
    notes: [{ id: 'n', x: 39.5, y: 44, text: 'cast + drop duplicate', tone: 'accent' }],
  },
  gate: {
    boxes: { bronze: {}, silver: {}, gate: { tone: 'danger' }, gold: { tone: 'muted' }, quar: { tone: 'danger' } },
    tokens: { ...gated, ...rules('danger') },
    notes: [{ id: 'n', x: 83, y: 49, text: 'held, not deleted', tone: 'danger' }],
  },
  audit: {
    boxes: {
      bronze: { tone: 'muted' },
      silver: { label: 'Write', sub: 'staging branch' },
      gate: { tone: 'accent', label: 'Audit' },
      gold: { tone: 'accent', label: 'Publish', sub: 'only if tests pass' },
      quar: { tone: 'danger' },
    },
    tokens: {
      ...gated,
      ...rules('a'),
      r1: { x: col(GATE), y: row(GATE, 0), hue: 'a', label: 'not_null' },
      r2: { x: col(GATE), y: row(GATE, 1), hue: 'a', label: 'range' },
      g: { x: col(GOLD), y: row(GOLD, 0) },
    },
    notes: [{ id: 'n', x: 41, y: 49, text: 'write → audit → publish', tone: 'accent' }],
  },
  gold: {
    boxes: { bronze: {}, silver: {}, gate: { tone: 'accent' }, gold: { tone: 'accent' }, quar: { tone: 'danger' } },
    tokens: { ...gated, ...rules('a'), g: { x: col(GOLD), y: row(GOLD, 0), order: 1 } },
    notes: [{ id: 'n', x: 83, y: 22, text: '20.00 + 40.00 only', tone: 'accent' }],
  },
}

export function medallionFrame(stepId: string | undefined): SceneFrame {
  const spec = SPECS[stepId ?? 'bronze'] ?? SPECS.bronze
  return buildFrame(BOXES, tokens, spec, LEGEND)
}
export const SCENE_IDS = Object.keys(SPECS)
