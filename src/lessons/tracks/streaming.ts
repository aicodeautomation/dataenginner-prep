import type { BoxDef, FrameSpec, TokenDef } from '../../components/scene/build'
import { flatVisual } from '../../components/scene/flatVisual'
import type { Hue, SceneFrame } from '../../components/scene/types'
import { row } from '../../components/table/build'
import { tableVisual } from '../../components/table/tableVisual'
import type { SceneTable, TableFrame, TableRow } from '../../components/table/types'
import type { LessonModule } from '../types'

const ACCENT = 'var(--track-storage)'

/* ------------------------------------------------------------------ */
/* Batch, micro-batch, streaming                                        */
/* ------------------------------------------------------------------ */

const EVENTS = ['09:00:01', '09:00:20', '09:00:41', '09:01:05', '09:01:30']

const evTable = (mode: 'batch' | 'micro' | 'stream'): SceneTable => ({
  id: 'ev',
  title: 'card payments',
  columns: ['event at', mode === 'batch' ? 'processed in' : mode === 'micro' ? 'micro-batch' : 'processed at', 'result ready'],
  rows: EVENTS.map((t, i) => {
    if (mode === 'batch') return row(`e${i}`, [t, 'nightly run', 'next day 02:00'], { group: 'n', state: 'dim' })
    if (mode === 'micro') {
      const b = t < '09:01' ? '09:00–09:01' : '09:01–09:02'
      return row(`e${i}`, [t, b, t < '09:01' ? '09:01:04' : '09:02:04'], { group: b, state: 'new' })
    }
    return row(`e${i}`, [t, `${t}.05`, `${t}.08`], { state: 'hl' })
  }),
  groups: mode === 'micro' ? { '09:00–09:01': 'batch 1', '09:01–09:02': 'batch 2' } : mode === 'batch' ? { n: 'one job for the whole day' } : undefined,
})

const modeFrames: Record<string, TableFrame> = {
  batch: { tables: [evTable('batch')], note: { text: 'batch: collect a day, process it at once. Latency: hours' } },
  micro: { tables: [evTable('micro')], note: { text: 'micro-batch: a small batch every minute. Latency: seconds to minutes', tone: 'accent' } },
  stream: { tables: [evTable('stream')], note: { text: 'streaming: each event as it arrives. Latency: milliseconds', tone: 'accent' } },
  compare: {
    tables: [
      { id: 'cmp', title: 'three ways to run', columns: ['', 'batch', 'micro-batch', 'streaming'], rows: [
        row('l', ['latency', 'hours', 'seconds–minutes', 'milliseconds'], { mark: { 3: 'hl' } }),
        row('c', ['cost and ops', 'lowest', 'medium', 'highest'], { mark: { 3: 'danger' } }),
        row('t', ['tools', 'Spark, dbt, SQL', 'Spark Structured Streaming', 'Flink, Kafka Streams']),
        row('u', ['fits', 'finance reports', 'near-real-time dashboards', 'fraud, alerts, pricing']),
      ] },
    ],
    note: { text: 'pick the slowest option that still meets the latency the business needs' },
  },
}

const batchStream: LessonModule = {
  id: 'stream-batch-micro',
  title: 'Batch, micro-batch and streaming',
  summary: 'The same events can be processed once a day, every few seconds, or one at a time. Lower latency costs more to run and operate.',
  topicGroupId: 'streaming',
  level: 'basics',
  eyebrow: 'Streaming',
  durationMin: 3,
  accent: ACCENT,
  Visual: tableVisual(modeFrames, 'Card payments processed nightly, in one-minute batches and one at a time'),
  metrics: [
    { id: 'latency', label: 'Time to result' },
    { id: 'runs', label: 'Runs per day' },
  ],
  learn: [
    { text: 'Batch', stepId: 'batch' },
    { text: 'Micro-batch', stepId: 'micro' },
    { text: 'Continuous streaming', stepId: 'stream' },
    { text: 'Choosing by latency', stepId: 'compare' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'batch',
      title: 'Before we start',
      body: 'Answer from what you already know.',
      quiz: [
        {
          prompt: 'A stolen card is used at 09:00. When must the fraud check answer?',
          choices: ['Tomorrow morning', 'Within about a second, before the payment is approved'],
          answer: 1,
          explain: 'Some questions are worthless if answered late. That is the reason streaming exists.',
        },
      ],
      progress: 0.08,
    },
    {
      id: 'batch',
      short: 'Batch',
      kind: 'concept',
      metrics: { latency: '~17 h', runs: 1 },
      callout: { kind: 'key', text: 'Batch: bounded input (yesterday), run on a schedule, results all at once.' },
      title: 'Batch processes a bounded chunk',
      body: 'All of Monday\'s payments are processed by a nightly job. It is simple, cheap and easy to rerun, and the 09:00 payment is reported about 17 hours later.',
      progress: 0.22,
    },
    {
      id: 'micro',
      short: 'Micro-batch',
      kind: 'concept',
      metrics: { latency: '~1 min', runs: 1440 },
      metricFocus: ['latency', 'runs'],
      callout: { kind: 'key', text: 'Micro-batch: an endless series of small batch jobs, triggered every few seconds or minutes.' },
      title: 'Micro-batch runs small batches in a loop',
      body: 'Spark Structured Streaming collects what arrived in the last minute and processes it as a tiny batch, 1,440 times a day. Same code style as batch, latency in seconds.',
      progress: 0.4,
    },
    {
      id: 'stream',
      short: 'Streaming',
      kind: 'concept',
      metrics: { latency: '<100 ms', runs: 'always on' },
      metricFocus: ['latency'],
      callout: { kind: 'key', text: 'Streaming: unbounded input, each event processed as it arrives by long-running operators that keep state.' },
      title: 'Streaming handles each event as it arrives',
      body: 'Flink or Kafka Streams keep a job running forever. Each payment is scored within milliseconds. The job must keep state, such as each card\'s recent spend, and survive restarts without losing it.',
      progress: 0.58,
    },
    {
      id: 'compare',
      short: 'Choose',
      kind: 'interview',
      metrics: { latency: '<100 ms', runs: 'always on' },
      callout: {
        kind: 'interview',
        text: '"What latency does the consumer actually need?" Ask it first. Many "real-time" asks are happy with 5 minutes.',
      },
      title: 'Choose the slowest option that is fast enough',
      body: 'Each step down in latency adds always-on cost, state management and on-call load. Batch for reports, micro-batch for minute-fresh dashboards, true streaming for decisions that must happen before something else does.',
      progress: 0.8,
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'compare',
      metrics: { latency: '<100 ms', runs: 'always on' },
      callout: { kind: 'interview', text: '"Batch is a stream bounded in time; streaming is batch with no end. Pick by required latency."' },
      title: 'Check yourself',
      body: 'Two questions. Pick before you look.',
      quiz: [
        {
          prompt: 'A dashboard refreshed every 5 minutes. Best fit?',
          choices: ['Nightly batch', 'Micro-batch', 'Per-event streaming in Flink'],
          answer: 1,
          explain: 'Minute-level freshness without the cost of a per-event system.',
        },
        {
          prompt: 'What does Spark Structured Streaming do by default?',
          choices: ['Processes each event alone', 'Runs a series of small batches'],
          answer: 1,
          explain: 'Its default trigger is micro-batch. Flink is the classic per-event engine.',
        },
      ],
      progress: 1,
    },
  ],
}

/* ------------------------------------------------------------------ */
/* The log: topics, partitions, offsets                                 */
/* ------------------------------------------------------------------ */

const PROD: BoxDef = { id: 'prod', label: 'Producers', x: 2, y: 4, w: 17, h: 40 }
const LANES = [0, 1, 2].map((i): BoxDef => ({ id: `p${i}`, label: `partition ${i}`, sub: 'orders topic', x: 22, y: 4 + i * 15, w: 52, h: 13 }))
const G1: BoxDef = { id: 'g1', label: 'group: billing', x: 77, y: 4, w: 21, h: 21 }
const G2: BoxDef = { id: 'g2', label: 'group: search', x: 77, y: 28, w: 21, h: 21 }
const LEN = [4, 3, 2]
const evX = (o: number) => 27 + o * 9
const laneY = (p: number) => LANES[p].y + 8.5

const logTokens: Record<string, TokenDef> = {
  ...Object.fromEntries(LEN.flatMap((n, p) => Array.from({ length: n }, (_, o) => [`e${p}${o}`, { label: `${o}`, shape: 'filled', hue: 'a', w: 7.5 } satisfies TokenDef]))),
  ...Object.fromEntries([1, 2].flatMap((g) => [0, 1, 2].map((p) => [`g${g}p${p}`, { label: `P${p} → 0`, shape: 'outline', hue: g === 1 ? 'b' : 'c', w: 15 } satisfies TokenDef]))),
}

const events = (opts: { lanes?: number; hue?: (p: number, o: number) => Hue; dimOld?: boolean } = {}): FrameSpec['tokens'] => {
  const t: FrameSpec['tokens'] = {}
  LEN.forEach((n, p) => {
    if (p >= (opts.lanes ?? 3)) return
    for (let o = 0; o < n; o++) {
      t[`e${p}${o}`] = { x: evX(o), y: laneY(p), order: o, hue: opts.hue?.(p, o), dim: opts.dimOld && o === 0, tag: opts.dimOld && o === 0 ? 'expired' : undefined }
    }
  })
  return t
}
const group = (g: 1 | 2, pos: number[], tag?: string): FrameSpec['tokens'] => {
  const box = g === 1 ? G1 : G2
  return Object.fromEntries(pos.map((o, p) => [`g${g}p${p}`, { x: box.x + box.w / 2, y: box.y + 8 + p * 4.6, label: `P${p} → ${o}`, tag: tag && p === 0 ? tag : undefined }]))
}
const lanesOn = (n = 3, tone?: 'accent' | 'muted') => Object.fromEntries(LANES.slice(0, n).map((b) => [b.id, { tone }]))
const G1POS = [2, 1, 1]

const logSpecs: Record<string, FrameSpec> = {
  append: {
    boxes: { prod: {}, ...lanesOn(1, 'accent') },
    tokens: events({ lanes: 1 }),
    links: [{ id: 'w', from: [19, 12.5], to: [22, 12.5], style: 'flow' }],
    notes: [{ id: 'n', x: 48, y: 52.5, text: 'append-only: each new record gets the next offset: 0, 1, 2, 3' }],
  },
  partitions: {
    boxes: { prod: {}, ...lanesOn(3, 'accent') },
    tokens: events(),
    notes: [{ id: 'n', x: 48, y: 52.5, text: 'a topic is split into partitions; offsets count per partition', tone: 'accent' }],
  },
  consume: {
    boxes: { prod: {}, ...lanesOn(), g1: { tone: 'accent' } },
    tokens: { ...events({ hue: (p, o) => (o < G1POS[p] ? 'b' : 'a') }), ...group(1, G1POS) },
    notes: [{ id: 'n', x: 48, y: 52.5, text: 'a consumer reads forward and tracks the next offset per partition', tone: 'accent' }],
  },
  commit: {
    boxes: { prod: {}, ...lanesOn(), g1: { tone: 'accent' } },
    tokens: { ...events({ hue: (p, o) => (o < G1POS[p] ? 'b' : 'a') }), ...group(1, G1POS, 'saved') },
    notes: [{ id: 'n', x: 48, y: 52.5, text: 'committing an offset stores progress; a restart resumes from there' }],
  },
  replay: {
    boxes: { prod: {}, ...lanesOn(), g1: {}, g2: { tone: 'accent' } },
    tokens: { ...events({ hue: (p, o) => (o < G1POS[p] ? 'b' : 'a') }), ...group(1, G1POS), ...group(2, [0, 0, 0]) },
    notes: [{ id: 'n', x: 48, y: 52.5, text: 'reading does not delete: another group reads the same log from offset 0', tone: 'accent' }],
  },
  retention: {
    boxes: { prod: {}, ...lanesOn(), g1: {}, g2: {} },
    tokens: { ...events({ dimOld: true, hue: (p, o) => (o < G1POS[p] ? 'b' : 'a') }), ...group(1, G1POS), ...group(2, [1, 1, 1]) },
    notes: [{ id: 'n', x: 48, y: 52.5, text: 'retention deletes old segments by age or size, not by whether they were read' }],
  },
}

const logLegend: SceneFrame['legend'] = [
  { hue: 'a', shape: 'filled', label: 'record (offset)' },
  { hue: 'b', shape: 'filled', label: 'already read by billing' },
  { hue: 'b', shape: 'outline', label: 'billing position' },
  { hue: 'c', shape: 'outline', label: 'search position' },
]

const theLog: LessonModule = {
  id: 'stream-log',
  title: 'The log: topics, partitions and offsets',
  summary: 'Kafka stores events as an append-only log split into partitions. Consumers track an offset per partition, so many groups can read and replay the same data.',
  topicGroupId: 'streaming',
  level: 'basics',
  prereqs: ['stream-batch-micro'],
  eyebrow: 'Streaming',
  durationMin: 4,
  accent: ACCENT,
  Visual: flatVisual([PROD, ...LANES, G1, G2], logTokens, logSpecs, 'An orders topic with three partitions, read by two consumer groups at their own offsets', logLegend),
  metrics: [
    { id: 'records', label: 'Records in topic' },
    { id: 'groups', label: 'Consumer groups' },
  ],
  learn: [
    { text: 'The append-only log and offsets', stepId: 'append' },
    { text: 'Partitions', stepId: 'partitions' },
    { text: 'Consumer offsets and commits', stepId: 'commit' },
    { text: 'Replay and retention', stepId: 'replay' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'append',
      title: 'Before we start',
      body: 'This lesson builds on Batch, micro-batch and streaming. Answer from memory.',
      quiz: [
        {
          prompt: 'A streaming job restarts after a crash. What must it know to continue?',
          choices: ['Nothing', 'Where it stopped reading', 'The time of day'],
          answer: 1,
          explain: 'In Kafka that position is an offset. This lesson shows where it lives.',
        },
      ],
      progress: 0.08,
    },
    {
      id: 'append',
      short: 'The log',
      kind: 'concept',
      metrics: { records: 4, groups: 0 },
      callout: { kind: 'key', text: 'A log is an ordered, append-only sequence of records. Each record\'s position is its offset.' },
      title: 'Events are appended to a log',
      body: 'Producers write order events to the end of the log. Records are never changed in place. Offset 0 is the first, offset 3 the newest.',
      progress: 0.2,
    },
    {
      id: 'partitions',
      short: 'Partitions',
      kind: 'concept',
      metrics: { records: 9, groups: 0 },
      metricFocus: ['records'],
      callout: { kind: 'key', text: 'Topic = named stream, split into partitions. Partitions are the unit of parallelism and of ordering.' },
      title: 'A topic is split into partitions',
      body: 'One log on one machine would not scale, so the orders topic has three partitions on different brokers. Each is its own log with its own offsets, so "offset 1" only means something together with a partition.',
      progress: 0.34,
    },
    {
      id: 'consume',
      short: 'Consume',
      kind: 'technique',
      metrics: { records: 9, groups: 1 },
      metricFocus: ['groups'],
      callout: { kind: 'notice', text: 'Consumers pull. A slow consumer just falls behind; it never slows the producers.' },
      title: 'A consumer reads forward from its offset',
      body: 'The billing consumer has read P0 up to offset 1, and P1 and P2 up to offset 0. Its positions are the next offsets to read: 2, 1 and 1.',
      progress: 0.48,
    },
    {
      id: 'commit',
      short: 'Commit',
      kind: 'technique',
      metrics: { records: 9, groups: 1 },
      callout: { kind: 'key', text: 'Committed offsets are stored by Kafka per group and partition. On restart, the group resumes from them.' },
      title: 'Committing saves the position',
      body: 'Billing commits its offsets. If it crashes, a new instance asks Kafka where billing left off and continues from P0 offset 2. When to commit, before or after processing, is the delivery semantics lesson.',
      progress: 0.62,
    },
    {
      id: 'replay',
      short: 'Replay',
      kind: 'technique',
      metrics: { records: 9, groups: 2 },
      metricFocus: ['groups'],
      callout: { kind: 'key', text: 'Unlike a queue, reading does not remove messages. Each consumer group has its own offsets.' },
      title: 'Other groups read the same data',
      body: 'A new search indexer joins as its own group and starts at offset 0. It reads everything billing read, at its own pace. Resetting a group\'s offsets replays history, which is how you backfill a new consumer.',
      progress: 0.76,
    },
    {
      id: 'retention',
      short: 'Retention',
      kind: 'pitfall',
      metrics: { records: 6, groups: 2 },
      metricFocus: ['records'],
      callout: {
        kind: 'notice',
        text: 'Kafka 4 runs without ZooKeeper (KRaft) and adds share groups for queue-style consumption. Tiered storage keeps long retention cheap.',
      },
      title: 'Retention removes old records, read or not',
      body: 'Records older than the retention period (7 days by default) are deleted. A consumer that falls further behind than that loses data. Compacted topics instead keep the latest record per key, forever.',
      progress: 0.88,
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'replay',
      metrics: { records: 9, groups: 2 },
      callout: { kind: 'interview', text: '"A topic is partitioned, append-only logs. Each consumer group commits its own offset per partition, so data can be replayed."' },
      title: 'Check yourself',
      body: 'Two questions. Pick before you look.',
      quiz: [
        {
          prompt: 'Two consumer groups read the same topic. Do they share offsets?',
          choices: ['Yes', 'No, each group tracks its own'],
          answer: 1,
          explain: 'That is what lets billing and search read the same data independently.',
        },
        {
          prompt: 'Is "offset 5" enough to identify a record?',
          choices: ['Yes', 'Only together with topic and partition'],
          answer: 1,
          explain: 'Each partition has its own offsets starting at 0.',
        },
      ],
      progress: 1,
    },
  ],
}

/* ------------------------------------------------------------------ */
/* Producers: keys and ordering                                         */
/* ------------------------------------------------------------------ */

const KPROD: BoxDef = { id: 'prod', label: 'Producer', sub: 'clicks', x: 2, y: 4, w: 25, h: 43 }
const KLANES = [0, 1, 2].map((i): BoxDef => ({ id: `p${i}`, label: `P${i}`, x: 31, y: 4 + i * 15, w: 67, h: 13 }))
const USERS: [string, Hue][] = [['A1', 'a'], ['B1', 'b'], ['A2', 'a'], ['C1', 'c'], ['B2', 'b'], ['A3', 'a']]
const HOT = ['A4', 'A5', 'A6', 'A7']
const keyTokens: Record<string, TokenDef> = Object.fromEntries([
  ...USERS.map(([l, hue]) => [l, { label: l, shape: 'filled', hue, w: 7 } satisfies TokenDef]),
  ...HOT.map((l) => [l, { label: l, shape: 'filled', hue: 'a', w: 7 } satisfies TokenDef]),
])
const inProd = (i: number) => ({ x: 9.5 + (i % 2) * 10, y: 13 + Math.floor(i / 2) * 6 })
const laneSlot = (p: number, k: number) => ({ x: 38 + k * 8.5, y: KLANES[p].y + 8.5 })
const klanes = (tone?: 'accent' | 'danger' | 'muted', overrides: Record<string, { tone?: 'accent' | 'danger' | 'muted'; meter?: number; sub?: string }> = {}) => ({
  prod: {},
  ...Object.fromEntries(KLANES.map((b) => [b.id, { tone, ...overrides[b.id] }])),
})
const place = (lane: (l: string, i: number) => number, extra: (l: string) => Partial<{ tag: string; dim: boolean }> = () => ({})) => {
  const count = [0, 0, 0]
  const t: FrameSpec['tokens'] = {}
  USERS.forEach(([l], i) => {
    const p = lane(l, i)
    t[l] = { ...laneSlot(p, count[p]++), order: i, ...extra(l) }
  })
  return t
}
const byKey = (l: string) => (l[0] === 'A' ? 0 : l[0] === 'B' ? 1 : 2)

const keySpecs: Record<string, FrameSpec> = {
  events: {
    boxes: klanes('muted'),
    tokens: Object.fromEntries(USERS.map(([l], i) => [l, inProd(i)])),
    notes: [{ id: 'n', x: 50, y: 52.5, text: 'click events for users A, B and C, in the order they happened' }],
  },
  nokey: {
    boxes: klanes(),
    tokens: place((_, i) => i % 3),
    notes: [{ id: 'n', x: 50, y: 52.5, text: 'no key: records are spread across partitions for balance' }],
  },
  order: {
    boxes: klanes(undefined, { p2: { tone: 'danger', sub: 'read first' } }),
    tokens: place((_, i) => i % 3, (l) => (l === 'A3' ? { tag: '1st' } : l === 'A1' ? { tag: '2nd' } : {})),
    notes: [{ id: 'n', x: 50, y: 52.5, text: 'partitions are read in parallel: A3 can be processed before A1', tone: 'danger' }],
  },
  key: {
    boxes: klanes('accent', { p0: { sub: 'user A' }, p1: { sub: 'user B' }, p2: { sub: 'user C' } }),
    tokens: place(byKey),
    notes: [{ id: 'n', x: 50, y: 52.5, text: 'key = user_id: hash(key) picks the partition, so each user stays in order', tone: 'accent' }],
  },
  hot: {
    boxes: klanes(undefined, { p0: { tone: 'danger', meter: 1, sub: 'user A: a bot' } }),
    tokens: { ...place(byKey), ...Object.fromEntries(HOT.map((l, k) => [l, { ...laneSlot(0, 3 + k), order: 6 + k }])) },
    notes: [{ id: 'n', x: 50, y: 52.5, text: 'a hot key overloads one partition, and one consumer behind it', tone: 'danger' }],
  },
}

const keyLegend: SceneFrame['legend'] = [
  { hue: 'a', shape: 'filled', label: 'user A' },
  { hue: 'b', shape: 'filled', label: 'user B' },
  { hue: 'c', shape: 'filled', label: 'user C' },
]

const producerKeys: LessonModule = {
  id: 'stream-producer-keys',
  title: 'Producers: keys, partitioning and ordering',
  summary: 'The record key decides the partition. Same key, same partition, same order. No key spreads load but gives up per-key ordering.',
  topicGroupId: 'streaming',
  level: 'mechanics',
  prereqs: ['stream-log'],
  eyebrow: 'Streaming',
  durationMin: 4,
  accent: ACCENT,
  Visual: flatVisual([KPROD, ...KLANES], keyTokens, keySpecs, 'Click events written to three partitions without a key, then keyed by user', keyLegend),
  metrics: [
    { id: 'order', label: 'Per-user order kept?' },
    { id: 'max', label: 'Busiest partition', unit: 'records' },
  ],
  learn: [
    { text: 'What happens without a key', stepId: 'nokey' },
    { text: 'Ordering is per partition', stepId: 'order' },
    { text: 'Keys keep related events together', stepId: 'key' },
    { text: 'Hot keys', stepId: 'hot' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'events',
      title: 'Before we start',
      body: 'This lesson builds on The log. Answer from memory.',
      quiz: [
        {
          prompt: 'Kafka guarantees order…',
          choices: ['Across the whole topic', 'Within each partition', 'Not at all'],
          answer: 1,
          explain: 'Each partition is one ordered log. So which partition a record goes to decides what order you can rely on.',
        },
      ],
      progress: 0.08,
    },
    {
      id: 'events',
      short: 'Events',
      kind: 'concept',
      metrics: { order: null, max: null },
      callout: { kind: 'notice', text: 'A record has an optional key, a value, a timestamp and headers.' },
      title: 'Six clicks from three users',
      body: 'User A clicks three times, B twice, C once. A downstream job builds each user\'s session, so it needs A1, A2, A3 in that order.',
      progress: 0.2,
    },
    {
      id: 'nokey',
      short: 'No key',
      kind: 'concept',
      metrics: { order: 'no', max: 2 },
      callout: { kind: 'key', text: 'No key: the producer spreads records across partitions (sticky batches, round-robin in older clients). Balanced, unordered.' },
      title: 'Without a key, records are spread out',
      body: 'Each partition gets two records. Load is perfectly even, but A1 is in P0, A2 in P2 and A3 in P2.',
      progress: 0.34,
    },
    {
      id: 'order',
      short: 'Order lost',
      kind: 'pitfall',
      metrics: { order: 'no', max: 2 },
      metricFocus: ['order'],
      callout: { kind: 'pitfall', text: 'Ordering holds only inside a partition. Different partitions are consumed independently.' },
      title: 'Across partitions, order is not guaranteed',
      body: 'P2 happens to be consumed first, so A3 is processed before A1. The session builder sees the clicks out of order.',
      progress: 0.48,
    },
    {
      id: 'key',
      short: 'Key',
      kind: 'technique',
      metrics: { order: 'yes', max: 3 },
      metricFocus: ['order'],
      callout: { kind: 'key', text: 'Keyed records go to hash(key) mod partitions. Same key, same partition, in send order.' },
      title: 'Key by user to keep each user in order',
      body: 'With user_id as the key, all of A lands in P0, all of B in P1, C in P2. One consumer reads all of a user\'s events in order. Choose the key by what must stay ordered: user, account, order id.',
      progress: 0.62,
      code: { language: 'python', title: 'Keyed produce', source: `producer.produce(
    "clicks",
    key=event["user_id"],
    value=json.dumps(event),
)` , highlight: [3] },
    },
    {
      id: 'hot',
      short: 'Hot key',
      kind: 'pitfall',
      metrics: { order: 'yes', max: 7 },
      metricFocus: ['max'],
      callout: {
        kind: 'interview',
        text: '"Hot keys: split them with a sub-key when strict order is not needed, or route known heavy keys to dedicated handling. And plan partition count up front: adding partitions remaps keys."',
      },
      title: 'A hot key overloads one partition',
      body: 'A bot under user A sends thousands of clicks. They all hash to P0, so one partition and the one consumer reading it fall behind while others idle. It is the same skew problem as in Spark.',
      progress: 0.8,
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'key',
      metrics: { order: 'yes', max: 3 },
      callout: { kind: 'interview', text: '"Key by the entity whose events must stay ordered; ordering is per partition; watch for hot keys."' },
      title: 'Check yourself',
      body: 'Two questions. Pick before you look.',
      quiz: [
        {
          prompt: 'Updates to the same bank account must apply in order. What key?',
          choices: ['No key', 'account_id', 'A random UUID'],
          answer: 1,
          explain: 'Same account, same partition, so updates are read in the order they were written.',
        },
        {
          prompt: 'You grow a keyed topic from 6 to 12 partitions. What changes?',
          choices: ['Nothing', 'Many keys map to a new partition, so per-key order breaks across the change'],
          answer: 1,
          explain: 'hash mod 6 and hash mod 12 differ. Size topics for growth up front.',
        },
      ],
      progress: 1,
    },
  ],
}

/* ------------------------------------------------------------------ */
/* Delivery semantics                                                   */
/* ------------------------------------------------------------------ */

type Ev = { k: string; step: string; state?: TableRow['state']; note?: string }
const timeline = (title: string, list: Ev[]): SceneTable => ({
  id: 'tl',
  title,
  columns: ['#', 'consumer does'],
  rows: list.map((e, i) => row(e.k, [i + 1, e.step], { state: e.state, tag: e.note })),
})
const sink = (rows: [string, number, TableRow['state']?, string?][], title = 'sink: payments table'): SceneTable => ({
  id: 'sink',
  title,
  columns: ['event_id', 'amount'],
  rows: rows.map(([id, amt, state, tag]) => row(`${id}-${tag ?? ''}`, [id, amt], { state, tag })),
})

const delFrames: Record<string, TableFrame> = {
  atmost: {
    tables: [
      timeline('commit first', [
        { k: 'r', step: 'read e7 (offset 41)' },
        { k: 'c', step: 'commit offset 42', state: 'hl' },
        { k: 'x', step: 'crash before writing', state: 'danger', note: 'crash' },
        { k: 's', step: 'restart at 42', state: 'dim' },
      ]),
      sink([['e6', 20]]),
    ],
    arrows: ['e7 never written'],
    note: { text: 'at-most-once: commit, then process. A crash loses the event', tone: 'danger' },
  },
  atleast: {
    tables: [
      timeline('process first', [
        { k: 'r', step: 'read e7 (offset 41)' },
        { k: 'w', step: 'write e7 to sink', state: 'new' },
        { k: 'x', step: 'crash before commit', state: 'danger', note: 'crash' },
        { k: 's', step: 'restart at 41, read e7 again', state: 'hl' },
      ]),
      sink([['e6', 20], ['e7', 50, 'new']]),
    ],
    arrows: ['written'],
    note: { text: 'at-least-once: process, then commit. Nothing is lost, but e7 will be processed twice', tone: 'accent' },
  },
  dup: {
    tables: [
      timeline('process first', [
        { k: 'r', step: 'read e7 (offset 41)' },
        { k: 'w', step: 'write e7 to sink' },
        { k: 'x', step: 'crash before commit', state: 'danger', note: 'crash' },
        { k: 's', step: 'restart at 41, write e7 again', state: 'danger' },
      ]),
      sink([['e6', 20], ['e7', 50], ['e7', 50, 'danger', 'dup']], 'sink: INSERT'),
    ],
    arrows: ['appended twice'],
    note: { text: 'with an append-only sink, the replay becomes a duplicate payment', tone: 'danger' },
  },
  idem: {
    tables: [
      timeline('process first', [
        { k: 'r', step: 'read e7 (offset 41)' },
        { k: 'w', step: 'upsert e7' },
        { k: 'x', step: 'crash before commit', state: 'danger', note: 'crash' },
        { k: 's', step: 'restart at 41, upsert e7 again', state: 'new', note: 'no-op' },
      ]),
      sink([['e6', 20], ['e7', 50, 'new']], 'sink: MERGE ON event_id'),
    ],
    arrows: ['same row'],
    note: { text: 'at-least-once delivery + idempotent sink = each event counted once', tone: 'accent' },
  },
  eos: {
    tables: [
      { id: 'opts', title: 'ways to get effectively-once', columns: ['approach', 'how'], rows: [
        row('i', ['idempotent sink', 'upsert or dedupe by event_id'], { state: 'new' }),
        row('t', ['Kafka transactions', 'output records + offsets commit together'], { state: 'new' }),
        row('c', ['checkpointed engine', 'Flink / Spark commit sink and offsets with a checkpoint'], { state: 'new' }),
      ] },
    ],
    note: { text: 'exactly-once is really "effectively once": duplicates happen, but their effect does not' },
  },
}

const delivery: LessonModule = {
  id: 'stream-delivery',
  title: 'Delivery semantics: at-least-once plus an idempotent sink',
  summary: 'When you commit offsets decides whether a crash loses events or repeats them. Accept repeats, and make the sink ignore them.',
  topicGroupId: 'streaming',
  level: 'mechanics',
  prereqs: ['stream-log', 'pipe-idempotency'],
  eyebrow: 'Streaming',
  durationMin: 4,
  accent: ACCENT,
  Visual: tableVisual(delFrames, 'A consumer crashing between processing and committing, with three different outcomes in the sink'),
  metrics: [
    { id: 'lost', label: 'Events lost' },
    { id: 'dups', label: 'Duplicates in sink' },
  ],
  learn: [
    { text: 'At-most-once', stepId: 'atmost' },
    { text: 'At-least-once', stepId: 'atleast' },
    { text: 'Idempotent sinks', stepId: 'idem' },
    { text: 'What exactly-once really means', stepId: 'eos' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'atleast',
      title: 'Before we start',
      body: 'This lesson builds on The log and Idempotency. Answer from memory.',
      quiz: [
        {
          prompt: 'After a restart, a consumer group resumes from…',
          choices: ['The newest record', 'Its last committed offset', 'Offset 0'],
          answer: 1,
          explain: 'So anything processed after the last commit will be read again.',
        },
      ],
      progress: 0.08,
    },
    {
      id: 'atmost',
      short: 'At most once',
      kind: 'pitfall',
      metrics: { lost: 1, dups: 0 },
      metricFocus: ['lost'],
      callout: { kind: 'pitfall', text: 'Commit before processing: a crash in between skips the event forever.' },
      title: 'Commit first: at-most-once',
      body: 'The consumer commits offset 42, then crashes before writing e7. On restart it starts at 42. Payment e7 is gone. Acceptable only for data you can afford to lose, like some metrics.',
      progress: 0.22,
    },
    {
      id: 'atleast',
      short: 'At least once',
      kind: 'concept',
      metrics: { lost: 0, dups: 0 },
      callout: { kind: 'key', text: 'Process, then commit. A crash in between means the batch is read again. Kafka\'s usual default.' },
      title: 'Process first: at-least-once',
      body: 'The consumer writes e7, then crashes before committing. On restart it resumes at 41 and reads e7 again. Nothing is lost, but some events are processed twice.',
      progress: 0.38,
    },
    {
      id: 'dup',
      short: 'Duplicates',
      kind: 'pitfall',
      metrics: { lost: 0, dups: 1 },
      metricFocus: ['dups'],
      callout: { kind: 'pitfall', text: 'Producer retries can also write the same event twice into Kafka. Duplicates arrive from both ends.' },
      title: 'An append-only sink turns replays into duplicates',
      body: 'If the sink just inserts, e7 is stored twice and the customer appears to pay twice. Retries, rebalances and restarts all cause replays, so this is not rare.',
      progress: 0.54,
    },
    {
      id: 'idem',
      short: 'Idempotent sink',
      kind: 'technique',
      metrics: { lost: 0, dups: 0 },
      metricFocus: ['dups'],
      callout: { kind: 'key', text: 'Give every event a stable id at the source. Upsert or dedupe on it in the sink.' },
      title: 'Make the sink ignore repeats',
      body: 'The sink MERGEs on event_id. Writing e7 a second time finds the same row and changes nothing. At-least-once delivery plus an idempotent write gives each event exactly one effect.',
      progress: 0.7,
      code: { language: 'sql', title: 'Idempotent write', source: `MERGE INTO payments t
USING batch s ON t.event_id = s.event_id
WHEN NOT MATCHED THEN INSERT *;` , highlight: [2] },
    },
    {
      id: 'eos',
      short: 'Exactly once',
      kind: 'interview',
      metrics: { lost: 0, dups: 0 },
      callout: {
        kind: 'interview',
        text: '"End-to-end exactly-once needs the sink in on it: transactions or checkpoints for Kafka-to-Kafka, idempotent writes for external sinks."',
      },
      title: '"Exactly-once" means effectively once',
      body: 'Kafka transactions commit output records and consumer offsets atomically, which covers Kafka-to-Kafka jobs. Flink and Spark tie sink commits to checkpoints. For a database or API sink, an idempotent write is still the simplest, most portable answer.',
      progress: 0.86,
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'idem',
      metrics: { lost: 0, dups: 0 },
      callout: { kind: 'interview', text: '"At-least-once from Kafka, dedupe on event_id in the sink."' },
      title: 'Check yourself',
      body: 'Two questions. Pick before you look.',
      quiz: [
        {
          prompt: 'Offsets are committed after the write. A crash happens between them. Result?',
          choices: ['Event lost', 'Event processed again', 'Nothing'],
          answer: 1,
          explain: 'That is at-least-once. Pair it with an idempotent sink.',
        },
        {
          prompt: 'What makes a sink idempotent for events?',
          choices: ['Faster disks', 'A stable event id used for upsert or dedupe', 'Committing more often'],
          answer: 1,
          explain: 'Repeats then land on the same row instead of adding a new one.',
        },
      ],
      progress: 1,
    },
  ],
}

/* ------------------------------------------------------------------ */
/* Event time versus processing time                                    */
/* ------------------------------------------------------------------ */

type Tap = { id: string; ev: string; arr: string; note?: string }
const TAPS: Tap[] = [
  { id: 't1', ev: '09:58', arr: '09:58' },
  { id: 't2', ev: '09:59', arr: '10:01', note: 'subway' },
  { id: 't3', ev: '10:01', arr: '10:01' },
  { id: 't4', ev: '09:57', arr: '10:12', note: 'offline' },
]
const bucket = (t: string) => (t < '10:00' ? '09:55–10:00' : '10:00–10:05+')

const tapTable = (mode: 'times' | 'proc' | 'event' | 'order'): SceneTable => {
  const sorted = mode === 'order' ? [...TAPS].sort((a, b) => a.arr.localeCompare(b.arr)) : TAPS
  return {
    id: 'taps',
    title: 'app purchases',
    columns: mode === 'proc' || mode === 'event' ? ['purchase', 'event_time', 'arrived', 'counted in'] : ['purchase', 'event_time', 'arrived'],
    rows: sorted.map((t) => {
      const late = t.arr !== t.ev && bucket(t.arr) !== bucket(t.ev)
      const base = [t.id, t.ev, t.arr]
      if (mode === 'proc') return row(t.id, [...base, bucket(t.arr)], { state: late ? 'danger' : undefined, mark: late ? { 3: 'danger' } : undefined })
      if (mode === 'event') return row(t.id, [...base, bucket(t.ev)], { state: late ? 'new' : undefined, mark: late ? { 3: 'new' } : undefined })
      return row(t.id, base, { tag: t.note, state: mode === 'order' && t.id === 't4' ? 'hl' : t.note ? 'hl' : undefined })
    }),
    focusCols: mode === 'proc' ? [2] : mode === 'event' ? [1] : undefined,
  }
}
const totals = (mode: 'proc' | 'event'): SceneTable => ({
  id: 'tot',
  title: `purchases per 5 min, by ${mode === 'proc' ? 'arrival' : 'event time'}`,
  columns: ['window', 'count'],
  rows: [row('a', ['09:55–10:00', mode === 'proc' ? 1 : 3], { state: mode === 'proc' ? 'danger' : 'new' }), row('b', ['10:00–10:05+', mode === 'proc' ? 3 : 1], { state: mode === 'proc' ? 'danger' : 'new' })],
})

const timeFrames: Record<string, TableFrame> = {
  times: { tables: [tapTable('times')], note: { text: 'every event has two times: when it happened and when we saw it' } },
  proc: { tables: [tapTable('proc'), totals('proc')], arrows: ['by arrival'], note: { text: 'processing time puts delayed purchases in the wrong window', tone: 'danger' } },
  event: { tables: [tapTable('event'), totals('event')], arrows: ['by event_time'], note: { text: 'event time counts each purchase when it happened, whatever the delay', tone: 'accent' } },
  order: { tables: [tapTable('order')], note: { text: 'in arrival order, event times go backwards: streams are out of order', tone: 'accent' } },
  which: {
    tables: [
      { id: 'w', title: 'which clock?', columns: ['question', 'use'], rows: [
        row('a', ['sales per hour, sessions, funnels', 'event time'], { state: 'new' }),
        row('b', ['is the pipeline keeping up? lag?', 'processing time'], { state: 'hl' }),
        row('c', ['timeouts, alerts "no data in 5 min"', 'processing time'], { state: 'hl' }),
      ] },
    ],
    note: { text: 'business answers use event time; operational checks use processing time' },
  },
}

const eventTime: LessonModule = {
  id: 'stream-event-time',
  title: 'Event time versus processing time',
  summary: 'Events arrive late and out of order. Group by when they happened, not when they arrived, or your counts depend on network delays.',
  topicGroupId: 'streaming',
  level: 'basics',
  prereqs: ['stream-batch-micro'],
  eyebrow: 'Streaming',
  durationMin: 4,
  accent: ACCENT,
  Visual: tableVisual(timeFrames, 'App purchases with event and arrival times, counted per five minutes by each clock'),
  metrics: [
    { id: 'early', label: '09:55–10:00 count' },
    { id: 'right', label: 'Correct?' },
  ],
  learn: [
    { text: 'The two clocks', stepId: 'times' },
    { text: 'Why processing time miscounts', stepId: 'proc' },
    { text: 'Counting by event time', stepId: 'event' },
    { text: 'Out-of-order arrival', stepId: 'order' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'times',
      title: 'Before we start',
      body: 'This lesson builds on Batch, micro-batch and streaming. Answer from memory.',
      quiz: [
        {
          prompt: 'A phone is offline for 15 minutes and then syncs. Its events reach the stream…',
          choices: ['At the times they happened', 'Late, all at once'],
          answer: 1,
          explain: 'Delay is normal. This lesson is about which timestamp to trust.',
        },
      ],
      progress: 0.08,
    },
    {
      id: 'times',
      short: 'Two clocks',
      kind: 'concept',
      metrics: { early: null, right: null },
      callout: { kind: 'key', text: 'Event time: when it happened, set by the device. Processing time: when the system handles it.' },
      title: 'Every event has two timestamps',
      body: 'Purchase t2 happened at 09:59 in a subway and arrived at 10:01. Purchase t4 happened at 09:57 on a phone that was offline and arrived at 10:12. Mobile, IoT and multi-region systems always look like this.',
      progress: 0.2,
    },
    {
      id: 'proc',
      short: 'Processing time',
      kind: 'pitfall',
      metrics: { early: 1, right: 'no' },
      metricFocus: ['early', 'right'],
      callout: { kind: 'pitfall', text: 'Windows by arrival time change when the network is slow, and change again if you replay the data.' },
      title: 'Grouping by arrival miscounts',
      body: 'By arrival, only t1 lands in 09:55–10:00. t2 and t4 are counted in later windows although they happened before 10:00. Replay the same events tomorrow and the counts change again.',
      progress: 0.38,
    },
    {
      id: 'event',
      short: 'Event time',
      kind: 'technique',
      metrics: { early: 3, right: 'yes' },
      metricFocus: ['early', 'right'],
      callout: { kind: 'key', text: 'Window on the event timestamp carried in the record. Results are reproducible on replay.' },
      title: 'Group by event time',
      body: 'Using event_time, t1, t2 and t4 all count in 09:55–10:00. The answer no longer depends on network delays, and a replay gives the same result.',
      progress: 0.56,
      code: { language: 'sql', title: 'Flink SQL, event-time window', source: `SELECT window_start, COUNT(*) AS purchases
FROM TABLE(
  TUMBLE(TABLE purchases, DESCRIPTOR(event_time), INTERVAL '5' MINUTES))
GROUP BY window_start, window_end;` , highlight: [3] },
    },
    {
      id: 'order',
      short: 'Out of order',
      kind: 'concept',
      metrics: { early: 3, right: 'yes' },
      callout: { kind: 'notice', text: 'So when can the 09:55–10:00 window be called finished? That is the watermarks lesson.' },
      title: 'Event times arrive out of order',
      body: 'Sorted by arrival, event times jump back: 09:58, 09:59, 10:01, then 09:57. An event-time system must keep windows open for stragglers, and decide when to stop waiting.',
      progress: 0.72,
    },
    {
      id: 'which',
      short: 'Which clock',
      kind: 'interview',
      metrics: { early: 3, right: 'yes' },
      callout: { kind: 'pitfall', text: 'Device clocks can be wrong. Many pipelines also store ingestion time and clamp event times that are far in the future.' },
      title: 'Business questions use event time',
      body: 'Sales per hour, sessions and funnels: event time. Pipeline lag and "no data for 5 minutes" alerts: processing time, because they are about the system itself.',
      progress: 0.86,
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'event',
      metrics: { early: 3, right: 'yes' },
      callout: { kind: 'interview', text: '"Window on event time for business metrics; it is correct under delay and reproducible on replay."' },
      title: 'Check yourself',
      body: 'Two questions. Pick before you look.',
      quiz: [
        {
          prompt: 'You replay yesterday\'s events. Which windows give the same counts as live?',
          choices: ['Processing-time windows', 'Event-time windows'],
          answer: 1,
          explain: 'Event time is part of the data. Processing time is whenever you happen to run.',
        },
        {
          prompt: 'Alert if no events arrived in the last 5 minutes. Which clock?',
          choices: ['Event time', 'Processing time'],
          answer: 1,
          explain: 'The question is about the pipeline\'s own progress, measured on its clock.',
        },
      ],
      progress: 1,
    },
  ],
}

/* ------------------------------------------------------------------ */
/* Windows                                                              */
/* ------------------------------------------------------------------ */

const CLICKS = [
  { k: 'c1', u: 'A', t: '10:01' },
  { k: 'c2', u: 'A', t: '10:04' },
  { k: 'c3', u: 'B', t: '10:06' },
  { k: 'c4', u: 'A', t: '10:08' },
  { k: 'c5', u: 'A', t: '10:52' },
]
const tumble = (t: string) => {
  const m = Number(t.slice(3))
  const s = Math.floor(m / 5) * 5
  return `10:${String(s).padStart(2, '0')}–10:${String(s + 5).padStart(2, '0')}`
}
const SLIDES: Record<string, string> = {
  '10:01': '09:55–10:05, 10:00–10:10',
  '10:04': '09:55–10:05, 10:00–10:10',
  '10:06': '10:00–10:10, 10:05–10:15',
  '10:08': '10:00–10:10, 10:05–10:15',
  '10:52': '10:45–10:55, 10:50–11:00',
}
const slide = (t: string) => SLIDES[t]
const sessionOf = (u: string, t: string) => (u === 'B' ? 'B: 10:06–10:36' : t < '10:30' ? 'A: 10:01–10:38' : 'A: 10:52–11:22')

const clickTable = (mode: 'events' | 'tumbling' | 'sliding' | 'session'): SceneTable => ({
  id: 'clicks',
  title: 'clicks',
  columns: mode === 'events' ? ['click', 'user', 'event_time'] : ['click', 'user', 'event_time', mode === 'session' ? 'session (30 min gap)' : 'window(s)'],
  rows: CLICKS.map((c) => {
    const base = [c.k, c.u, c.t]
    if (mode === 'events') return row(c.k, base)
    const w = mode === 'tumbling' ? tumble(c.t) : mode === 'sliding' ? slide(c.t) : sessionOf(c.u, c.t)
    return row(c.k, [...base, w], { group: mode === 'session' ? sessionOf(c.u, c.t) : mode === 'tumbling' ? tumble(c.t) : undefined, mark: { 3: 'new' } })
  }).sort((a, b) => (mode === 'session' ? String(a.group).localeCompare(String(b.group)) : 0)),
  newCols: mode === 'events' ? undefined : [3],
  groups:
    mode === 'session'
      ? { 'A: 10:01–10:38': 'A, session 1', 'A: 10:52–11:22': 'A, session 2', 'B: 10:06–10:36': 'B, session 1' }
      : mode === 'tumbling'
        ? Object.fromEntries(CLICKS.map((c) => [tumble(c.t), tumble(c.t)]))
        : undefined,
})

const winFrames: Record<string, TableFrame> = {
  events: { tables: [clickTable('events')], note: { text: 'five clicks from two users, by event time' } },
  tumbling: { tables: [clickTable('tumbling')], note: { text: 'tumbling: fixed, back-to-back windows. Each event is in exactly one', tone: 'accent' } },
  sliding: { tables: [clickTable('sliding')], note: { text: 'sliding (hop): 10-minute windows every 5 minutes. Each event is in two', tone: 'accent' } },
  session: { tables: [clickTable('session')], note: { text: 'session: per key, a window closes after 30 minutes with no activity', tone: 'accent' } },
  compare: {
    tables: [
      { id: 'cmp', title: 'three window types', columns: ['type', 'shape', 'answers'], rows: [
        row('t', ['tumbling', 'fixed size, no overlap', 'orders per minute']),
        row('s', ['sliding / hopping', 'fixed size, overlapping', 'moving average, last 10 min every 5']),
        row('x', ['session', 'per key, ends after a gap', 'visits, engagement time']),
      ] },
    ],
    note: { text: 'sessions differ per key and have no fixed length; the others are aligned to the clock' },
  },
}

const windows: LessonModule = {
  id: 'stream-windows',
  title: 'Windows: tumbling, sliding, session',
  summary: 'An endless stream is aggregated in windows. Tumbling windows tile time, sliding windows overlap, session windows follow each user\'s activity.',
  topicGroupId: 'streaming',
  level: 'mechanics',
  prereqs: ['stream-event-time'],
  eyebrow: 'Streaming',
  durationMin: 4,
  accent: ACCENT,
  Visual: tableVisual(winFrames, 'Five clicks assigned to tumbling, sliding and session windows'),
  metrics: [
    { id: 'windows', label: 'Windows with data' },
    { id: 'per', label: 'Windows per click' },
  ],
  learn: [
    { text: 'Tumbling windows', stepId: 'tumbling' },
    { text: 'Sliding windows', stepId: 'sliding' },
    { text: 'Session windows', stepId: 'session' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'events',
      title: 'Before we start',
      body: 'This lesson builds on Event time versus processing time. Answer from memory.',
      quiz: [
        {
          prompt: 'Which timestamp should a window on business events use?',
          choices: ['Processing time', 'Event time'],
          answer: 1,
          explain: 'Every window below is on event_time.',
        },
      ],
      progress: 0.08,
    },
    {
      id: 'events',
      short: 'Clicks',
      kind: 'concept',
      metrics: { windows: null, per: null },
      callout: { kind: 'key', text: 'A stream never ends, so SUM or COUNT needs a boundary. Windows give it one.' },
      title: 'A stream needs boundaries to aggregate',
      body: '"How many clicks?" has no answer on an endless stream. "How many clicks between 10:00 and 10:05?" does. Here are five clicks from users A and B.',
      progress: 0.2,
    },
    {
      id: 'tumbling',
      short: 'Tumbling',
      kind: 'technique',
      metrics: { windows: 3, per: 1 },
      metricFocus: ['windows'],
      callout: { kind: 'key', text: 'Tumbling: fixed size, no gaps, no overlap. GROUP BY a truncated timestamp is the batch equivalent.' },
      title: 'Tumbling windows tile time',
      body: 'Five-minute windows: 10:00–10:05 holds c1 and c2, 10:05–10:10 holds c3 and c4, 10:50–10:55 holds c5. Every click is in exactly one window, so totals add up.',
      progress: 0.36,
    },
    {
      id: 'sliding',
      short: 'Sliding',
      kind: 'technique',
      metrics: { windows: 5, per: 2 },
      metricFocus: ['per'],
      callout: { kind: 'notice', text: 'Overlapping windows double count on purpose. Never sum sliding-window results across windows.' },
      title: 'Sliding windows overlap',
      body: 'A 10-minute window that advances every 5 minutes gives a smoothed "last 10 minutes" value every 5 minutes. Each click belongs to two windows, so state and output are larger.',
      progress: 0.52,
    },
    {
      id: 'session',
      short: 'Session',
      kind: 'technique',
      metrics: { windows: 3, per: 1 },
      metricFocus: ['windows'],
      callout: { kind: 'key', text: 'Session window: per key, grows with each event, closes after a gap of inactivity. Length varies.' },
      title: 'Session windows follow activity',
      body: 'With a 30-minute gap, user A\'s clicks at 10:01, 10:04 and 10:08 form one session, and the 10:52 click starts a new one. B has its own session. Windows are per key and can merge when a late event bridges a gap.',
      progress: 0.7,
    },
    {
      id: 'compare',
      short: 'Compare',
      kind: 'interview',
      metrics: { windows: 3, per: 1 },
      callout: { kind: 'interview', text: '"Per-minute counts: tumbling. Rolling 1-hour average updated each minute: sliding. Visits and dwell time: session with a 30-minute gap."' },
      title: 'Match the window to the question',
      body: 'Ask whether windows should tile time, overlap, or follow each user. The same choice exists in batch SQL: date_trunc, a range window, or gaps and islands.',
      progress: 0.86,
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'session',
      metrics: { windows: 3, per: 1 },
      callout: { kind: 'interview', text: '"Tumbling tiles, sliding overlaps, session follows a key until a gap."' },
      title: 'Check yourself',
      body: 'Two questions. Pick before you look.',
      quiz: [
        {
          prompt: 'A 1-hour window advancing every 15 minutes. How many windows is each event in?',
          choices: ['1', '4', '15'],
          answer: 1,
          explain: 'Size divided by slide: 60 / 15 = 4 overlapping windows.',
        },
        {
          prompt: 'Which window has a different length for each user?',
          choices: ['Tumbling', 'Sliding', 'Session'],
          answer: 2,
          explain: 'It ends only when that user goes quiet for the gap.',
        },
      ],
      progress: 1,
    },
  ],
}

/* ------------------------------------------------------------------ */
/* Watermarks and late data                                             */
/* ------------------------------------------------------------------ */

type W = { w: string; count: number; state: 'open' | 'emitted'; late?: boolean }
const winTable = (wm: string, list: W[]): SceneTable => ({
  id: 'win',
  title: `windows (watermark ${wm})`,
  columns: ['window', 'count', 'state'],
  rows: list.map((w) =>
    row(w.w, [w.w, w.count, w.state === 'open' ? 'open, in memory' : 'emitted, state dropped'], { state: w.late ? 'danger' : w.state === 'emitted' ? 'new' : 'hl' }),
  ),
})
const arrivals = (list: [string, string, TableRow['state']?, string?][]): SceneTable => ({
  id: 'arr',
  title: 'arriving events',
  columns: ['event_time', 'max seen'],
  rows: list.map(([t, m, state, tag], i) => row(`a${i}`, [t, m], { state, tag })),
})

const wmFrames: Record<string, TableFrame> = {
  problem: {
    tables: [arrivals([['10:01', '10:01'], ['10:04', '10:04'], ['10:06', '10:06']]), winTable('?', [{ w: '10:00–10:05', count: 2, state: 'open' }, { w: '10:05–10:10', count: 1, state: 'open' }])],
    arrows: [''],
    note: { text: 'is 10:00–10:05 finished? A late event could still arrive', tone: 'danger' },
  },
  watermark: {
    tables: [arrivals([['10:01', '10:01'], ['10:04', '10:04'], ['10:06', '10:06', 'hl']]), winTable('10:01', [{ w: '10:00–10:05', count: 2, state: 'open' }, { w: '10:05–10:10', count: 1, state: 'open' }])],
    arrows: ['max − 5 min'],
    note: { text: 'watermark = max event time seen − allowed delay: "nothing older than this is expected"', tone: 'accent' },
  },
  late: {
    tables: [arrivals([['10:06', '10:06'], ['10:03', '10:06', 'new', 'late but ok']]), winTable('10:01', [{ w: '10:00–10:05', count: 3, state: 'open' }, { w: '10:05–10:10', count: 1, state: 'open' }])],
    arrows: ['10:03 ≥ watermark'],
    note: { text: 'a late event inside the allowed delay still updates its window', tone: 'accent' },
  },
  close: {
    tables: [arrivals([['10:03', '10:06'], ['10:11', '10:11', 'hl']]), winTable('10:06', [{ w: '10:00–10:05', count: 3, state: 'emitted' }, { w: '10:05–10:10', count: 1, state: 'open' }])],
    arrows: ['watermark passes 10:05'],
    note: { text: 'once the watermark passes a window\'s end, the result is final and its state is freed', tone: 'accent' },
  },
  dropped: {
    tables: [
      arrivals([['10:11', '10:11'], ['10:02', '10:11', 'danger', 'too late']]),
      winTable('10:06', [{ w: '10:00–10:05', count: 3, state: 'emitted', late: true }, { w: '10:05–10:10', count: 1, state: 'open' }]),
    ],
    arrows: ['10:02 < watermark'],
    note: { text: 'an event older than the watermark is dropped, or sent to a side output', tone: 'danger' },
  },
  tradeoff: {
    tables: [
      { id: 't', title: 'choosing the allowed delay', columns: ['delay', 'results', 'late data', 'state'], rows: [
        row('s', ['10 seconds', 'fast', 'more dropped', 'small'], { mark: { 2: 'danger' } }),
        row('m', ['5 minutes', 'minutes behind', 'few dropped', 'medium']),
        row('l', ['2 hours', 'slow', 'almost none', 'large'], { mark: { 3: 'danger' } }),
      ] },
    ],
    note: { text: 'a watermark trades latency and memory against completeness' },
  },
}

const watermarks: LessonModule = {
  id: 'stream-watermarks',
  title: 'Watermarks and late data',
  summary: 'A watermark says how late events may be. Windows stay open until it passes, then emit and free their state; anything later is dropped or handled separately.',
  topicGroupId: 'streaming',
  level: 'optimize',
  prereqs: ['stream-windows'],
  eyebrow: 'Streaming',
  durationMin: 5,
  accent: ACCENT,
  Visual: tableVisual(wmFrames, 'Events arriving out of order, a watermark trailing the max event time, and windows closing behind it'),
  metrics: [
    { id: 'wm', label: 'Watermark' },
    { id: 'open', label: 'Windows in memory' },
    { id: 'dropped', label: 'Dropped events' },
  ],
  learn: [
    { text: 'Why a stream needs a watermark', stepId: 'problem' },
    { text: 'How the watermark is computed', stepId: 'watermark' },
    { text: 'When windows close', stepId: 'close' },
    { text: 'Late data beyond the watermark', stepId: 'dropped' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'problem',
      title: 'Before we start',
      body: 'This lesson builds on Windows. Answer from memory.',
      quiz: [
        {
          prompt: 'Events arrive out of order by event time. What does that mean for a window?',
          choices: ['It can be closed the moment its end time passes on the clock', 'A late event for it may still arrive'],
          answer: 1,
          explain: 'So something must decide how long to wait. That is the watermark.',
        },
      ],
      progress: 0.08,
    },
    {
      id: 'problem',
      short: 'When to emit',
      kind: 'problem',
      metrics: { wm: null, open: 2, dropped: 0 },
      callout: { kind: 'interview', text: '"How does your streaming job decide that the 10:00 window is complete?"' },
      title: 'When is a window finished?',
      body: 'Emit too early and late events are missed. Wait forever and nothing is ever reported, while every window\'s state piles up in memory.',
      progress: 0.2,
    },
    {
      id: 'watermark',
      short: 'Watermark',
      kind: 'concept',
      metrics: { wm: '10:01', open: 2, dropped: 0 },
      metricFocus: ['wm'],
      callout: { kind: 'key', text: 'Watermark = max event time seen minus the allowed delay. It only moves forward.' },
      title: 'The watermark trails the newest event',
      body: 'With a 5-minute allowed delay, seeing an event at 10:06 moves the watermark to 10:01. The claim: events older than 10:01 should not arrive anymore.',
      progress: 0.34,
      code: { language: 'python', title: 'Spark Structured Streaming', source: `(clicks
  .withWatermark("event_time", "5 minutes")
  .groupBy(window("event_time", "5 minutes"))
  .count())` , highlight: [2] },
    },
    {
      id: 'late',
      short: 'Late but ok',
      kind: 'technique',
      metrics: { wm: '10:01', open: 2, dropped: 0 },
      callout: { kind: 'notice', text: 'Late is normal. The allowed delay is there exactly to absorb it.' },
      title: 'Late events within the delay are counted',
      body: 'An event at 10:03 arrives after 10:06. It is later than the watermark of 10:01, so the 10:00–10:05 window is still open and its count becomes 3.',
      progress: 0.48,
    },
    {
      id: 'close',
      short: 'Close',
      kind: 'technique',
      metrics: { wm: '10:06', open: 1, dropped: 0 },
      metricFocus: ['wm', 'open'],
      callout: { kind: 'key', text: 'When the watermark passes a window\'s end, the engine emits the final result and drops that window\'s state.' },
      title: 'Windows close as the watermark passes',
      body: 'An event at 10:11 moves the watermark to 10:06, past the end of 10:00–10:05. That window emits 3 and is removed from memory. Without a watermark, state would grow forever.',
      progress: 0.62,
    },
    {
      id: 'dropped',
      short: 'Too late',
      kind: 'pitfall',
      metrics: { wm: '10:06', open: 1, dropped: 1 },
      metricFocus: ['dropped'],
      callout: { kind: 'pitfall', text: 'Events behind the watermark are silently dropped by default. Count them, or route them to a side output.' },
      title: 'Events behind the watermark are dropped',
      body: 'An event at 10:02 arrives now. Its window is gone, so the engine drops it. Flink can send it to a side output for a correction job, and allowed lateness can re-emit an updated result.',
      progress: 0.76,
    },
    {
      id: 'tradeoff',
      short: 'Tune it',
      kind: 'interview',
      metrics: { wm: '10:06', open: 1, dropped: 1 },
      callout: {
        kind: 'interview',
        text: '"Set the delay from the observed lateness distribution, say p99. Track dropped events, and reconcile with a batch job if exact numbers matter."',
      },
      title: 'Pick the delay from real lateness',
      body: 'A short delay gives fast results and drops more stragglers. A long one is complete but slow, and keeps more windows in memory. Measure how late events really are, and use batch reconciliation for finance-grade numbers.',
      progress: 0.88,
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'close',
      metrics: { wm: '10:06', open: 1, dropped: 0 },
      callout: { kind: 'interview', text: '"Watermark = max event time minus delay; windows emit when it passes; later events go to a side output."' },
      title: 'Check yourself',
      body: 'Two questions. Pick before you look.',
      quiz: [
        {
          prompt: 'Max event time seen is 12:30, allowed delay 10 minutes. Which window can close?',
          choices: ['12:15–12:20', '12:20–12:25', '12:25–12:30'],
          answer: 0,
          explain: 'The watermark is 12:20. Only windows ending at or before 12:20 are complete.',
        },
        {
          prompt: 'Your streaming job\'s memory grows without limit. Likely cause?',
          choices: ['No watermark, so windows never close', 'Too many partitions', 'Avro'],
          answer: 0,
          explain: 'Without a watermark the engine cannot know when to drop window state.',
        },
      ],
      progress: 1,
    },
  ],
}

export const streamingLessons: LessonModule[] = [batchStream, theLog, producerKeys, delivery, eventTime, windows, watermarks]
