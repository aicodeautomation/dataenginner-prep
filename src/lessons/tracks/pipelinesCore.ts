import { row } from '../../components/table/build'
import { tableVisual } from '../../components/table/tableVisual'
import type { SceneTable, TableFrame, TableRow } from '../../components/table/types'
import type { LessonModule } from '../types'

const ACCENT = 'var(--copper)'

/* ------------------------------------------------------------------ */
/* ETL versus ELT                                                       */
/* ------------------------------------------------------------------ */

const source: SceneTable = {
  id: 'src',
  title: 'source: app orders',
  columns: ['id', 'amount', 'coupon', 'user_agent'],
  rows: [row('1', [1, 40, 'SPRING', 'iOS']), row('2', [2, 25, null, 'web']), row('3', [3, 70, 'SPRING', 'Android'])],
}

const etlOut = (danger = false): SceneTable => ({
  id: 'wh',
  title: 'warehouse',
  sub: 'only what the ETL kept',
  columns: ['id', 'amount'],
  rows: [row('1', [1, 40]), row('2', [2, 25]), row('3', [3, 70])],
  focusCols: danger ? [1] : undefined,
})

const rawTable = (opts: { replay?: boolean } = {}): SceneTable => ({
  id: 'raw',
  title: 'warehouse: raw_orders',
  sub: 'everything, as extracted',
  columns: ['id', 'amount', 'coupon', 'user_agent'],
  rows: [row('1', [1, 40, 'SPRING', 'iOS']), row('2', [2, 25, null, 'web']), row('3', [3, 70, 'SPRING', 'Android'])].map((r) => ({
    ...r,
    state: opts.replay ? undefined : ('new' as const),
  })),
  focusCols: opts.replay ? [2] : undefined,
})

const eltFrames: Record<string, TableFrame> = {
  etl: {
    tables: [source, { id: 'xf', title: 'transform server', columns: ['step'], rows: [row('a', ['keep id, amount']), row('b', ['drop the rest'])] }, etlOut()],
    arrows: ['extract', 'load'],
    note: { text: 'ETL: transform on the way in, load only the result' },
  },
  loss: {
    tables: [source, etlOut(true), { id: 'ask', title: 'new question', columns: ['ask'], rows: [row('q', ['revenue by coupon?'], { state: 'danger' })] }],
    arrows: ['coupon dropped', ''],
    note: { text: 'the coupon was thrown away: change the job and re-extract history', tone: 'danger' },
  },
  elt: {
    tables: [source, rawTable()],
    arrows: ['extract + load'],
    note: { text: 'ELT: land everything raw first, transform later inside the warehouse', tone: 'accent' },
  },
  transform: {
    tables: [
      rawTable({ replay: true }),
      { id: 'model', title: 'model: revenue_by_coupon', columns: ['coupon', 'revenue'], rows: [row('s', ['SPRING', 110], { state: 'new' }), row('n', ['none', 25], { state: 'new' })] },
    ],
    arrows: ['SQL (dbt)'],
    note: { text: 'a new question is a new SQL model over data you already have', tone: 'accent' },
  },
  when: {
    tables: [
      { id: 'cmp', title: 'when each fits', columns: ['situation', 'choose'], rows: [
        row('a', ['warehouse or lakehouse compute is cheap and elastic', 'ELT'], { state: 'new' }),
        row('b', ['logic changes often, analysts own it', 'ELT'], { state: 'new' }),
        row('c', ['PII must be masked before it lands', 'ETL for that step'], { state: 'hl' }),
        row('d', ['heavy non-SQL work: images, PDFs, ML features', 'ETL in Spark or Python'], { state: 'hl' }),
      ] },
    ],
    note: { text: 'most modern stacks are ELT with a little ETL at the edges' },
  },
}

const etlElt: LessonModule = {
  id: 'pipe-etl-elt',
  title: 'ETL versus ELT',
  summary: 'ETL transforms before loading and keeps only the result. ELT loads raw data first and transforms inside the warehouse, so logic can change without re-extracting.',
  topicGroupId: 'pipelines',
  level: 'basics',
  eyebrow: 'Pipelines',
  durationMin: 3,
  accent: ACCENT,
  Visual: tableVisual(eltFrames, 'Order data transformed before loading, then loaded raw and transformed with SQL'),
  metrics: [
    { id: 'cols', label: 'Columns kept' },
    { id: 'reextract', label: 'Re-extract for a new question?' },
  ],
  learn: [
    { text: 'What ETL does', stepId: 'etl' },
    { text: 'Why ETL loses options', stepId: 'loss' },
    { text: 'What ELT changes', stepId: 'elt' },
    { text: 'When ETL still wins', stepId: 'when' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'etl',
      title: 'Before we start',
      body: 'Answer from what you already know.',
      quiz: [
        {
          prompt: 'Which step is cheapest to repeat a year from now?',
          choices: ['Extracting a year of data again from the app', 'Re-running SQL on data already in the warehouse'],
          answer: 1,
          explain: 'Source systems purge, change and throttle. Data you already landed is always there. That is the case for ELT.',
        },
      ],
      progress: 0.08,
    },
    {
      id: 'etl',
      short: 'ETL',
      kind: 'concept',
      metrics: { cols: 2, reextract: null },
      callout: { kind: 'key', text: 'ETL: extract, transform on a separate server (Informatica, SSIS, Spark), then load the clean result.' },
      title: 'ETL transforms before loading',
      body: 'The classic pattern from when warehouse storage and compute were expensive: shape the data on the way in and load only what reports need.',
      progress: 0.2,
    },
    {
      id: 'loss',
      short: 'Lost columns',
      kind: 'problem',
      metrics: { cols: 2, reextract: 'yes' },
      metricFocus: ['reextract'],
      callout: { kind: 'pitfall', text: 'Anything the transform drops is gone. A new question means a new job and a re-extract of history.' },
      title: 'What the transform dropped is gone',
      body: 'Marketing asks for revenue by coupon. The coupon column never reached the warehouse. You change the ETL job and pull a year of history from the source again, if it still has it.',
      progress: 0.36,
    },
    {
      id: 'elt',
      short: 'ELT',
      kind: 'concept',
      metrics: { cols: 4, reextract: null },
      metricFocus: ['cols'],
      callout: { kind: 'key', text: 'ELT: extract and load raw (Fivetran, Airbyte, CDC), then transform with SQL in the warehouse (dbt).' },
      title: 'ELT loads first, as is',
      body: 'Cheap object storage and elastic warehouse compute changed the math. Land every column raw. This is the bronze layer of a medallion design.',
      progress: 0.52,
    },
    {
      id: 'transform',
      short: 'Transform in SQL',
      kind: 'technique',
      metrics: { cols: 4, reextract: 'no' },
      metricFocus: ['reextract'],
      callout: { kind: 'notice', text: 'Transformations become versioned SQL in git, reviewed and tested like code.' },
      title: 'Transform with SQL where the data lives',
      body: 'The coupon question is a new SQL model over raw_orders. When the logic is wrong, fix the SQL and rebuild from raw. No source system is touched.',
      progress: 0.68,
      code: { language: 'sql', title: 'A model over raw data', source: `SELECT COALESCE(coupon, 'none') AS coupon,
       SUM(amount)               AS revenue
FROM raw_orders
GROUP BY 1;` },
    },
    {
      id: 'when',
      short: 'When ETL',
      kind: 'interview',
      metrics: { cols: 4, reextract: 'no' },
      callout: { kind: 'interview', text: '"ELT by default. I mask PII before it lands and do non-SQL work like PDF parsing in Spark or Python first."' },
      title: 'ETL still wins at the edges',
      body: 'Transform before loading when raw data must never land (unmasked PII, regulated data), or when the work is not SQL-shaped: images, documents, embeddings. Reverse ETL, pushing modeled data back into tools like a CRM, is a separate thing.',
      progress: 0.84,
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'transform',
      metrics: { cols: 4, reextract: 'no' },
      callout: { kind: 'interview', text: '"Load raw, transform in SQL, keep raw so any model can be rebuilt."' },
      title: 'Check yourself',
      body: 'Two questions. Pick before you look.',
      quiz: [
        {
          prompt: 'Biggest practical advantage of ELT?',
          choices: ['Less storage', 'Raw data is kept, so logic can change and be replayed', 'No SQL needed'],
          answer: 1,
          explain: 'Rebuilding from raw replaces re-extracting from the source.',
        },
        {
          prompt: 'Card numbers must never be stored unmasked. Where do you mask them?',
          choices: ['In a dbt model after loading', 'Before loading, in the extract step'],
          answer: 1,
          explain: 'If it lands raw, it is already stored. That step is ETL.',
        },
      ],
      progress: 1,
    },
  ],
}

/* ------------------------------------------------------------------ */
/* Full versus incremental, the watermark                               */
/* ------------------------------------------------------------------ */

type Src = { id: number; ts: string; amt: number }
const SRC: Src[] = [
  { id: 1, ts: '09:58', amt: 40 },
  { id: 2, ts: '10:03', amt: 25 },
  { id: 3, ts: '10:07', amt: 70 },
]

const srcTable = (opts: { mark?: (s: Src) => TableRow['state']; late?: TableRow['state'] } = {}): SceneTable => ({
  id: 'src',
  title: 'source: orders',
  columns: ['id', 'updated_at', 'amount'],
  rows: [
    ...SRC.map((s) => row(`s${s.id}`, [s.id, s.ts, s.amt], { state: opts.mark?.(s) })),
    ...(opts.late ? [row('s4', [4, '10:05', 30], { state: opts.late, tag: 'committed late' })] : []),
  ],
  focusCols: [1],
})

const wm = (value: string, state?: TableRow['state']): SceneTable => ({
  id: 'wm',
  title: 'state: watermark',
  columns: ['last_loaded'],
  rows: [row('w', [value], { state })],
})

const incFrames: Record<string, TableFrame> = {
  full: {
    tables: [srcTable({ mark: () => 'hl' }), { id: 'tgt', title: 'target', sub: 'truncate + reload', columns: ['rows copied'], rows: [row('n', ['all 3, every run'], { state: 'danger' })] }],
    arrows: ['copy all'],
    note: { text: 'full load: simple and always correct, but cost grows with table size, not with change' },
  },
  watermark: {
    tables: [wm('10:00'), srcTable({ mark: (s) => (s.ts > '10:00' ? 'new' : 'dim') })],
    arrows: ['updated_at >'],
    note: { text: 'incremental: only rows changed since the last high-water mark', tone: 'accent' },
  },
  advance: {
    tables: [srcTable({ mark: (s) => (s.ts > '10:00' ? 'new' : 'dim') }), wm('10:07', 'new')],
    arrows: ['max(updated_at)'],
    note: { text: 'after a successful load, move the watermark to the newest value seen', tone: 'accent' },
  },
  late: {
    tables: [wm('10:07'), srcTable({ mark: () => 'dim', late: 'danger' })],
    arrows: ['updated_at > 10:07'],
    note: { text: 'row 4 has 10:05 but became visible after we read 10:07: it is skipped forever', tone: 'danger' },
  },
  lookback: {
    tables: [wm('10:07 − 10 min'), srcTable({ mark: (s) => (s.ts > '09:57' ? 'hl' : 'dim'), late: 'new' })],
    arrows: ['overlap window'],
    note: { text: 're-read a small overlap and MERGE on id, so re-reading a row is harmless', tone: 'accent' },
  },
  deletes: {
    tables: [
      { id: 'src', title: 'source: orders', columns: ['id', 'updated_at', 'amount'], rows: [row('s1', [1, '09:58', 40]), row('s3', [3, '10:07', 70])], focusCols: [1] },
      { id: 'tgt', title: 'target', columns: ['id', 'amount'], rows: [row('t1', [1, 40]), row('t2', [2, 25], { state: 'danger', tag: 'deleted at source' }), row('t3', [3, 70])] },
    ],
    arrows: ['incremental'],
    note: { text: 'a hard delete leaves no row with a new updated_at, so the target never hears about it', tone: 'danger' },
  },
}

const incremental: LessonModule = {
  id: 'pipe-incremental',
  title: 'Full versus incremental loads and the watermark',
  summary: 'Reload everything, or load only what changed since a stored watermark. Incremental is cheaper, but late rows and deletes need care.',
  topicGroupId: 'pipelines',
  level: 'basics',
  prereqs: ['pipe-etl-elt'],
  eyebrow: 'Pipelines',
  durationMin: 4,
  accent: ACCENT,
  Visual: tableVisual(incFrames, 'Source rows filtered by a stored watermark, including a row that commits late'),
  metrics: [
    { id: 'read', label: 'Rows read' },
    { id: 'wm', label: 'Watermark' },
  ],
  learn: [
    { text: 'Full loads', stepId: 'full' },
    { text: 'The high-water mark', stepId: 'watermark' },
    { text: 'Late commits and a lookback window', stepId: 'lookback' },
    { text: 'Why deletes need CDC', stepId: 'deletes' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'full',
      title: 'Before we start',
      body: 'This lesson builds on ETL versus ELT. Answer from memory.',
      quiz: [
        {
          prompt: 'In ELT, the extract-and-load step copies…',
          choices: ['Only modeled tables', 'Raw source rows into the warehouse', 'Dashboards'],
          answer: 1,
          explain: 'This lesson is about copying those rows efficiently, run after run.',
        },
      ],
      progress: 0.08,
    },
    {
      id: 'full',
      short: 'Full load',
      kind: 'concept',
      metrics: { read: 3, wm: null },
      callout: { kind: 'key', text: 'Full load: truncate and copy everything each run. Fine for small tables and dimensions.' },
      title: 'A full load copies everything each run',
      body: 'Simple, self-healing, and deletes take care of themselves. But a 2-billion-row table copied hourly costs the same whether 10 rows changed or 10 million.',
      progress: 0.2,
    },
    {
      id: 'watermark',
      short: 'Watermark',
      kind: 'technique',
      metrics: { read: 2, wm: '10:00' },
      metricFocus: ['read'],
      callout: { kind: 'key', text: 'High-water mark: the largest updated_at (or id) already loaded, stored between runs.' },
      title: 'Read only rows past the watermark',
      body: 'The pipeline stores 10:00 from the last run and asks the source for updated_at > 10:00. Two rows come back instead of all of them. It needs a reliable, indexed updated_at column.',
      progress: 0.34,
      code: { language: 'sql', title: 'Incremental extract', source: `SELECT *
FROM orders
WHERE updated_at > :last_loaded;` , highlight: [3] },
    },
    {
      id: 'advance',
      short: 'Advance it',
      kind: 'technique',
      metrics: { read: 2, wm: '10:07' },
      metricFocus: ['wm'],
      callout: { kind: 'notice', text: 'Save the new watermark only after the load commits. Otherwise a failed run skips data.' },
      title: 'Move the watermark after a successful load',
      body: 'Set it to the max updated_at actually loaded, 10:07, not to the wall clock. Using now() skips rows whose clocks or commits lag.',
      progress: 0.48,
    },
    {
      id: 'late',
      short: 'Late commit',
      kind: 'pitfall',
      metrics: { read: 0, wm: '10:07' },
      metricFocus: ['read'],
      callout: { kind: 'pitfall', text: 'updated_at is set when a transaction starts, but the row is visible only when it commits.' },
      title: 'A late-committing row slips past',
      body: 'Row 4 got updated_at 10:05 in a long transaction that committed after our 10:07 read. Next run asks for > 10:07, so row 4 is never loaded.',
      progress: 0.62,
    },
    {
      id: 'lookback',
      short: 'Lookback',
      kind: 'technique',
      metrics: { read: 3, wm: '10:07' },
      callout: { kind: 'key', text: 'Overlap the window (watermark minus a few minutes) and upsert by key. Rows read twice merge into the same row.' },
      title: 'Re-read an overlap and MERGE by key',
      body: 'Read updated_at > 10:07 − 10 minutes. Row 4 is caught. Rows 2 and 3 come again, but the MERGE on id makes that harmless. The next lesson is exactly this idea: make reruns safe.',
      progress: 0.76,
    },
    {
      id: 'deletes',
      short: 'Deletes',
      kind: 'pitfall',
      metrics: { read: 0, wm: '10:07' },
      callout: { kind: 'interview', text: '"Watermarks miss hard deletes. I use CDC from the database log, soft deletes, or a periodic full reconcile."' },
      title: 'Watermarks cannot see deletes',
      body: 'Order 2 was deleted at the source. No row carries a new updated_at, so the target keeps it forever. Change data capture reads the database log, which records deletes; that is the CDC lessons.',
      progress: 0.88,
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'lookback',
      metrics: { read: 3, wm: '10:07' },
      callout: { kind: 'interview', text: '"Incremental on updated_at with a lookback window and MERGE; CDC when deletes matter."' },
      title: 'Check yourself',
      body: 'Two questions. Pick before you look.',
      quiz: [
        {
          prompt: 'What should the new watermark be after a load?',
          choices: ['The current time', 'The max updated_at that was loaded', 'Midnight'],
          answer: 1,
          explain: 'Base it on the data, not the clock, and save it only after the load commits.',
        },
        {
          prompt: 'A lookback window re-reads rows. What keeps that from duplicating them?',
          choices: ['Appending', 'MERGE or upsert on the primary key', 'A bigger cluster'],
          answer: 1,
          explain: 'An upsert makes reading a row twice land in the same target row.',
        },
      ],
      progress: 1,
    },
  ],
}

/* ------------------------------------------------------------------ */
/* Idempotency                                                          */
/* ------------------------------------------------------------------ */

const target = (title: string, rows: TableRow[], sub?: string): SceneTable => ({
  id: 'tgt',
  title,
  sub,
  columns: ['day', 'order_id', 'amount'],
  rows,
  groups: { d1: 'day 03-01', d2: 'day 03-02' },
})

const DAY1 = [row('a1', ['03-01', 1, 40], { group: 'd1' }), row('a2', ['03-01', 2, 25], { group: 'd1' })]
const day2 = (state?: TableRow['state'], prefix = 'b', amt3 = 70) => [
  row(`${prefix}3`, ['03-02', 3, amt3], { group: 'd2', state }),
  row(`${prefix}4`, ['03-02', 4, 10], { group: 'd2', state }),
]

const idemFrames: Record<string, TableFrame> = {
  run1: { tables: [target('daily_orders', [...DAY1, ...day2('new')], 'after run for 03-02')], note: { text: 'the job for 03-02 loads two orders' } },
  append: {
    tables: [target('daily_orders', [...DAY1, ...day2(), ...day2('danger', 'c')], 'run retried with INSERT')],
    note: { text: 'the retry appends the same rows again: day 03-02 revenue doubles', tone: 'danger' },
  },
  overwrite: {
    tables: [target('daily_orders', [...DAY1, ...day2('new', 'b', 75)], 'INSERT OVERWRITE PARTITION (day = 03-02)')],
    note: { text: 'replace the whole partition: run it once or five times, the result is the same', tone: 'accent' },
  },
  merge: {
    tables: [
      { id: 'in', title: 'incoming', columns: ['order_id', 'amount'], rows: [row('i3', [3, 75], { state: 'hl' }), row('i5', [5, 15], { state: 'new' })] },
      target('daily_orders', [...DAY1, row('b3', ['03-02', 3, 75], { group: 'd2', state: 'hl', mark: { 2: 'new' } }), row('b4', ['03-02', 4, 10], { group: 'd2' }), row('b5', ['03-02', 5, 15], { group: 'd2', state: 'new' })]),
    ],
    arrows: ['MERGE ON order_id'],
    note: { text: 'update matches, insert new keys: replaying the same input changes nothing', tone: 'accent' },
  },
  compare: {
    tables: [
      { id: 'cmp', title: 'write patterns', columns: ['pattern', 'safe to rerun?', 'use when'], rows: [
        row('a', ['INSERT / append', 'no', 'immutable events, with dedupe downstream'], { state: 'danger' }),
        row('o', ['overwrite partition', 'yes', 'a run owns whole partitions (daily batch)'], { state: 'new' }),
        row('m', ['MERGE on key', 'yes', 'updates to existing rows, CDC, late data'], { state: 'new' }),
      ] },
    ],
    note: { text: 'idempotent: running it twice leaves the same result as running it once' },
  },
}

const idempotency: LessonModule = {
  id: 'pipe-idempotency',
  title: 'Idempotency: append, partition overwrite, MERGE',
  summary: 'A pipeline will be retried. Write so that a rerun replaces or merges instead of adding a second copy.',
  topicGroupId: 'pipelines',
  level: 'basics',
  prereqs: ['pipe-incremental'],
  eyebrow: 'Pipelines',
  durationMin: 4,
  accent: ACCENT,
  Visual: tableVisual(idemFrames, 'A daily load retried with append, with partition overwrite and with MERGE'),
  metrics: [
    { id: 'rows', label: 'Rows for 03-02' },
    { id: 'rev', label: 'Revenue for 03-02' },
  ],
  learn: [
    { text: 'What idempotent means', stepId: 'run1' },
    { text: 'Why append duplicates on retry', stepId: 'append' },
    { text: 'Partition overwrite', stepId: 'overwrite' },
    { text: 'MERGE on a key', stepId: 'merge' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'run1',
      title: 'Before we start',
      body: 'This lesson builds on incremental loads. Answer from memory.',
      quiz: [
        {
          prompt: 'A lookback window reads some rows twice. What keeps the target correct?',
          choices: ['Appending them', 'Upserting by key', 'Deleting the source'],
          answer: 1,
          explain: 'That is idempotency at the row level. This lesson covers all three write patterns.',
        },
      ],
      progress: 0.08,
    },
    {
      id: 'run1',
      short: 'One run',
      kind: 'concept',
      metrics: { rows: 2, rev: 80 },
      callout: { kind: 'key', text: 'Idempotent: running the job twice gives the same table as running it once.' },
      title: 'Jobs get rerun',
      body: 'Tasks fail halfway, orchestrators retry, people rerun yesterday after a fix. Assume every run will happen more than once and design the write for it.',
      progress: 0.2,
    },
    {
      id: 'append',
      short: 'Append',
      kind: 'pitfall',
      metrics: { rows: 4, rev: 160 },
      metricFocus: ['rows', 'rev'],
      callout: { kind: 'pitfall', text: 'A plain INSERT is not idempotent. A retried run adds a second copy.' },
      title: 'Append duplicates on retry',
      body: 'The first attempt inserted orders 3 and 4, then failed on a later step. The retry inserts them again. Revenue for March 2 is now 160 instead of 80, and nothing errored.',
      progress: 0.36,
    },
    {
      id: 'overwrite',
      short: 'Overwrite',
      kind: 'technique',
      metrics: { rows: 2, rev: 85 },
      metricFocus: ['rows'],
      callout: { kind: 'key', text: 'Partition overwrite: each run owns a partition and replaces it atomically. Ideal for daily batches.' },
      title: 'Overwrite the partition the run owns',
      body: 'The run for March 2 replaces the March 2 partition in one commit. Rerun it any number of times and the partition holds exactly that run\'s output.',
      progress: 0.52,
      code: { language: 'sql', title: 'Partition overwrite', source: `INSERT OVERWRITE daily_orders
PARTITION (day = '2025-03-02')
SELECT order_id, amount
FROM staging_orders
WHERE day = '2025-03-02';` , highlight: [1, 2] },
    },
    {
      id: 'merge',
      short: 'MERGE',
      kind: 'technique',
      metrics: { rows: 3, rev: 100 },
      metricFocus: ['rows', 'rev'],
      callout: { kind: 'notice', text: 'Deduplicate the input first. MERGE fails or misbehaves if two incoming rows match the same target row.' },
      title: 'MERGE when rows change in place',
      body: 'When changes touch scattered rows, such as order 3 corrected and order 5 new, MERGE on the key: update matches, insert the rest. Replaying the same batch matches the same rows and changes nothing.',
      progress: 0.68,
      code: { language: 'sql', title: 'Upsert by key', source: `MERGE INTO daily_orders t
USING incoming s ON t.order_id = s.order_id
WHEN MATCHED THEN UPDATE SET amount = s.amount
WHEN NOT MATCHED THEN INSERT (day, order_id, amount)
  VALUES (s.day, s.order_id, s.amount);` , highlight: [2] },
    },
    {
      id: 'compare',
      short: 'Choose',
      kind: 'interview',
      metrics: { rows: 3, rev: 100 },
      callout: {
        kind: 'interview',
        text: '"Daily batch: overwrite the partition for the logical date. CDC or late updates: MERGE on the business key. Never a bare append."',
      },
      title: 'Pick the pattern by what a run owns',
      body: 'If a run owns whole partitions, overwrite them. If it touches rows across the table, MERGE. Append only immutable events, and deduplicate them downstream by event id.',
      progress: 0.84,
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'append',
      metrics: { rows: 4, rev: 160 },
      callout: { kind: 'interview', text: '"Every write is either a partition overwrite or a MERGE, so retries and backfills are safe."' },
      title: 'Check yourself',
      body: 'Two questions. Pick before you look.',
      quiz: [
        {
          prompt: 'A daily job is retried after a timeout and the day\'s totals double. What fixes it?',
          choices: ['More retries', 'Overwrite the day\'s partition instead of appending', 'A bigger warehouse'],
          answer: 1,
          explain: 'Make the write replace the day, so a retry cannot add a copy.',
        },
        {
          prompt: 'Two incoming rows have the same order_id. What happens to a MERGE?',
          choices: ['It picks one at random safely', 'It can error or apply both, so dedupe the source first'],
          answer: 1,
          explain: 'Most engines raise an error for multiple matches. Keep the latest per key first.',
        },
      ],
      progress: 1,
    },
  ],
}

/* ------------------------------------------------------------------ */
/* Orchestration                                                        */
/* ------------------------------------------------------------------ */

type Task = { k: string; name: string; dep: string; state?: TableRow['state']; status: string }
const tasks = (list: Task[], title = 'DAG: daily_orders'): SceneTable => ({
  id: 'dag',
  title,
  columns: ['task', 'runs after', 'status'],
  rows: list.map((t) => row(t.k, [t.name, t.dep, t.status], { state: t.state })),
})

const T = {
  ex: { k: 'ex', name: 'extract', dep: '—' },
  tr: { k: 'tr', name: 'transform', dep: 'extract' },
  te: { k: 'te', name: 'test', dep: 'transform' },
  pu: { k: 'pu', name: 'publish', dep: 'test' },
}

const orchFrames: Record<string, TableFrame> = {
  cron: {
    tables: [
      { id: 'cron', title: 'three cron jobs', columns: ['job', 'scheduled', 'actually finished'], rows: [
        row('e', ['extract', '01:00', '01:50'], { state: 'danger', mark: { 2: 'danger' } }),
        row('t', ['transform', '01:30', '01:35'], { state: 'danger', tag: 'read stale data' }),
        row('p', ['publish', '02:00', '02:02']),
      ] },
    ],
    note: { text: 'time-based chaining guesses durations; a slow extract silently feeds stale data downstream', tone: 'danger' },
  },
  dag: {
    tables: [tasks([{ ...T.ex, status: 'success', state: 'new' }, { ...T.tr, status: 'running', state: 'hl' }, { ...T.te, status: 'waiting' }, { ...T.pu, status: 'waiting' }])],
    note: { text: 'a DAG states dependencies: each task starts when its upstream succeeds', tone: 'accent' },
  },
  retry: {
    tables: [
      tasks([{ ...T.ex, status: 'success' }, { ...T.tr, status: 'retry 2 of 3', state: 'hl' }, { ...T.te, status: 'waiting' }, { ...T.pu, status: 'waiting' }]),
      { id: 'att', title: 'transform attempts', columns: ['try', 'result'], rows: [
        row('1', [1, 'timeout'], { state: 'danger' }),
        row('2', [2, 'success'], { state: 'new' }),
      ] },
    ],
    arrows: [''],
    note: { text: 'transient failures heal with retries and backoff; this is why tasks must be idempotent', tone: 'accent' },
  },
  fail: {
    tables: [tasks([{ ...T.ex, status: 'success' }, { ...T.tr, status: 'success' }, { ...T.te, status: 'failed', state: 'danger' }, { ...T.pu, status: 'upstream failed', state: 'dim' }])],
    note: { text: 'a failed test stops publish: dashboards keep yesterday\'s good data instead of today\'s bad data', tone: 'danger' },
  },
  sla: {
    tables: [
      tasks([{ ...T.ex, status: 'success' }, { ...T.tr, status: 'success' }, { ...T.te, status: 'success' }, { ...T.pu, status: 'not done at 06:00', state: 'danger' }]),
      { id: 'alert', title: 'alerts', columns: ['rule', 'fired'], rows: [row('s', ['publish done by 06:00', 'paged on-call'], { state: 'danger' })] },
    ],
    arrows: [''],
    note: { text: 'an SLA or freshness check alerts when data is late, even if nothing failed' },
  },
  interval: {
    tables: [
      { id: 'runs', title: 'runs and their data intervals', columns: ['run starts', 'logical date', 'processes'], rows: [
        row('a', ['03-02 00:05', '03-01', 'orders of 03-01']),
        row('b', ['03-03 00:05', '03-02', 'orders of 03-02'], { state: 'hl' }),
        row('c', ['03-10 14:00 (rerun)', '03-02', 'orders of 03-02'], { state: 'new' }),
      ] },
    ],
    note: { text: 'logic keyed on the logical date, not now(), gives the same answer whenever it reruns', tone: 'accent' },
  },
}

const orchestration: LessonModule = {
  id: 'pipe-orchestration',
  title: 'Orchestration basics: DAGs, retries, SLAs',
  summary: 'An orchestrator runs tasks in dependency order, retries what fails, stops bad data from publishing and alerts when data is late.',
  topicGroupId: 'pipelines',
  level: 'basics',
  prereqs: ['pipe-idempotency'],
  eyebrow: 'Pipelines',
  durationMin: 4,
  accent: ACCENT,
  Visual: tableVisual(orchFrames, 'Cron jobs replaced by a DAG of extract, transform, test and publish tasks'),
  metrics: [
    { id: 'done', label: 'Tasks done' },
    { id: 'fresh', label: 'Dashboard data' },
  ],
  learn: [
    { text: 'Why cron chains break', stepId: 'cron' },
    { text: 'DAGs and dependencies', stepId: 'dag' },
    { text: 'Retries and failure handling', stepId: 'retry' },
    { text: 'SLAs and logical dates', stepId: 'interval' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'cron',
      title: 'Before we start',
      body: 'This lesson builds on Idempotency. Answer from memory.',
      quiz: [
        {
          prompt: 'Why must a task be idempotent before you turn on automatic retries?',
          choices: ['Retries are slower', 'A retry reruns the write, and a non-idempotent write duplicates data', 'Orchestrators require it'],
          answer: 1,
          explain: 'Retries are only safe when rerunning a task cannot double its effect.',
        },
      ],
      progress: 0.08,
    },
    {
      id: 'cron',
      short: 'Cron',
      kind: 'problem',
      metrics: { done: 3, fresh: 'stale' },
      metricFocus: ['fresh'],
      callout: { kind: 'pitfall', text: 'Chaining jobs by clock time assumes each finishes on time. One slow day and the next job reads old data.' },
      title: 'Clock-based chains break quietly',
      body: 'Transform is scheduled 30 minutes after extract. Today extract took 50 minutes, so transform ran on yesterday\'s data and every job reported success.',
      progress: 0.2,
    },
    {
      id: 'dag',
      short: 'DAG',
      kind: 'concept',
      metrics: { done: 1, fresh: 'yesterday' },
      callout: { kind: 'key', text: 'DAG: directed acyclic graph of tasks. Airflow, Dagster and Prefect run each task when its upstream tasks succeed.' },
      title: 'A DAG runs tasks by dependency',
      body: 'Extract, then transform, then test, then publish. Transform starts the moment extract succeeds, whether that is 01:10 or 01:50. Independent tasks run in parallel.',
      progress: 0.34,
      code: { language: 'python', title: 'An Airflow DAG', source: `with DAG("daily_orders", schedule="@daily", catchup=False):
    extract >> transform >> test >> publish` , highlight: [2] },
    },
    {
      id: 'retry',
      short: 'Retries',
      kind: 'technique',
      metrics: { done: 1, fresh: 'yesterday' },
      callout: { kind: 'key', text: 'Set retries with exponential backoff for network and timeout errors. Bugs will fail every retry, so cap them.' },
      title: 'Retry transient failures',
      body: 'Transform timed out talking to the warehouse. After a short wait the retry succeeds. Because the task overwrites its partition, the retry cannot duplicate anything.',
      progress: 0.48,
    },
    {
      id: 'fail',
      short: 'Stop on failure',
      kind: 'technique',
      metrics: { done: 2, fresh: 'yesterday, correct' },
      metricFocus: ['fresh'],
      callout: { kind: 'notice', text: 'Put tests before publish. A failed check should block the swap, not run after it.' },
      title: 'A failure stops everything downstream',
      body: 'The row-count test fails, so publish is marked upstream_failed and never runs. Users see yesterday\'s correct numbers rather than today\'s broken ones, and the on-call engineer gets an alert.',
      progress: 0.62,
    },
    {
      id: 'sla',
      short: 'SLA',
      kind: 'technique',
      metrics: { done: 3, fresh: 'late' },
      metricFocus: ['fresh'],
      callout: { kind: 'key', text: 'An SLA is a promise about when data is ready. Alert on lateness, not only on failure.' },
      title: 'Alert when data is late',
      body: 'Nothing failed, but publish was still running at 06:00 when the exec dashboard refreshes. A freshness check catches the stuck or slow run that a failure alert never would.',
      progress: 0.76,
    },
    {
      id: 'interval',
      short: 'Logical date',
      kind: 'technique',
      metrics: { done: 4, fresh: 'today' },
      callout: {
        kind: 'interview',
        text: '"Each run processes its data interval, passed in by the scheduler. That is what makes reruns and backfills deterministic."',
      },
      title: 'Each run processes a data interval',
      body: 'The run that starts just after midnight on March 3 processes March 2. Pass that logical date into the SQL instead of calling now(), and a rerun next week processes exactly the same day.',
      progress: 0.88,
      code: { language: 'sql', title: 'Templated by the logical date', source: `INSERT OVERWRITE daily_orders PARTITION (day = '{{ ds }}')
SELECT order_id, amount
FROM raw_orders
WHERE order_date = '{{ ds }}';` , highlight: [1, 4] },
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'fail',
      metrics: { done: 2, fresh: 'yesterday, correct' },
      callout: { kind: 'interview', text: '"Dependencies in a DAG, idempotent tasks with retries, tests before publish, and freshness SLAs."' },
      title: 'Check yourself',
      body: 'Two questions. Pick before you look.',
      quiz: [
        {
          prompt: 'A task uses WHERE order_date = current_date - 1. What breaks?',
          choices: ['Nothing', 'Reruns and backfills process the wrong day', 'It is too slow'],
          answer: 1,
          explain: 'Rerun next Tuesday and it loads Monday, not the day the run was for. Use the logical date.',
        },
        {
          prompt: 'Your job succeeded but finished three hours late. Which alert catches it?',
          choices: ['On-failure alert', 'An SLA or freshness alert'],
          answer: 1,
          explain: 'Lateness is not failure. Check when the data landed.',
        },
      ],
      progress: 1,
    },
  ],
}

/* ------------------------------------------------------------------ */
/* Backfills                                                            */
/* ------------------------------------------------------------------ */

const BF = [
  { d: '03-01', rev: 400 },
  { d: '03-02', rev: 380, bad: true, fixed: 410 },
  { d: '03-03', rev: 390, bad: true, fixed: 420 },
  { d: '03-04', rev: 450 },
]

const bfTable = (mode: 'bad' | 'append' | 'fixed'): SceneTable => ({
  id: 'daily',
  title: 'daily_revenue',
  columns: ['day', 'revenue'],
  rows: BF.flatMap((b) => {
    if (!b.bad) return [row(b.d, [b.d, b.rev])]
    if (mode === 'bad') return [row(b.d, [b.d, b.rev], { state: 'danger', tag: 'bug' })]
    if (mode === 'append') return [row(b.d, [b.d, b.rev], { state: 'danger' }), row(`${b.d}x`, [b.d, b.fixed!], { state: 'danger', tag: 'dup' })]
    return [row(b.d, [b.d, b.fixed!], { state: 'new', tag: 'replaced', mark: { 1: 'new' } })]
  }),
})

const monthly = (stale: boolean): SceneTable => ({
  id: 'month',
  title: 'monthly_revenue',
  sub: 'built from daily',
  columns: ['month', 'revenue'],
  rows: [row('m', ['2025-03', stale ? 1620 : 1680], { state: stale ? 'danger' : 'new', tag: stale ? 'stale' : 'rebuilt' })],
})

const bfFrames: Record<string, TableFrame> = {
  bad: { tables: [bfTable('bad')], note: { text: 'a currency bug undercounted two days. The code is fixed; the history is not', tone: 'danger' } },
  append: { tables: [bfTable('append')], note: { text: 'rerunning with appends adds corrected rows next to the wrong ones', tone: 'danger' } },
  overwrite: { tables: [bfTable('fixed')], note: { text: 'one run per logical date, each overwriting its own partition', tone: 'accent' } },
  downstream: { tables: [bfTable('fixed'), monthly(true)], arrows: ['feeds'], note: { text: 'downstream tables were built from the bad days and are still wrong', tone: 'danger' } },
  rebuild: { tables: [bfTable('fixed'), monthly(false)], arrows: ['rebuilt'], note: { text: 'clear and rerun the downstream tasks for the same interval', tone: 'accent' } },
}

const backfills: LessonModule = {
  id: 'pipe-backfills',
  title: 'Backfills without double counting',
  summary: 'Reprocess past days safely: run per logical date, overwrite each partition, and rebuild everything downstream of it.',
  topicGroupId: 'pipelines',
  level: 'mechanics',
  prereqs: ['pipe-idempotency', 'pipe-orchestration'],
  eyebrow: 'Pipelines',
  durationMin: 4,
  accent: ACCENT,
  Visual: tableVisual(bfFrames, 'Two wrong days of revenue fixed by append, then by partition overwrite, then propagated downstream'),
  metrics: [
    { id: 'month', label: 'March revenue' },
    { id: 'rows', label: 'Rows for the bad days' },
  ],
  learn: [
    { text: 'Why backfills double count', stepId: 'append' },
    { text: 'Backfill per logical date with overwrite', stepId: 'overwrite' },
    { text: 'Rebuild downstream too', stepId: 'rebuild' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'bad',
      title: 'Before we start',
      body: 'This lesson builds on Idempotency and Orchestration. Answer from memory.',
      quiz: [
        {
          prompt: 'What makes a rerun of March 2 process March 2, whenever it runs?',
          choices: ['Using now()', 'The run\'s logical date passed into the query', 'Running it at midnight'],
          answer: 1,
          explain: 'A backfill is just many reruns, so it depends on this.',
        },
      ],
      progress: 0.08,
    },
    {
      id: 'bad',
      short: 'Bad history',
      kind: 'problem',
      metrics: { month: 1620, rows: 2 },
      callout: { kind: 'interview', text: '"You fixed a bug in a transformation. How do you correct the last two weeks?"' },
      title: 'A bug left wrong data behind',
      body: 'A currency conversion bug undercounted March 2 and 3. The fix is deployed, so new days are right, but the old partitions still hold the wrong numbers.',
      progress: 0.2,
    },
    {
      id: 'append',
      short: 'Append rerun',
      kind: 'pitfall',
      metrics: { month: 2450, rows: 4 },
      metricFocus: ['month', 'rows'],
      callout: { kind: 'pitfall', text: 'A backfill through an append-only job adds a second copy of every reprocessed day.' },
      title: 'Rerunning an append job doubles the days',
      body: 'The corrected rows land next to the wrong ones. March revenue jumps by 830 instead of rising by 60. This is the most common backfill incident.',
      progress: 0.36,
    },
    {
      id: 'overwrite',
      short: 'Per-day overwrite',
      kind: 'technique',
      metrics: { month: 1680, rows: 2 },
      metricFocus: ['rows'],
      callout: { kind: 'key', text: 'Backfill = rerun the normal job for each past logical date. Idempotent writes make it safe.' },
      title: 'Rerun each day, overwriting its partition',
      body: 'Trigger the regular DAG for March 2 and March 3. Each run replaces its own partition. Days you did not touch stay as they were, and you can rerun again if needed.',
      progress: 0.52,
      code: { language: 'text', title: 'Airflow backfill', source: `airflow dags backfill daily_orders \\
  --start-date 2025-03-02 --end-date 2025-03-03 \\
  --reset-dagruns` },
    },
    {
      id: 'downstream',
      short: 'Downstream',
      kind: 'pitfall',
      metrics: { month: 1620, rows: 2 },
      metricFocus: ['month'],
      callout: { kind: 'pitfall', text: 'Fixing one table is not enough. Everything built from it still holds the old numbers.' },
      title: 'Downstream tables are still wrong',
      body: 'monthly_revenue was computed from the bad days and still says 1,620. So do exports, ML features and caches built from it. Use lineage to list every dependent.',
      progress: 0.68,
    },
    {
      id: 'rebuild',
      short: 'Rebuild',
      kind: 'technique',
      metrics: { month: 1680, rows: 2 },
      metricFocus: ['month'],
      callout: {
        kind: 'interview',
        text: '"Clear the task and its downstream for the date range, cap concurrency so the warehouse is not flooded, and compare totals before and after."',
      },
      title: 'Clear and rerun everything downstream',
      body: 'Clear the fixed task plus its downstream tasks for the same dates, so the orchestrator reruns them in order. Limit parallel runs to protect the warehouse, and check totals before announcing the fix.',
      progress: 0.84,
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'append',
      metrics: { month: 2450, rows: 4 },
      callout: { kind: 'interview', text: '"Backfill by logical date with partition overwrite or MERGE, then rebuild dependents."' },
      title: 'Check yourself',
      body: 'Two questions. Pick before you look.',
      quiz: [
        {
          prompt: 'After a backfill, March totals are about double. Most likely cause?',
          choices: ['The fix was wrong', 'The job appends, so old and new rows both exist', 'Timezones'],
          answer: 1,
          explain: 'Make the write an overwrite or MERGE before backfilling.',
        },
        {
          prompt: 'The daily table is fixed. What else needs a rerun?',
          choices: ['Nothing', 'Every table built from those days'],
          answer: 1,
          explain: 'Aggregates and features computed from the bad days still carry the error.',
        },
      ],
      progress: 1,
    },
  ],
}

/* ------------------------------------------------------------------ */
/* dbt                                                                  */
/* ------------------------------------------------------------------ */

const dbtModels = (opts: { state?: Record<string, TableRow['state']>; status?: Record<string, string> } = {}): SceneTable => ({
  id: 'models',
  title: 'dbt project',
  columns: ['model', 'refs', 'materialized', 'status'],
  rows: [
    ['stg_orders', 'source(app, orders)', 'view'],
    ['fct_orders', "ref('stg_orders')", 'incremental'],
    ['revenue_daily', "ref('fct_orders')", 'table'],
  ].map(([m, r, mat]) => row(m, [m, r, mat, opts.status?.[m] ?? ''], { state: opts.state?.[m] })),
})

const dbtFrames: Record<string, TableFrame> = {
  model: {
    tables: [{ id: 'models', title: 'dbt project', columns: ['model', 'is'], rows: [row('s', ['stg_orders.sql', 'a SELECT'], { state: 'new' })] }],
    note: { text: 'a model is one SELECT in a file; dbt wraps it in CREATE VIEW or CREATE TABLE' },
  },
  ref: {
    tables: [dbtModels({ state: { stg_orders: 'new', fct_orders: 'new', revenue_daily: 'new' }, status: { stg_orders: '1st', fct_orders: '2nd', revenue_daily: '3rd' } })],
    note: { text: 'ref() names the upstream model, so dbt builds the DAG and the run order for you', tone: 'accent' },
  },
  tests: {
    tables: [
      dbtModels({ state: { fct_orders: 'hl' } }),
      { id: 'tests', title: 'tests on fct_orders', columns: ['test', 'result'], rows: [
        row('u', ['unique(order_id)', 'pass'], { state: 'new' }),
        row('n', ['not_null(customer_id)', 'pass'], { state: 'new' }),
        row('r', ['relationships(customer_id → dim_customer)', 'FAIL: 3 rows'], { state: 'danger' }),
      ] },
    ],
    arrows: ['dbt build'],
    note: { text: 'dbt build runs each model, then its tests, and skips everything downstream of a failure', tone: 'danger' },
  },
  incremental: {
    tables: [
      { id: 'fct', title: 'fct_orders (incremental)', columns: ['run', 'reads', 'writes'], rows: [
        row('1', ['first run', 'all of stg_orders', 'creates table'], { state: 'dim' }),
        row('2', ['later runs', 'updated_at > max in target', 'MERGE on order_id'], { state: 'new' }),
      ] },
    ],
    note: { text: 'is_incremental() switches the SQL to "only new rows" after the first run', tone: 'accent' },
  },
  materialize: {
    tables: [
      { id: 'mat', title: 'materializations', columns: ['type', 'stored as', 'use for'], rows: [
        row('v', ['view', 'nothing, query runs each time', 'light staging']),
        row('t', ['table', 'full rebuild each run', 'small or medium marts']),
        row('i', ['incremental', 'merge or insert new rows', 'large facts'], { state: 'hl' }),
        row('e', ['ephemeral', 'inlined as a CTE', 'reusable snippets']),
      ] },
    ],
    note: { text: 'dbt 1.9 added microbatch: incremental by event-time batches, each one backfillable on its own' },
  },
}

const dbt: LessonModule = {
  id: 'pipe-dbt',
  title: 'dbt: models, ref, tests, incremental models',
  summary: 'dbt turns SQL SELECTs into a tested, ordered pipeline. ref builds the DAG, tests guard each model, incremental models process only new rows.',
  topicGroupId: 'pipelines',
  level: 'mechanics',
  prereqs: ['pipe-etl-elt', 'pipe-idempotency'],
  eyebrow: 'Pipelines',
  durationMin: 5,
  accent: ACCENT,
  Visual: tableVisual(dbtFrames, 'A dbt project of staging, fact and mart models with tests and an incremental model'),
  metrics: [
    { id: 'models', label: 'Models' },
    { id: 'tests', label: 'Tests passing' },
  ],
  learn: [
    { text: 'Models and ref()', stepId: 'ref' },
    { text: 'Tests that block bad data', stepId: 'tests' },
    { text: 'Incremental models', stepId: 'incremental' },
    { text: 'Materializations', stepId: 'materialize' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'model',
      title: 'Before we start',
      body: 'This lesson builds on ETL versus ELT and Idempotency. Answer from memory.',
      quiz: [
        {
          prompt: 'In ELT, where does the transformation run?',
          choices: ['On a separate ETL server', 'As SQL inside the warehouse', 'In the source database'],
          answer: 1,
          explain: 'dbt is the most common tool for exactly that T.',
        },
      ],
      progress: 0.08,
    },
    {
      id: 'model',
      short: 'Model',
      kind: 'concept',
      metrics: { models: 1, tests: null },
      callout: { kind: 'key', text: 'A dbt model is a .sql file with one SELECT. dbt writes the DDL and DML around it.' },
      title: 'A model is a SELECT in a file',
      body: 'You write what the table should contain, not how to create or update it. dbt compiles it into CREATE VIEW, CREATE TABLE AS or MERGE, depending on the materialization.',
      progress: 0.2,
      code: { language: 'sql', title: 'models/staging/stg_orders.sql', source: `SELECT
  id                      AS order_id,
  customer_id,
  CAST(amount AS NUMERIC) AS amount,
  updated_at
FROM {{ source('app', 'orders') }}` },
    },
    {
      id: 'ref',
      short: 'ref()',
      kind: 'concept',
      metrics: { models: 3, tests: null },
      metricFocus: ['models'],
      callout: { kind: 'key', text: 'ref(\'model\') resolves to the right schema per environment and records a dependency.' },
      title: 'ref() builds the dependency graph',
      body: 'fct_orders selects from ref(\'stg_orders\'), revenue_daily from ref(\'fct_orders\'). dbt reads those calls, builds the DAG and runs models in order, in parallel where it can. Dev and prod resolve to different schemas automatically.',
      progress: 0.36,
      code: { language: 'sql', title: 'models/marts/revenue_daily.sql', source: `SELECT DATE(updated_at) AS day, SUM(amount) AS revenue
FROM {{ ref('fct_orders') }}
GROUP BY 1` , highlight: [2] },
    },
    {
      id: 'tests',
      short: 'Tests',
      kind: 'technique',
      metrics: { models: 3, tests: '2 of 3' },
      metricFocus: ['tests'],
      callout: { kind: 'key', text: 'Generic tests: unique, not_null, accepted_values, relationships. Add them in YAML next to the model.' },
      title: 'Tests run after each model',
      body: 'Three fact rows point at customers that do not exist. dbt build fails the relationships test and skips revenue_daily, so the mart is not rebuilt on bad data. That is the quality gate, declared in YAML.',
      progress: 0.52,
      code: { language: 'text', title: 'models/marts/schema.yml', source: `models:
  - name: fct_orders
    columns:
      - name: order_id
        data_tests: [unique, not_null]
      - name: customer_id
        data_tests:
          - relationships: { to: ref('dim_customer'), field: customer_id }` },
    },
    {
      id: 'incremental',
      short: 'Incremental',
      kind: 'technique',
      metrics: { models: 3, tests: '3 of 3' },
      callout: { kind: 'notice', text: 'unique_key turns the write into a MERGE, so reprocessing an overlap is idempotent.' },
      title: 'Incremental models process only new rows',
      body: 'The first run builds the whole table. Later runs take the is_incremental() branch: only rows newer than what the table already has, merged on order_id. It is the watermark pattern, written for you.',
      progress: 0.68,
      code: { language: 'sql', title: 'models/marts/fct_orders.sql', source: `{{ config(materialized='incremental', unique_key='order_id') }}

SELECT * FROM {{ ref('stg_orders') }}
{% if is_incremental() %}
WHERE updated_at > (SELECT MAX(updated_at) - INTERVAL '1 hour' FROM {{ this }})
{% endif %}` , highlight: [1, 4, 5] },
    },
    {
      id: 'materialize',
      short: 'Materializations',
      kind: 'interview',
      metrics: { models: 3, tests: '3 of 3' },
      callout: {
        kind: 'interview',
        text: '"Staging as views, marts as tables, large facts incremental with a unique_key and a lookback, tests on keys and relationships."',
      },
      title: 'Choose how each model is stored',
      body: 'Views cost nothing to build but compute on every query. Tables rebuild fully. Incremental tables merge new rows and need a full refresh when logic changes. Newer: microbatch incremental models and the faster dbt Fusion engine.',
      progress: 0.84,
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'tests',
      metrics: { models: 3, tests: '2 of 3' },
      callout: { kind: 'interview', text: '"ref for lineage and order, tests to block bad data, incremental with unique_key for big facts."' },
      title: 'Check yourself',
      body: 'Two questions. Pick before you look.',
      quiz: [
        {
          prompt: 'Why use ref(\'stg_orders\') instead of writing the table name?',
          choices: ['It is shorter', 'dbt learns the dependency and resolves the right schema per environment', 'It caches results'],
          answer: 1,
          explain: 'Hard-coded names break the DAG and point dev at prod.',
        },
        {
          prompt: 'You changed the logic of an incremental model. What must you do?',
          choices: ['Nothing', 'Run it with --full-refresh to rebuild past rows'],
          answer: 1,
          explain: 'Incremental runs only touch new rows. Old rows keep the old logic until a full refresh.',
        },
      ],
      progress: 1,
    },
  ],
}

export const pipelineCoreLessons = { etlElt, incremental, idempotency, orchestration, backfills, dbt }
