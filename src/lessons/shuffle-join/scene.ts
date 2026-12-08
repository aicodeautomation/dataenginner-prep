import type { SceneBox, SceneFrame, SceneLink, SceneNote, SceneToken } from '../../components/scene/types'

/**
 * One persistent scene for both flows. Two executors stay put on the left for
 * the whole lesson. The shuffle flow adds two reducers on the right; the
 * broadcast flow swaps them for the driver holding the small table.
 * Colour is the join key (key 42 teal, key 7 copper). Filled = orders, outline = customers.
 */

type BoxId = 'e0' | 'e1' | 'r0' | 'r1' | 'drv'

const BOXES: Record<BoxId, Omit<SceneBox, 'visible' | 'tone'>> = {
  e0: { id: 'e0', label: 'Executor 1', sub: 'P0', x: 3, y: 4, w: 36, h: 22 },
  e1: { id: 'e1', label: 'Executor 2', sub: 'P1', x: 3, y: 31, w: 36, h: 22 },
  r0: { id: 'r0', label: 'Reducer R0', sub: 'key 7', x: 61, y: 4, w: 36, h: 22 },
  r1: { id: 'r1', label: 'Reducer R1', sub: 'key 42', x: 61, y: 31, w: 36, h: 22 },
  drv: { id: 'drv', label: 'Driver', sub: 'customers · 2 rows', x: 61, y: 17.5, w: 36, h: 22 },
}

type TokenId = 'o42' | 'o42b' | 'o7' | 'c7' | 'c42' | 'c42x' | 'b7a' | 'b42a' | 'b42a2' | 'b7b' | 'b42b'

type TokenDef = Pick<SceneToken, 'label' | 'shape' | 'hue'> & { spawnFrom?: TokenId }

const TOKENS: Record<TokenId, TokenDef> = {
  o42: { label: 'order 42', shape: 'filled', hue: 'a' },
  o42b: { label: 'order 42b', shape: 'filled', hue: 'a' },
  o7: { label: 'order 7', shape: 'filled', hue: 'b' },
  c7: { label: 'cust 7', shape: 'outline', hue: 'b' },
  c42: { label: 'cust 42', shape: 'outline', hue: 'a' },
  // A second copy of cust 42 so it can sit beside both key-42 orders.
  c42x: { label: 'cust 42', shape: 'outline', hue: 'a', spawnFrom: 'c42' },
  // Broadcast copies, one set per executor.
  b7a: { label: 'cust 7', shape: 'outline', hue: 'b', spawnFrom: 'c7' },
  b42a: { label: 'cust 42', shape: 'outline', hue: 'a', spawnFrom: 'c42' },
  b42a2: { label: 'cust 42', shape: 'outline', hue: 'a', spawnFrom: 'b42a' },
  b7b: { label: 'cust 7', shape: 'outline', hue: 'b', spawnFrom: 'c7' },
  b42b: { label: 'cust 42', shape: 'outline', hue: 'a', spawnFrom: 'c42' },
}

const TOKEN_ORDER: TokenId[] = ['o42', 'o42b', 'o7', 'c7', 'c42', 'c42x', 'b7a', 'b42a', 'b42a2', 'b7b', 'b42b']

/** Where a token sits: box, column (0 = orders, 1 = customers, 0.5 = centre), row. */
type Slot = { box: BoxId; col: 0 | 0.5 | 1; row: number; dim?: boolean; tag?: string; order?: number }

function slotXY(slot: Slot): [number, number] {
  const box = BOXES[slot.box]
  const x = box.x + 9.5 + slot.col * 17
  const y = box.y + 8 + slot.row * 5.2
  return [x, y]
}

type StepSpec = {
  boxes: Partial<Record<BoxId, SceneBox['tone']>>
  tokens: Partial<Record<TokenId, Slot>>
  joins?: { box: BoxId; row: number }[]
  links?: SceneLink[]
  notes?: SceneNote[]
  bars?: SceneFrame['bars']
}

const HASH = (key: '7' | '42') => (key === '7' ? '→R0' : '→R1')

// Points used by links, in floor units.
const E0_OUT: [number, number] = [39, 15]
const E1_OUT: [number, number] = [39, 42]
const R0_IN: [number, number] = [61, 15]
const R1_IN: [number, number] = [61, 42]
const DRV_OUT_0: [number, number] = [61, 24]
const DRV_OUT_1: [number, number] = [61, 33]

const START: Partial<Record<TokenId, Slot>> = {
  o42: { box: 'e0', col: 0, row: 0 },
  o42b: { box: 'e0', col: 0, row: 1 },
  c7: { box: 'e0', col: 1, row: 0 },
  o7: { box: 'e1', col: 0, row: 0 },
  c42: { box: 'e1', col: 1, row: 0 },
}

const tagged = (spec: Partial<Record<TokenId, Slot>>) => {
  const keyOf: Partial<Record<TokenId, '7' | '42'>> = { o42: '42', o42b: '42', o7: '7', c7: '7', c42: '42' }
  const out: Partial<Record<TokenId, Slot>> = {}
  for (const [id, slot] of Object.entries(spec) as [TokenId, Slot][]) {
    const key = keyOf[id]
    out[id] = key ? { ...slot, tag: HASH(key) } : slot
  }
  return out
}

const AT_REDUCERS: Partial<Record<TokenId, Slot>> = {
  o7: { box: 'r0', col: 0, row: 0, order: 2 },
  c7: { box: 'r0', col: 1, row: 0, order: 3 },
  o42: { box: 'r1', col: 0, row: 0, order: 0 },
  o42b: { box: 'r1', col: 0, row: 1, order: 1 },
  c42: { box: 'r1', col: 1, row: 0, order: 4 },
}

const BROADCAST_HOME: Partial<Record<TokenId, Slot>> = {
  o42: { box: 'e0', col: 0, row: 0 },
  o42b: { box: 'e0', col: 0, row: 1 },
  o7: { box: 'e1', col: 0, row: 0 },
  c7: { box: 'drv', col: 0.5, row: 0 },
  c42: { box: 'drv', col: 0.5, row: 1 },
}

const COPIED: Partial<Record<TokenId, Slot>> = {
  ...BROADCAST_HOME,
  b42a: { box: 'e0', col: 1, row: 0, order: 0 },
  b7a: { box: 'e0', col: 1, row: 2, order: 1 },
  b7b: { box: 'e1', col: 1, row: 0, order: 2 },
  b42b: { box: 'e1', col: 1, row: 2, order: 3 },
}

const BROADCAST_JOINED: Partial<Record<TokenId, Slot>> = {
  ...COPIED,
  b42a2: { box: 'e0', col: 1, row: 1 },
  b7a: { box: 'e0', col: 1, row: 2, dim: true },
  b42b: { box: 'e1', col: 1, row: 2, dim: true },
}

const SHUFFLE_LINKS: SceneLink[] = [
  { id: 'l00', from: E0_OUT, to: R0_IN, style: 'flow' },
  { id: 'l01', from: E0_OUT, to: R1_IN, style: 'flow' },
  { id: 'l10', from: E1_OUT, to: R0_IN, style: 'flow' },
  { id: 'l11', from: E1_OUT, to: R1_IN, style: 'flow', label: 'network' },
]

const BROADCAST_LINKS: SceneLink[] = [
  { id: 'b0', from: DRV_OUT_0, to: E0_OUT, style: 'flow', label: 'copy' },
  { id: 'b1', from: DRV_OUT_1, to: E1_OUT, style: 'flow' },
]

const COMPARE: SceneFrame['bars'] = {
  title: 'Rows over the network at 1B orders',
  items: [
    { label: 'Shuffle', value: 1_000_010_000, display: '≈1B', tone: 'danger' },
    { label: 'Broadcast', value: 2_000_000, display: '2M', tone: 'accent' },
  ],
}

const SPECS: Record<string, StepSpec> = {
  local: {
    boxes: { e0: 'default', e1: 'default' },
    tokens: START,
    links: [{ id: 'miss', from: [20, 12], to: [21.5, 39], style: 'broken' }],
    notes: [{ id: 'n', x: 50, y: 25.5, text: 'key 42 is on two executors', tone: 'danger', pointTo: [36, 25.5] }],
  },
  hash: {
    boxes: { e0: 'default', e1: 'default', r0: 'muted', r1: 'muted' },
    tokens: tagged(START),
    notes: [{ id: 'n', x: 50, y: 21, text: 'hash(customer_id) % 2', tone: 'accent' }],
  },
  exchange: {
    boxes: { e0: 'muted', e1: 'muted', r0: 'default', r1: 'default' },
    tokens: tagged(AT_REDUCERS),
    links: SHUFFLE_LINKS,
  },
  reduce: {
    boxes: { e0: 'muted', e1: 'muted', r0: 'accent', r1: 'accent' },
    tokens: { ...AT_REDUCERS, c42x: { box: 'r1', col: 1, row: 1 } },
    joins: [
      { box: 'r0', row: 0 },
      { box: 'r1', row: 0 },
      { box: 'r1', row: 1 },
    ],
    notes: [{ id: 'n', x: 79, y: 1.6, text: '3 pairs, joined locally' }],
  },
  plan: {
    boxes: { e0: 'muted', e1: 'muted', r0: 'accent', r1: 'accent' },
    tokens: { ...AT_REDUCERS, c42x: { box: 'r1', col: 1, row: 1 } },
    links: SHUFFLE_LINKS.map((link) => ({ ...link, label: link.id === 'l11' ? 'Exchange' : undefined })),
    bars: {
      title: 'What explain() shows',
      items: [
        { label: 'Exchange: orders side', value: 3, display: '3 rows moved', tone: 'danger' },
        { label: 'Exchange: customers side', value: 2, display: '2 rows moved', tone: 'danger' },
        { label: 'SortMergeJoin', value: 3, display: '3 pairs', tone: 'accent' },
      ],
    },
  },
  small: {
    boxes: { e0: 'default', e1: 'default', drv: 'accent' },
    tokens: BROADCAST_HOME,
    notes: [{ id: 'n', x: 79, y: 13.5, text: 'small enough for memory', tone: 'accent' }],
  },
  copy: {
    boxes: { e0: 'default', e1: 'default', drv: 'accent' },
    tokens: COPIED,
    links: BROADCAST_LINKS,
    notes: [{ id: 'n', x: 50, y: 51, text: 'orders stay put', pointTo: [21, 41] }],
  },
  'local-join': {
    boxes: { e0: 'accent', e1: 'accent', drv: 'default' },
    tokens: BROADCAST_JOINED,
    joins: [
      { box: 'e0', row: 0 },
      { box: 'e0', row: 1 },
      { box: 'e1', row: 0 },
    ],
    notes: [{ id: 'n', x: 50, y: 28.5, text: 'faded = copied, no match', tone: 'default' }],
  },
  'same-output': {
    boxes: { e0: 'accent', e1: 'accent', drv: 'default' },
    tokens: BROADCAST_JOINED,
    joins: [
      { box: 'e0', row: 0 },
      { box: 'e0', row: 1 },
      { box: 'e1', row: 0 },
    ],
    bars: COMPARE,
  },
}

const LEGEND: SceneFrame['legend'] = [
  { hue: 'a', shape: 'filled', label: 'key 42' },
  { hue: 'b', shape: 'filled', label: 'key 7' },
  { hue: 'neutral', shape: 'filled', label: 'orders (big)' },
  { hue: 'neutral', shape: 'outline', label: 'customers (small)' },
]

export function shuffleFrame(stepId: string | undefined): SceneFrame {
  const spec = SPECS[stepId ?? 'local'] ?? SPECS.local

  const boxes: SceneBox[] = (Object.keys(BOXES) as BoxId[]).map((id) => ({
    ...BOXES[id],
    visible: id in spec.boxes,
    tone: spec.boxes[id] ?? 'default',
  }))

  // Place visible tokens first, so hidden ones can hide under their source.
  const placed = new Map<TokenId, [number, number]>()
  for (const id of TOKEN_ORDER) {
    const slot = spec.tokens[id]
    if (slot) placed.set(id, slotXY(slot))
  }
  const fallback = (id: TokenId): [number, number] => {
    const own = placed.get(id)
    if (own) return own
    const from = TOKENS[id].spawnFrom
    if (from) return fallback(from)
    return [50, 28]
  }

  const tokens: SceneToken[] = TOKEN_ORDER.map((id) => {
    const def = TOKENS[id]
    const slot = spec.tokens[id]
    const [x, y] = fallback(id)
    return {
      id,
      label: def.label,
      shape: def.shape,
      hue: def.hue,
      x,
      y,
      visible: Boolean(slot),
      dim: slot?.dim,
      tag: slot?.tag,
      order: slot?.order,
    }
  })

  const joins = (spec.joins ?? []).map(({ box, row }) => {
    const [x, y] = slotXY({ box, col: 0.5, row })
    return { id: `${box}-${row}`, x, y }
  })

  return {
    boxes,
    tokens,
    links: spec.links ?? [],
    notes: spec.notes ?? [],
    joins,
    bars: spec.bars,
    legend: LEGEND,
  }
}
export const SCENE_IDS = Object.keys(SPECS)
