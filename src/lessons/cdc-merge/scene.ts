import { buildFrame, rowY, type BoxDef, type FrameSpec, type TokenDef } from '../../components/scene/build'
import type { SceneFrame } from '../../components/scene/types'

/**
 * The changelog on the left, the SCD2 dimension on the right. Each event
 * spawns a version row that flies across. Teal = the current version,
 * grey = a closed version. Filled = changelog events, outline = dimension rows.
 */

const LOG: BoxDef = { id: 'log', label: 'Changelog', sub: 'commit order', x: 3, y: 4, w: 30, h: 49 }
const DIM: BoxDef = { id: 'dim', label: 'dim_customer', sub: 'SCD Type 2', x: 41, y: 4, w: 56, h: 49 }
const BOXES = [LOG, DIM]

const EW = 26
const VW = 51
const tokens: Record<string, TokenDef> = {
  e1: { label: 'INSERT  9  basic  US', shape: 'filled', hue: 'a', w: EW },
  e2: { label: 'UPDATE  9  plan=pro', shape: 'filled', hue: 'b', w: EW },
  e3: { label: 'UPDATE  9  region=EU', shape: 'filled', hue: 'b', w: EW },
  v101: { label: 'sk 101 · basic · US · 01-01 → ∞', shape: 'outline', hue: 'a', w: VW, spawnFrom: 'e1' },
  v102: { label: 'sk 102 · pro · US · 03-12 → ∞', shape: 'outline', hue: 'a', w: VW, spawnFrom: 'e2' },
  v103: { label: 'sk 103 · pro · EU · 06-01 → ∞', shape: 'outline', hue: 'a', w: VW, spawnFrom: 'e3' },
}

const ex = LOG.x + LOG.w / 2
const ey = (row: number) => rowY(LOG, row * 1.4)
const vx = DIM.x + DIM.w / 2
const vy = (row: number) => rowY(DIM, row * 1.4)

const events = (applied: number): FrameSpec['tokens'] => {
  const out: FrameSpec['tokens'] = {}
  ;['e1', 'e2', 'e3'].forEach((id, i) => {
    out[id] = { x: ex, y: ey(i), dim: i < applied, tag: i < applied ? '✓' : i === applied ? 'next' : undefined }
  })
  return out
}

const CURRENT = 'current'
const CLOSED = 'closed'

const LEGEND: SceneFrame['legend'] = [
  { hue: 'a', shape: 'filled', label: 'insert event' },
  { hue: 'b', shape: 'filled', label: 'update event' },
  { hue: 'a', shape: 'outline', label: 'current version' },
  { hue: 'neutral', shape: 'outline', label: 'closed version' },
]

const SPECS: Record<string, FrameSpec> = {
  listen: {
    boxes: { log: { tone: 'accent' }, dim: { tone: 'muted' } },
    tokens: events(0),
    notes: [{ id: 'n', x: 69, y: 28, text: 'no versions yet' }],
  },
  insert: {
    boxes: { log: {}, dim: { tone: 'accent' } },
    tokens: { ...events(1), v101: { x: vx, y: vy(0), tag: CURRENT } },
    links: [{ id: 'l', from: [33, ey(0)], to: [41, vy(0)], style: 'flow' }],
  },
  lake: {
    boxes: { log: { tone: 'accent', label: 'silver.customers', sub: 'change feed' }, dim: { label: 'gold job', sub: 'reads changed rows only' } },
    tokens: {
      e1: { x: ex, y: ey(0), label: 'insert · 9 · basic' },
      e2: { x: ex, y: ey(1), label: 'update · 9 · pro' },
      e3: { x: ex, y: ey(2), label: 'update · 9 · EU' },
      v103: { x: vx, y: vy(0), tag: CURRENT, label: 'customer 9 · pro · EU' },
    },
    links: [{ id: 'l', from: [33, ey(1)], to: [41, vy(0)], style: 'flow', label: '3 changes' }],
    notes: [{ id: 'n', x: 69, y: 40, text: 'no full-table diff needed', tone: 'accent' }],
  },
  dedupe: {
    boxes: { log: { tone: 'accent', label: 'Batch', sub: 'two events for customer 9' }, dim: {} },
    tokens: {
      e1: { x: ex, y: ey(0), dim: true, tag: '✓' },
      e2: { x: ex, y: ey(1), dim: true, tag: 'older lsn' },
      e3: { x: ex, y: ey(2), tag: 'keep' },
      v101: { x: vx, y: vy(0), hue: 'neutral', tag: CLOSED, label: 'sk 101 · basic · US · 01-01 → 03-12' },
      v102: { x: vx, y: vy(1), tag: CURRENT },
    },
    notes: [{ id: 'n', x: 18, y: 49, text: 'latest per key by lsn', tone: 'accent' }],
  },
  type1: {
    boxes: { log: {}, dim: { tone: 'danger', sub: 'SCD Type 1' } },
    tokens: {
      ...events(2),
      v101: { x: vx, y: vy(0), tag: 'overwritten', label: 'sk 101 · pro · US · 01-01 → ∞' },
    },
    links: [{ id: 'l', from: [33, ey(1)], to: [41, vy(0)], style: 'flow' }],
    notes: [{ id: 'n', x: 69, y: 40, text: 'basic is gone: March facts now read pro', tone: 'danger' }],
  },
  'update-plan': {
    boxes: { log: {}, dim: { tone: 'accent' } },
    tokens: {
      ...events(2),
      v101: { x: vx, y: vy(0), hue: 'neutral', tag: CLOSED, label: 'sk 101 · basic · US · 01-01 → 03-12' },
      v102: { x: vx, y: vy(1), tag: CURRENT, order: 2 },
    },
    links: [{ id: 'l', from: [33, ey(1)], to: [41, vy(1)], style: 'flow' }],
    notes: [{ id: 'n', x: 69, y: 40, text: '1 update = close the old + insert the new', tone: 'accent' }],
  },
  'update-region': {
    boxes: { log: {}, dim: { tone: 'accent' } },
    tokens: {
      ...events(3),
      v101: { x: vx, y: vy(0), hue: 'neutral', tag: CLOSED, label: 'sk 101 · basic · US · 01-01 → 03-12' },
      v102: { x: vx, y: vy(1), hue: 'neutral', tag: CLOSED, label: 'sk 102 · pro · US · 03-12 → 06-01' },
      v103: { x: vx, y: vy(2), tag: CURRENT, order: 2 },
    },
    links: [{ id: 'l', from: [33, ey(2)], to: [41, vy(2)], style: 'flow' }],
    notes: [{ id: 'n', x: 69, y: 40, text: 'facts from March join sk 102: history kept', tone: 'accent' }],
  },
}

export function cdcFrame(stepId: string | undefined): SceneFrame {
  const spec = SPECS[stepId ?? 'listen'] ?? SPECS.listen
  return buildFrame(BOXES, tokens, spec, LEGEND)
}
export const SCENE_IDS = Object.keys(SPECS)
