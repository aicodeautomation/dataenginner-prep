import { buildFrame, rowY, type BoxDef, type FrameSpec, type TokenDef } from '../../components/scene/build'
import type { SceneFrame } from '../../components/scene/types'

/**
 * Four join tasks side by side and the small dimension on the right.
 * Copper = the hot key A, teal = key B. Filled = fact rows, outline = dimension rows.
 * Each task has a load meter, so the pile-up reads as a full red bar.
 */

const LANE_W = 17
const lanes: BoxDef[] = [0, 1, 2, 3].map((i) => ({
  id: `t${i}`,
  label: `Task ${i}`,
  x: 3 + i * (LANE_W + 2.5),
  y: 4,
  w: LANE_W,
  h: 49,
}))
const DIM: BoxDef = { id: 'dim', label: 'dim_customer', x: 82, y: 4, w: 16, h: 49 }
const BOXES = [...lanes, DIM]

const T = 13
const tokens: Record<string, TokenDef> = {
  a1: { label: 'A', shape: 'filled', hue: 'b', w: T },
  a2: { label: 'A', shape: 'filled', hue: 'b', w: T },
  a3: { label: 'A', shape: 'filled', hue: 'b', w: T },
  a4: { label: 'A', shape: 'filled', hue: 'b', w: T },
  b1: { label: 'B', shape: 'filled', hue: 'a', w: T },
  dA: { label: 'A', shape: 'outline', hue: 'b', w: 12 },
  dB: { label: 'B', shape: 'outline', hue: 'a', w: 12 },
  // Salted copies of the dimension, one per salt value.
  dA0: { label: 'A·0', shape: 'outline', hue: 'b', w: 12, spawnFrom: 'dA' },
  dA1: { label: 'A·1', shape: 'outline', hue: 'b', w: 12, spawnFrom: 'dA' },
  dA2: { label: 'A·2', shape: 'outline', hue: 'b', w: 12, spawnFrom: 'dA' },
  dA3: { label: 'A·3', shape: 'outline', hue: 'b', w: 12, spawnFrom: 'dA' },
  dB0: { label: 'B·0', shape: 'outline', hue: 'a', w: 12, spawnFrom: 'dB' },
  dB1: { label: 'B·1', shape: 'outline', hue: 'a', w: 12, spawnFrom: 'dB' },
  dB2: { label: 'B·2', shape: 'outline', hue: 'a', w: 12, spawnFrom: 'dB' },
  dB3: { label: 'B·3', shape: 'outline', hue: 'a', w: 12, spawnFrom: 'dB' },
}

const lx = (i: number) => lanes[i].x + LANE_W / 2
const ly = (row: number) => rowY(lanes[0], row)
const dx = DIM.x + DIM.w / 2
const dy = (row: number) => rowY(DIM, row)

const LEGEND: SceneFrame['legend'] = [
  { hue: 'b', shape: 'filled', label: 'hot key A' },
  { hue: 'a', shape: 'filled', label: 'key B' },
  { hue: 'neutral', shape: 'filled', label: 'fact rows' },
  { hue: 'neutral', shape: 'outline', label: 'dimension rows' },
]

const salted: FrameSpec['tokens'] = {
  a1: { x: lx(0), y: ly(1), label: 'A·0', tag: 's0', order: 0 },
  a2: { x: lx(1), y: ly(1), label: 'A·1', tag: 's1', order: 1 },
  a3: { x: lx(2), y: ly(1), label: 'A·2', tag: 's2', order: 2 },
  a4: { x: lx(3), y: ly(1), label: 'A·3', tag: 's3', order: 3 },
  b1: { x: lx(2), y: ly(3), label: 'B·2', tag: 's2', order: 4 },
  dA0: { x: dx, y: dy(0) },
  dA1: { x: dx, y: dy(1) },
  dA2: { x: dx, y: dy(2) },
  dA3: { x: dx, y: dy(3) },
  dB0: { x: dx, y: dy(4) },
  dB1: { x: dx, y: dy(5) },
  dB2: { x: dx, y: dy(6) },
  dB3: { x: dx, y: dy(7) },
}

const SPECS: Record<string, FrameSpec> = {
  hot: {
    boxes: {
      t0: { label: 'P0', sub: 'input', meter: 0.25 },
      t1: { label: 'P1', sub: 'input', meter: 0.5 },
      t2: { label: 'P2', sub: 'input', meter: 0.25 },
      t3: { label: 'P3', sub: 'input', meter: 0.25 },
      dim: { tone: 'muted' },
    },
    tokens: {
      a1: { x: lx(0), y: ly(0) },
      a2: { x: lx(1), y: ly(0) },
      b1: { x: lx(1), y: ly(1) },
      a3: { x: lx(2), y: ly(0) },
      a4: { x: lx(3), y: ly(0) },
      dA: { x: dx, y: dy(0) },
      dB: { x: dx, y: dy(1) },
    },
    notes: [{ id: 'n', x: 40, y: 38, text: '4 of 5 fact rows are key A', tone: 'danger' }],
  },
  pile: {
    boxes: {
      t0: { tone: 'danger', meter: 1 },
      t1: { tone: 'muted', meter: 0 },
      t2: { meter: 0.25 },
      t3: { tone: 'muted', meter: 0 },
      dim: { tone: 'muted' },
    },
    tokens: {
      dA: { x: lx(0), y: ly(0), order: 0 },
      a1: { x: lx(0), y: ly(1), tag: 'T0', order: 1 },
      a2: { x: lx(0), y: ly(2), tag: 'T0', order: 2 },
      a3: { x: lx(0), y: ly(3), tag: 'T0', order: 3 },
      a4: { x: lx(0), y: ly(4), tag: 'T0', order: 4 },
      dB: { x: lx(2), y: ly(0), order: 0 },
      b1: { x: lx(2), y: ly(1), tag: 'T2', order: 1 },
    },
    notes: [
      { id: 'n', x: 11.5, y: 43, text: 'spills to disk', tone: 'danger' },
      { id: 'i', x: 50, y: 43, text: 'Tasks 1 and 3 sit idle' },
    ],
  },
  ui: {
    boxes: {
      t0: { tone: 'danger', meter: 1 },
      t1: { tone: 'muted', meter: 0 },
      t2: { meter: 0.25 },
      t3: { tone: 'muted', meter: 0 },
      dim: { tone: 'muted' },
    },
    tokens: {
      dA: { x: lx(0), y: ly(0) },
      a1: { x: lx(0), y: ly(1), tag: 'T0' },
      a2: { x: lx(0), y: ly(2), tag: 'T0' },
      a3: { x: lx(0), y: ly(3), tag: 'T0' },
      a4: { x: lx(0), y: ly(4), tag: 'T0' },
      dB: { x: lx(2), y: ly(0) },
      b1: { x: lx(2), y: ly(1), tag: 'T2' },
    },
    bars: {
      title: 'Spark UI: task duration in this stage',
      items: [
        { label: 'max (task 0)', value: 60, display: '60 min', tone: 'danger' },
        { label: 'median', value: 1, display: '1 min', tone: 'muted' },
      ],
    },
  },
  aqe: {
    boxes: {
      t0: { tone: 'accent', label: 'A part 1', meter: 0.25 },
      t1: { tone: 'accent', label: 'A part 2', meter: 0.25 },
      t2: { tone: 'accent', label: 'A part 3', meter: 0.5 },
      t3: { tone: 'accent', label: 'A part 4', meter: 0.25 },
      dim: { tone: 'muted' },
    },
    tokens: {
      a1: { x: lx(0), y: ly(1), tag: 'split', order: 0 },
      a2: { x: lx(1), y: ly(1), tag: 'split', order: 1 },
      a3: { x: lx(2), y: ly(1), tag: 'split', order: 2 },
      a4: { x: lx(3), y: ly(1), tag: 'split', order: 3 },
      b1: { x: lx(2), y: ly(3), order: 4 },
      dA0: { x: lx(0), y: ly(0), label: 'A', order: 0 },
      dA1: { x: lx(1), y: ly(0), label: 'A', order: 1 },
      dA2: { x: lx(2), y: ly(0), label: 'A', order: 2 },
      dA3: { x: lx(3), y: ly(0), label: 'A', order: 3 },
      dB: { x: lx(2), y: ly(2), order: 4 },
    },
    joins: [
      [lx(0), ly(0.5)],
      [lx(1), ly(0.5)],
      [lx(2), ly(0.5)],
      [lx(3), ly(0.5)],
      [lx(2), ly(2.5)],
    ],
    notes: [{ id: 'n', x: 40, y: 43, text: 'AQE splits A at runtime; only A’s dim row is copied', tone: 'accent' }],
  },
  'aqe-rule': {
    boxes: {
      t0: { tone: 'accent', label: 'A part 1', meter: 0.25 },
      t1: { tone: 'accent', label: 'A part 2', meter: 0.25 },
      t2: { tone: 'accent', label: 'A part 3', meter: 0.5 },
      t3: { tone: 'accent', label: 'A part 4', meter: 0.25 },
      dim: { tone: 'muted' },
    },
    tokens: {
      a1: { x: lx(0), y: ly(1), tag: 'split' },
      a2: { x: lx(1), y: ly(1), tag: 'split' },
      a3: { x: lx(2), y: ly(1), tag: 'split' },
      a4: { x: lx(3), y: ly(1), tag: 'split' },
      b1: { x: lx(2), y: ly(3) },
      dA0: { x: lx(0), y: ly(0), label: 'A' },
      dA1: { x: lx(1), y: ly(0), label: 'A' },
      dA2: { x: lx(2), y: ly(0), label: 'A' },
      dA3: { x: lx(3), y: ly(0), label: 'A' },
      dB: { x: lx(2), y: ly(2) },
    },
    bars: {
      title: 'Partition A is skewed only if it beats both bars',
      items: [
        { label: 'partition A', value: 800, display: '800 MB', tone: 'danger' },
        { label: '5 × median', value: 200, display: '200 MB', tone: 'muted' },
        { label: 'threshold', value: 256, display: '256 MB', tone: 'muted' },
      ],
    },
  },
  salt: {
    boxes: {
      t0: { meter: 0.25 },
      t1: { meter: 0.25 },
      t2: { meter: 0.5 },
      t3: { meter: 0.25 },
      dim: { tone: 'accent', label: 'dim ×4' },
    },
    tokens: salted,
    notes: [{ id: 'n', x: 40, y: 43, text: 'key + random salt 0–3 picks the task', tone: 'accent' }],
  },
  join: {
    boxes: {
      t0: { tone: 'accent', meter: 0.25 },
      t1: { tone: 'accent', meter: 0.25 },
      t2: { tone: 'accent', meter: 0.5 },
      t3: { tone: 'accent', meter: 0.25 },
      dim: { label: 'dim ×4' },
    },
    tokens: {
      ...salted,
      dA0: { x: lx(0), y: ly(0), order: 0 },
      dA1: { x: lx(1), y: ly(0), order: 1 },
      dA2: { x: lx(2), y: ly(0), order: 2 },
      dA3: { x: lx(3), y: ly(0), order: 3 },
      dB2: { x: lx(2), y: ly(2), order: 4 },
      dB0: { x: dx, y: dy(4), dim: true },
      dB1: { x: dx, y: dy(5), dim: true },
      dB3: { x: dx, y: dy(7), dim: true },
    },
    joins: [
      [lx(0), ly(0.5)],
      [lx(1), ly(0.5)],
      [lx(2), ly(0.5)],
      [lx(3), ly(0.5)],
      [lx(2), ly(2.5)],
    ],
    notes: [{ id: 'n', x: 40, y: 43, text: 'every task finishes at about the same time', tone: 'accent' }],
  },
}

export function skewFrame(stepId: string | undefined): SceneFrame {
  const spec = SPECS[stepId ?? 'hot'] ?? SPECS.hot
  return buildFrame(BOXES, tokens, spec, LEGEND)
}
export const SCENE_IDS = Object.keys(SPECS)
