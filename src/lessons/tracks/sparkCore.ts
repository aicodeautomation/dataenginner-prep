import type { BoxDef, FrameSpec, TokenDef } from '../../components/scene/build'
import { flatVisual } from '../../components/scene/flatVisual'
import type { Hue, SceneFrame } from '../../components/scene/types'
import { row } from '../../components/table/build'
import { tableVisual } from '../../components/table/tableVisual'
import type { SceneTable, TableFrame, TableRow } from '../../components/table/types'
import type { LessonModule } from '../types'

const ACCENT = 'var(--danger-soft)'

/* ------------------------------------------------------------------ */
/* Driver, executors, cluster manager                                   */
/* ------------------------------------------------------------------ */

const DRIVER: BoxDef = { id: 'driver', label: 'Driver', sub: 'your program', x: 2, y: 4, w: 28, h: 44 }
const CM: BoxDef = { id: 'cm', label: 'Cluster manager', sub: 'YARN · Kubernetes · Databricks', x: 34, y: 4, w: 64, h: 9 }
const EX: BoxDef[] = [0, 1, 2].map((i) => ({ id: `e${i + 1}`, label: `Executor ${i + 1}`, sub: '2 cores', x: 34 + i * 22, y: 17, w: 20, h: 31 }))
const exX = (i: number) => EX[i].x + EX[i].w / 2

const clusterTokens: Record<string, TokenDef> = {
  code: { label: 'df.count()', shape: 'outline', hue: 'neutral', w: 16 },
  plan: { label: 'plan: 6 tasks', shape: 'filled', hue: 'neutral', w: 16, spawnFrom: 'code' },
  ...Object.fromEntries([1, 2, 3, 4, 5, 6].map((n) => [`t${n}`, { label: `task ${n}`, shape: 'filled', hue: 'a', w: 13, spawnFrom: 'plan' } satisfies TokenDef])),
  ...Object.fromEntries([1, 2, 3].map((n) => [`r${n}`, { label: '2.1M', shape: 'outline', hue: 'a', w: 13, spawnFrom: `t${n * 2 - 1}` } satisfies TokenDef])),
}

const taskAt = (n: number, retry = false): FrameSpec['tokens'] => {
  const i = Math.floor((n - 1) / 2)
  const slot = (n - 1) % 2
  if (retry && i === 2) return { [`t${n}`]: { x: exX(slot), y: 38, tag: 'retry', order: n } }
  return { [`t${n}`]: { x: exX(i), y: 27 + slot * 6, order: n } }
}
const allTasks = (retry = false) => Object.assign({}, ...[1, 2, 3, 4, 5, 6].map((n) => taskAt(n, retry))) as FrameSpec['tokens']
const driverToks: FrameSpec['tokens'] = { code: { x: 16, y: 14 }, plan: { x: 16, y: 20 } }

const clusterSpecs: Record<string, FrameSpec> = {
  app: {
    boxes: { driver: { tone: 'accent' } },
    tokens: { code: { x: 16, y: 14 } },
    notes: [{ id: 'n', x: 50, y: 52.5, text: 'your code runs in one process: the driver' }],
  },
  request: {
    boxes: { driver: {}, cm: { tone: 'accent' }, e1: { tone: 'muted' }, e2: { tone: 'muted' }, e3: { tone: 'muted' } },
    tokens: driverToks,
    notes: [{ id: 'n', x: 50, y: 52.5, text: 'the cluster manager finds machines and starts executors' }],
  },
  executors: {
    boxes: { driver: {}, cm: { tone: 'muted' }, e1: { tone: 'accent' }, e2: { tone: 'accent' }, e3: { tone: 'accent' } },
    tokens: driverToks,
    notes: [{ id: 'n', x: 66, y: 52.5, text: 'executors: worker processes with cores and memory', tone: 'accent' }],
  },
  tasks: {
    boxes: { driver: {}, cm: { tone: 'muted' }, e1: { meter: 0.9 }, e2: { meter: 0.9 }, e3: { meter: 0.9 } },
    tokens: { ...driverToks, ...allTasks() },
    notes: [{ id: 'n', x: 50, y: 52.5, text: 'the driver plans tasks; each core runs one task at a time', tone: 'accent' }],
  },
  results: {
    boxes: { driver: { tone: 'accent' }, cm: { tone: 'muted' }, e1: {}, e2: {}, e3: {} },
    tokens: {
      ...driverToks,
      ...Object.fromEntries(Object.entries(allTasks()).map(([k, v]) => [k, { ...v, dim: true }])),
      r1: { x: 16, y: 29, order: 1 },
      r2: { x: 16, y: 35, order: 2 },
      r3: { x: 16, y: 41, order: 3 },
    },
    notes: [{ id: 'n', x: 50, y: 52.5, text: 'only small results go back: three partial counts, summed by the driver' }],
  },
  oom: {
    boxes: { driver: { tone: 'danger', meter: 1 }, cm: { tone: 'muted' }, e1: {}, e2: {}, e3: {} },
    tokens: {
      code: { x: 16, y: 14, label: 'df.collect()', hue: 'danger' },
      plan: { x: 16, y: 20 },
      ...Object.fromEntries(Object.entries(allTasks()).map(([k, v]) => [k, { ...v, dim: true }])),
      r1: { x: 16, y: 29, label: '700M rows', hue: 'danger', order: 1 },
      r2: { x: 16, y: 35, label: '700M rows', hue: 'danger', order: 2 },
      r3: { x: 16, y: 41, label: '700M rows', hue: 'danger', order: 3 },
    },
    notes: [{ id: 'n', x: 50, y: 52.5, text: 'collect() pulls every row into one driver: out of memory', tone: 'danger' }],
  },
  lost: {
    boxes: { driver: {}, cm: { tone: 'muted' }, e1: { meter: 0.9 }, e2: { meter: 0.9 }, e3: { tone: 'danger', label: 'Lost', sub: 'preempted' } },
    tokens: { ...driverToks, ...allTasks(true) },
    notes: [{ id: 'n', x: 50, y: 52.5, text: 'a lost executor\'s tasks are rerun on the others', tone: 'accent' }],
  },
}

const clusterLegend: SceneFrame['legend'] = [
  { hue: 'neutral', shape: 'filled', label: 'driver work' },
  { hue: 'a', shape: 'filled', label: 'task' },
  { hue: 'a', shape: 'outline', label: 'result' },
]

const cluster: LessonModule = {
  id: 'spark-cluster',
  title: 'Driver, executors and the cluster manager',
  summary: 'The driver plans the job and hands out tasks, executors run them on their cores, and the cluster manager supplies the machines.',
  topicGroupId: 'spark',
  level: 'basics',
  eyebrow: 'Spark',
  durationMin: 4,
  accent: ACCENT,
  Visual: flatVisual([DRIVER, CM, ...EX], clusterTokens, clusterSpecs, 'A driver sending tasks to three executors and collecting results', clusterLegend),
  metrics: [
    { id: 'cores', label: 'Cores busy' },
    { id: 'driver', label: 'Data on the driver' },
  ],
  learn: [
    { text: 'What the driver does', stepId: 'app' },
    { text: 'What the cluster manager does', stepId: 'request' },
    { text: 'Executors, cores and tasks', stepId: 'tasks' },
    { text: 'Why collect() can crash the driver', stepId: 'oom' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'app',
      title: 'Before we start',
      body: 'Answer from what you already know.',
      quiz: [
        {
          prompt: 'Why spread one job across many machines?',
          choices: ['To process data too big or slow for one machine, in parallel', 'To make the code simpler', 'To avoid using SQL'],
          answer: 0,
          explain: 'Spark splits data into pieces and works on them in parallel. This lesson names the parts that make that happen.',
        },
      ],
      progress: 0.08,
    },
    {
      id: 'app',
      short: 'Driver',
      kind: 'concept',
      metrics: { cores: 0, driver: 'code only' },
      callout: { kind: 'key', text: 'Driver: the process running your main program and the SparkSession. It plans work but should not hold the data.' },
      title: 'Your program runs in the driver',
      body: 'When a notebook or spark-submit starts, the driver process holds your code and the SparkSession. It turns DataFrame operations into a plan of tasks.',
      progress: 0.18,
    },
    {
      id: 'request',
      short: 'Cluster manager',
      kind: 'concept',
      metrics: { cores: 0, driver: 'code only' },
      callout: { kind: 'notice', text: 'Standalone, YARN and Kubernetes are cluster managers. Databricks and EMR wrap one for you.' },
      title: 'The cluster manager supplies executors',
      body: 'The driver asks for resources: say 3 executors with 2 cores and 8 GB each. The cluster manager finds machines and launches the executor processes. With dynamic allocation it adds and removes them as load changes.',
      progress: 0.3,
    },
    {
      id: 'executors',
      short: 'Executors',
      kind: 'concept',
      metrics: { cores: 0, driver: 'code only' },
      callout: { kind: 'key', text: 'Executor: a JVM on a worker that runs tasks and caches data. Its cores set how many tasks run at once.' },
      title: 'Executors do the work',
      body: 'Each executor lives for the whole application. Three executors with 2 cores each can run 6 tasks at the same time.',
      progress: 0.42,
    },
    {
      id: 'tasks',
      short: 'Tasks',
      kind: 'technique',
      metrics: { cores: 6, driver: 'code only' },
      metricFocus: ['cores'],
      callout: { kind: 'key', text: 'One task processes one partition on one core. Parallelism = total executor cores.' },
      title: 'The driver sends one task per partition',
      body: 'count() needs every partition counted. The driver schedules 6 tasks, one per data partition, and sends each to a free core, preferring executors close to the data.',
      progress: 0.54,
    },
    {
      id: 'results',
      short: 'Results',
      kind: 'technique',
      metrics: { cores: 0, driver: '3 numbers' },
      callout: { kind: 'notice', text: 'Actions like count, write and show return little or nothing to the driver. That is the safe shape.' },
      title: 'Small results flow back',
      body: 'Each executor sends back its partial count. The driver adds three numbers. The 2 billion rows never left the executors.',
      progress: 0.66,
    },
    {
      id: 'oom',
      short: 'collect()',
      kind: 'pitfall',
      metrics: { cores: 0, driver: '2.1B rows' },
      metricFocus: ['driver'],
      callout: { kind: 'pitfall', text: 'collect(), toPandas() and big broadcasts bring data to the driver. The driver has one machine\'s memory.' },
      title: 'collect() pulls everything into the driver',
      body: 'collect() asks every executor for all its rows. The driver tries to hold 2.1 billion rows and dies with an out-of-memory error. Use write, take(n) or limit, and keep the data on the executors.',
      progress: 0.78,
    },
    {
      id: 'lost',
      short: 'Lost executor',
      kind: 'technique',
      metrics: { cores: 4, driver: '3 numbers' },
      callout: {
        kind: 'interview',
        text: '"If an executor dies, the driver reruns its tasks elsewhere from lineage. If the driver dies, the application dies."',
      },
      title: 'A lost executor is not fatal',
      body: 'Executor 3 is preempted. The driver notices, reschedules tasks 5 and 6 on the remaining cores, and recomputes their partitions from the plan. The job is slower but correct.',
      progress: 0.9,
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'tasks',
      metrics: { cores: 6, driver: 'code only' },
      callout: { kind: 'interview', text: '"Driver plans and schedules, executors run tasks on cores, the cluster manager allocates them."' },
      title: 'Check yourself',
      body: 'Two questions. Pick before you look.',
      quiz: [
        {
          prompt: '4 executors with 4 cores each. How many tasks run at once?',
          choices: ['4', '16', 'One per file'],
          answer: 1,
          explain: 'Each core runs one task at a time: 4 × 4 = 16.',
        },
        {
          prompt: 'A job fails with OutOfMemoryError on the driver. First suspect?',
          choices: ['A collect() or toPandas() on a large DataFrame', 'Too many executors', 'Parquet files'],
          answer: 0,
          explain: 'Executors hold the data. Something pulled it into the single driver.',
        },
      ],
      progress: 1,
    },
  ],
}

/* ------------------------------------------------------------------ */
/* Lazy evaluation                                                      */
/* ------------------------------------------------------------------ */

type PlanStep = { k: string; op: string; state?: TableRow['state']; status: string }
const plan = (stepsIn: PlanStep[], title = 'logical plan', sub?: string): SceneTable => ({
  id: 'plan',
  title,
  sub,
  columns: ['step', 'status'],
  rows: stepsIn.map((s) => row(s.k, [s.op, s.status], { state: s.state })),
})

const READ = { k: 'read', op: "read parquet 's3://…/events'" }
const FILT = { k: 'filter', op: "filter country = 'FR'" }
const COL = { k: 'col', op: 'withColumn revenue = qty × price' }
const AGG = { k: 'agg', op: 'groupBy day, sum(revenue)' }

const work = (rows: string, secs: string): SceneTable => ({ id: 'work', title: 'cluster work so far', columns: ['rows read', 'time'], rows: [row('w', [rows, secs])] })

const lazyFrames: Record<string, TableFrame> = {
  read: { tables: [plan([{ ...READ, status: 'recorded', state: 'new' }]), work('0', '0 s')], arrows: [''], note: { text: 'spark.read returns instantly: nothing has been read' } },
  chain: {
    tables: [plan([{ ...READ, status: 'recorded' }, { ...FILT, status: 'recorded', state: 'new' }, { ...COL, status: 'recorded', state: 'new' }, { ...AGG, status: 'recorded', state: 'new' }]), work('0', '0 s')],
    arrows: [''],
    note: { text: 'transformations only add steps to the plan', tone: 'accent' },
  },
  action: {
    tables: [plan([READ, FILT, COL, AGG].map((s) => ({ ...s, status: 'ran', state: 'hl' as const })), 'job 1', 'triggered by .write'), work('2.1 B', '48 s')],
    arrows: [''],
    note: { text: 'an action (write, count, show, collect) runs the whole plan as a job', tone: 'accent' },
  },
  optimize: {
    tables: [
      plan([
        { k: 'read', op: "scan events, only 4 columns, WHERE country = 'FR'", status: 'pushed down', state: 'new' },
        { k: 'col', op: 'project revenue = qty × price', status: '' },
        { k: 'agg', op: 'partial sum → shuffle → final sum', status: '' },
      ], 'optimized plan', 'Catalyst'),
      work('90 M', '6 s'),
    ],
    arrows: [''],
    note: { text: 'because Spark saw the whole plan, it pushed the filter and column list into the scan', tone: 'accent' },
  },
  twice: {
    tables: [
      plan([READ, FILT, COL, AGG].map((s) => ({ ...s, status: 'ran twice', state: 'danger' as const })), 'jobs 1 and 2', '.count() then .write'),
      work('180 M', '12 s'),
    ],
    arrows: [''],
    note: { text: 'each action recomputes from the source unless you cache', tone: 'danger' },
  },
}

const lazy: LessonModule = {
  id: 'spark-lazy',
  title: 'Lazy evaluation: transformations, actions and the DAG',
  summary: 'Transformations only describe work. An action runs the whole plan, which lets Spark optimize it first, and reruns it every time unless you cache.',
  topicGroupId: 'spark',
  level: 'basics',
  prereqs: ['spark-cluster'],
  eyebrow: 'Spark',
  durationMin: 4,
  accent: ACCENT,
  Visual: tableVisual(lazyFrames, 'A plan that grows with each transformation and runs only when an action is called'),
  metrics: [
    { id: 'steps', label: 'Steps in the plan' },
    { id: 'jobs', label: 'Jobs run' },
  ],
  learn: [
    { text: 'Transformations build a plan', stepId: 'chain' },
    { text: 'Actions run it', stepId: 'action' },
    { text: 'Why laziness enables optimization', stepId: 'optimize' },
    { text: 'Recomputation and cache', stepId: 'twice' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'read',
      title: 'Before we start',
      body: 'This lesson builds on Driver, executors and the cluster manager. Answer from memory.',
      quiz: [
        {
          prompt: 'Which process turns your DataFrame code into tasks?',
          choices: ['An executor', 'The driver', 'The cluster manager'],
          answer: 1,
          explain: 'The driver builds and optimizes the plan. This lesson is about when it does that.',
        },
      ],
      progress: 0.08,
    },
    {
      id: 'read',
      short: 'Read',
      kind: 'concept',
      metrics: { steps: 1, jobs: 0 },
      callout: { kind: 'key', text: 'Lazy: Spark records what you asked for and does nothing until a result is needed.' },
      title: 'Reading returns instantly',
      body: 'spark.read.parquet(...) on 2 billion rows returns in a second. Spark checked the schema and recorded a step. No rows were read.',
      progress: 0.2,
      code: { language: 'python', title: 'A transformation', source: `events = spark.read.parquet("s3://lake/events")` },
    },
    {
      id: 'chain',
      short: 'Transformations',
      kind: 'concept',
      metrics: { steps: 4, jobs: 0 },
      metricFocus: ['steps'],
      callout: { kind: 'key', text: 'Transformations (select, filter, withColumn, join, groupBy) return a new DataFrame: a longer plan, not data.' },
      title: 'Transformations grow the plan',
      body: 'filter, withColumn and groupBy each return immediately with a new DataFrame that wraps the previous one. Together they form a DAG of steps.',
      progress: 0.34,
      code: { language: 'python', title: 'Still nothing runs', source: `daily = (events
    .filter(col("country") == "FR")
    .withColumn("revenue", col("qty") * col("price"))
    .groupBy("day").agg(sum("revenue")))` },
    },
    {
      id: 'action',
      short: 'Action',
      kind: 'technique',
      metrics: { steps: 4, jobs: 1 },
      metricFocus: ['jobs'],
      callout: { kind: 'key', text: 'Actions (write, count, collect, show, take) need a result, so they submit a job.' },
      title: 'An action runs the whole plan',
      body: 'daily.write.parquet(...) is an action. The driver turns the plan into stages and tasks, and the executors finally read and process data.',
      progress: 0.5,
      code: { language: 'python', title: 'The action', source: `daily.write.mode("overwrite").parquet("s3://lake/daily_fr")` },
    },
    {
      id: 'optimize',
      short: 'Optimize',
      kind: 'technique',
      metrics: { steps: 3, jobs: 1 },
      callout: { kind: 'notice', text: 'df.explain() prints the optimized plan. Look for PushedFilters and the column list in the scan.' },
      title: 'Seeing the whole plan lets Spark optimize',
      body: 'Before running, the Catalyst optimizer rewrites the plan: the country filter is pushed into the Parquet scan, only 4 columns are read, and the sum is split into a partial and a final step. 2.1 billion rows read becomes 90 million.',
      progress: 0.66,
    },
    {
      id: 'twice',
      short: 'Recompute',
      kind: 'pitfall',
      metrics: { steps: 4, jobs: 2 },
      metricFocus: ['jobs'],
      callout: { kind: 'pitfall', text: 'Two actions on the same DataFrame run the plan twice. Cache it if you reuse an expensive result.' },
      title: 'Every action starts from the source',
      body: 'Calling daily.count() to log a number, then daily.write, reads and computes everything twice. daily.cache() keeps the result on executors after the first action; unpersist() frees it.',
      progress: 0.82,
      code: { language: 'python', title: 'Reuse with cache', source: `daily = daily.cache()
print(daily.count())          # computes and caches
daily.write.parquet(path)     # reads from cache` , highlight: [1] },
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'chain',
      metrics: { steps: 4, jobs: 0 },
      callout: { kind: 'interview', text: '"Transformations are lazy and build a DAG; actions trigger a job; laziness lets Catalyst push filters down."' },
      title: 'Check yourself',
      body: 'Two questions. Pick before you look.',
      quiz: [
        {
          prompt: 'Which of these runs a Spark job?',
          choices: ['df.filter(...)', 'df.groupBy(...).agg(...)', 'df.count()'],
          answer: 2,
          explain: 'count needs a number, so it is an action. The others return new DataFrames.',
        },
        {
          prompt: 'A notebook cell with only transformations finishes in 0.1 s. Is the code fast?',
          choices: ['Yes', 'Unknown: nothing has run yet'],
          answer: 1,
          explain: 'The cost shows up at the first action, which is often far away from the slow transformation.',
        },
      ],
      progress: 1,
    },
  ],
}

/* ------------------------------------------------------------------ */
/* Partitions, tasks and stages                                         */
/* ------------------------------------------------------------------ */

const FILE: BoxDef = { id: 'file', label: 'events.parquet', sub: '1 GB', x: 2, y: 4, w: 24, h: 44 }
const PEX: BoxDef[] = [0, 1].map((i) => ({ id: `x${i + 1}`, label: `Executor ${i + 1}`, sub: '2 cores', x: 30 + i * 24, y: 4, w: 22, h: 44 }))
const OUT: BoxDef = { id: 'out', label: 'Stage 2', x: 78, y: 4, w: 20, h: 44 }
const pexX = (i: number) => PEX[i].x + PEX[i].w / 2

const partTokens: Record<string, TokenDef> = Object.fromEntries([
  ...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => [`p${n}`, { label: `128 MB`, shape: 'filled', hue: 'a', w: 13 } satisfies TokenDef]),
  ...[1, 2].map((n) => [`s${n}`, { label: `day ${n}`, shape: 'filled', hue: n === 1 ? 'b' : 'c', w: 13 } satisfies TokenDef]),
])

const inFile = (n: number) => ({ x: 14, y: 12 + (n - 1) * 4.6 })
const fileSpec = (label?: (n: number) => string): FrameSpec['tokens'] =>
  Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8].map((n) => [`p${n}`, { ...inFile(n), label: label?.(n) }]))

const running = (wave: 1 | 2, done = false): FrameSpec['tokens'] => {
  const t: FrameSpec['tokens'] = {}
  for (let n = 1; n <= 8; n++) {
    const inWave = wave === 1 ? n <= 4 : n > 4
    const k = (n - 1) % 4
    if (inWave) t[`p${n}`] = { x: pexX(Math.floor(k / 2)), y: 14 + (k % 2) * 6, label: `task ${n}`, order: k }
    else if (n <= 4 || done) t[`p${n}`] = { x: pexX(Math.floor(k / 2)), y: 30 + (k % 2) * 6, label: `task ${n} ✓`, dim: true }
    else t[`p${n}`] = { ...inFile(n), label: `partition ${n}`, dim: true }
  }
  return t
}

const partSpecs: Record<string, FrameSpec> = {
  file: {
    boxes: { file: { tone: 'accent' }, x1: { tone: 'muted' }, x2: { tone: 'muted' } },
    tokens: fileSpec((n) => `block ${n}`),
    notes: [{ id: 'n', x: 50, y: 52.5, text: 'a 1 GB file is stored as 8 blocks of 128 MB' }],
  },
  partitions: {
    boxes: { file: { tone: 'accent', label: 'DataFrame', sub: '8 partitions' }, x1: { tone: 'muted' }, x2: { tone: 'muted' } },
    tokens: fileSpec((n) => `partition ${n}`),
    notes: [{ id: 'n', x: 50, y: 52.5, text: 'Spark reads it as 8 partitions: the unit of parallelism', tone: 'accent' }],
  },
  wave1: {
    boxes: { file: { label: 'DataFrame', sub: '8 partitions' }, x1: { meter: 0.9 }, x2: { meter: 0.9 } },
    tokens: running(1),
    notes: [{ id: 'n', x: 50, y: 52.5, text: '4 cores run 4 tasks; the other 4 partitions wait', tone: 'accent' }],
  },
  wave2: {
    boxes: { file: { label: 'DataFrame', sub: '8 partitions' }, x1: { meter: 0.9 }, x2: { meter: 0.9 } },
    tokens: running(2),
    notes: [{ id: 'n', x: 50, y: 52.5, text: 'second wave: 8 tasks on 4 cores take two rounds' }],
  },
  stage: {
    boxes: { file: { tone: 'muted', label: 'DataFrame' }, x1: { label: 'Stage 1', sub: 'read + filter' }, x2: { label: 'Stage 1', sub: 'read + filter' }, out: { tone: 'accent' } },
    tokens: {
      ...running(2, true),
      ...Object.fromEntries([5, 6, 7, 8].map((n) => [`p${n}`, { x: pexX(Math.floor(((n - 1) % 4) / 2)), y: 14 + ((n - 1) % 2) * 6, label: `task ${n} ✓`, dim: true }])),
      s1: { x: 88, y: 18, order: 1 },
      s2: { x: 88, y: 26, order: 2 },
    },
    links: [
      { id: 'l1', from: [76, 24], to: [81.5, 18], style: 'flow' },
      { id: 'l2', from: [76, 33], to: [81.5, 26], style: 'flow' },
    ],
    notes: [{ id: 'n', x: 50, y: 52.5, text: 'groupBy(day) needs all rows of a day together: a shuffle starts stage 2', tone: 'accent' }],
  },
  sizing: {
    boxes: { file: { label: 'DataFrame', sub: '1 partition' }, x1: { meter: 0.45, sub: '1 core busy' }, x2: { tone: 'muted', sub: 'idle' } },
    tokens: { p1: { x: pexX(0), y: 14, label: 'task: 1 GB' } },
    notes: [{ id: 'n', x: 50, y: 52.5, text: 'one 1 GB partition is one task: 3 of 4 cores sit idle', tone: 'danger' }],
  },
}

const partLegend: SceneFrame['legend'] = [
  { hue: 'a', shape: 'filled', label: 'partition / task' },
  { hue: 'b', shape: 'filled', label: 'shuffled by key' },
]

const partitions: LessonModule = {
  id: 'spark-partitions',
  title: 'Partitions, tasks and stages',
  summary: 'Data is split into partitions, each partition is one task on one core, and every shuffle starts a new stage.',
  topicGroupId: 'spark',
  level: 'basics',
  prereqs: ['spark-cluster', 'spark-lazy'],
  eyebrow: 'Spark',
  durationMin: 4,
  accent: ACCENT,
  Visual: flatVisual([FILE, ...PEX, OUT], partTokens, partSpecs, 'A file split into partitions, run as tasks in waves, then shuffled into a second stage', partLegend),
  metrics: [
    { id: 'parts', label: 'Partitions' },
    { id: 'running', label: 'Tasks running' },
    { id: 'stage', label: 'Stage' },
  ],
  learn: [
    { text: 'What a partition is', stepId: 'partitions' },
    { text: 'Tasks and waves', stepId: 'wave1' },
    { text: 'Where stages begin', stepId: 'stage' },
    { text: 'How many partitions to aim for', stepId: 'sizing' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'file',
      title: 'Before we start',
      body: 'This lesson builds on Driver, executors and the cluster manager. Answer from memory.',
      quiz: [
        {
          prompt: 'How many tasks can one executor core run at the same time?',
          choices: ['One', 'As many as fit in memory', 'One per file'],
          answer: 0,
          explain: 'So the number of cores caps parallelism. Partitions decide how much work there is to spread.',
        },
      ],
      progress: 0.08,
    },
    {
      id: 'file',
      short: 'File',
      kind: 'concept',
      metrics: { parts: null, running: 0, stage: null },
      callout: { kind: 'notice', text: 'Object stores do not have blocks, but Spark still splits files into chunks of spark.sql.files.maxPartitionBytes, 128 MB by default.' },
      title: 'Input arrives in chunks',
      body: 'A 1 GB Parquet file is read as eight 128 MB splits. Many small files would each be their own split, or be packed together.',
      progress: 0.18,
    },
    {
      id: 'partitions',
      short: 'Partitions',
      kind: 'concept',
      metrics: { parts: 8, running: 0, stage: null },
      metricFocus: ['parts'],
      callout: { kind: 'key', text: 'Partition: a slice of the rows that one task processes. df.rdd.getNumPartitions() shows the count.' },
      title: 'Each chunk becomes a partition',
      body: 'The DataFrame is now 8 partitions spread over the cluster. Every narrow step, like filter or withColumn, runs on each partition independently.',
      progress: 0.3,
    },
    {
      id: 'wave1',
      short: 'Tasks',
      kind: 'technique',
      metrics: { parts: 8, running: 4, stage: 1 },
      metricFocus: ['running'],
      callout: { kind: 'key', text: 'One task per partition per stage. Tasks running at once = total cores.' },
      title: 'One task per partition, one task per core',
      body: 'Two executors with 2 cores each run 4 tasks at a time. Partitions 5 to 8 wait for a free core.',
      progress: 0.44,
    },
    {
      id: 'wave2',
      short: 'Waves',
      kind: 'technique',
      metrics: { parts: 8, running: 4, stage: 1 },
      callout: { kind: 'notice', text: 'If one task in a wave is much slower, the whole stage waits for it. That is skew, a later lesson.' },
      title: 'More partitions than cores means waves',
      body: 'As tasks finish, the waiting partitions start. 8 tasks on 4 cores take two rounds. A stage ends when its last task ends.',
      progress: 0.56,
    },
    {
      id: 'stage',
      short: 'Stages',
      kind: 'concept',
      metrics: { parts: 8, running: 2, stage: 2 },
      metricFocus: ['stage'],
      callout: { kind: 'key', text: 'Stage: a run of steps with no shuffle between them. Every shuffle (groupBy, join, distinct) starts a new stage.' },
      title: 'A shuffle starts a new stage',
      body: 'groupBy(day) needs all rows for a day in one place. Stage 1 writes its rows out by day, and stage 2 reads them back grouped. The number of stage 2 partitions comes from spark.sql.shuffle.partitions, or AQE.',
      progress: 0.7,
    },
    {
      id: 'sizing',
      short: 'Sizing',
      kind: 'interview',
      metrics: { parts: 8, running: 4, stage: 1 },
      callout: {
        kind: 'interview',
        text: '"Partitions of roughly 100 to 200 MB, a few per core. Too few leaves cores idle and risks spill; too many drowns in scheduling overhead."',
      },
      title: 'How many partitions?',
      body: 'One giant partition uses one core no matter how big the cluster is. Twenty thousand tiny ones spend more time scheduling than computing. Aim for partitions of 100 to 200 MB and 2 to 3 times as many tasks as cores.',
      progress: 0.86,
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'wave1',
      metrics: { parts: 8, running: 4, stage: 1 },
      callout: { kind: 'interview', text: '"Job → stages split at shuffles → one task per partition, run on cores in waves."' },
      title: 'Check yourself',
      body: 'Two questions. Pick before you look.',
      quiz: [
        {
          prompt: '200 partitions on 50 cores. How many waves?',
          choices: ['1', '4', '200'],
          answer: 1,
          explain: '50 tasks at a time, 200 tasks in total: four rounds.',
        },
        {
          prompt: 'What creates a stage boundary?',
          choices: ['A filter', 'A shuffle, such as groupBy or join', 'A new file'],
          answer: 1,
          explain: 'Narrow steps chain inside a stage. Data exchange between executors ends it.',
        },
      ],
      progress: 1,
    },
  ],
}

/* ------------------------------------------------------------------ */
/* Narrow versus wide                                                   */
/* ------------------------------------------------------------------ */

const colBox = (id: string, label: string, x: number, i: number): BoxDef => ({ id: `${id}${i}`, label: `${label} ${i + 1}`, x, y: 7 + i * 14, w: 22, h: 12 })
const IN = [0, 1, 2].map((i) => colBox('in', 'partition', 2, i))
const MID = [0, 1, 2].map((i) => colBox('mid', 'filtered', 39, i))
const OUTB = [0, 1, 2].map((i) => colBox('out', 'grouped', 76, i))
const STAGE1: BoxDef = { id: 'st1', label: 'Stage 1', x: 1, y: 1, w: 61, h: 48 }
const STAGE2: BoxDef = { id: 'st2', label: 'Stage 2', x: 75, y: 1, w: 24, h: 48 }

const KEYS: [string, Hue, number][] = [
  ['A', 'a', 0], ['B', 'b', 0],
  ['B', 'b', 1], ['C', 'c', 1],
  ['A', 'a', 2], ['C', 'c', 2],
]
const nwTokens: Record<string, TokenDef> = Object.fromEntries(KEYS.map(([k, hue], i) => [`k${i}`, { label: `${k} · ${10 + i}`, shape: 'filled', hue, w: 9 } satisfies TokenDef]))
const DROPPED = 3
const inPos = (i: number, col: BoxDef[]) => {
  const p = KEYS[i][2]
  const slot = i % 2
  return { x: col[p].x + 6 + slot * 10.5, y: col[p].y + 8 }
}
const outPos = (i: number) => {
  const key = KEYS[i][0]
  const p = key === 'A' ? 0 : key === 'B' ? 1 : 2
  const before = KEYS.slice(0, i).filter(([k], j) => k === key && j !== DROPPED).length
  return { x: OUTB[p].x + 6 + before * 10.5, y: OUTB[p].y + 8 }
}

const nwSpec = (stage: 'input' | 'narrow' | 'wide', extra: Partial<FrameSpec> = {}): FrameSpec => {
  const tokens: FrameSpec['tokens'] = {}
  KEYS.forEach((_, i) => {
    if (stage === 'input') tokens[`k${i}`] = inPos(i, IN)
    else if (stage === 'narrow') tokens[`k${i}`] = { ...inPos(i, MID), dim: i === DROPPED, order: i }
    else if (i !== DROPPED) tokens[`k${i}`] = { ...outPos(i), order: i }
  })
  return { boxes: {}, tokens, ...extra }
}
const on = (list: BoxDef[], state: { tone?: 'default' | 'accent' | 'muted' | 'danger' } = {}) => Object.fromEntries(list.map((b) => [b.id, state]))

const nwSpecs: Record<string, FrameSpec> = {
  input: { ...nwSpec('input'), boxes: on(IN), notes: [{ id: 'n', x: 50, y: 52.5, text: 'three partitions, rows with keys A, B and C mixed together' }] },
  narrow: {
    ...nwSpec('narrow'),
    boxes: { ...on(IN, { tone: 'muted' }), ...on(MID, { tone: 'accent' }) },
    links: [0, 1, 2].map((p) => ({ id: `l${p}`, from: [24, 13 + p * 14] as [number, number], to: [39, 13 + p * 14] as [number, number], style: 'flow' as const })),
    notes: [{ id: 'n', x: 50, y: 52.5, text: 'narrow: each output partition needs only one input partition', tone: 'accent' }],
  },
  wide: {
    ...nwSpec('wide'),
    boxes: { ...on(MID, { tone: 'muted' }), ...on(OUTB, { tone: 'accent' }) },
    links: [0, 1, 2].flatMap((a) => [0, 1, 2].map((b) => ({ id: `w${a}${b}`, from: [61, 13 + a * 14] as [number, number], to: [76, 13 + b * 14] as [number, number], style: 'dashed' as const }))),
    notes: [{ id: 'n', x: 50, y: 52.5, text: 'wide: each output partition needs rows from every input: a shuffle', tone: 'danger' }],
  },
  stages: {
    ...nwSpec('wide'),
    boxes: { st1: { tone: 'muted', label: 'Stage 1: read → filter (pipelined)' }, st2: { tone: 'accent', label: 'Stage 2' }, ...on(IN), ...on(MID), ...on(OUTB) },
    links: [{ id: 'x', from: [61, 27], to: [76, 27], style: 'flow', label: 'exchange' }],
    notes: [{ id: 'n', x: 50, y: 52.5, text: 'narrow steps fuse into one stage; each wide step adds a boundary', tone: 'accent' }],
  },
}

const narrowWide: LessonModule = {
  id: 'spark-narrow-wide',
  title: 'Narrow versus wide transformations',
  summary: 'Narrow steps work inside each partition. Wide steps need rows from every partition, so they shuffle data and start a new stage.',
  topicGroupId: 'spark',
  level: 'basics',
  prereqs: ['spark-partitions'],
  eyebrow: 'Spark',
  durationMin: 4,
  accent: ACCENT,
  Visual: flatVisual([STAGE1, STAGE2, ...IN, ...MID, ...OUTB], nwTokens, nwSpecs, 'Rows filtered within their partitions, then shuffled by key into new partitions'),
  metrics: [
    { id: 'moved', label: 'Rows crossing the network' },
    { id: 'stages', label: 'Stages' },
  ],
  learn: [
    { text: 'Narrow transformations', stepId: 'narrow' },
    { text: 'Wide transformations and the shuffle', stepId: 'wide' },
    { text: 'How Spark pipelines narrow steps', stepId: 'stages' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'input',
      title: 'Before we start',
      body: 'This lesson builds on Partitions, tasks and stages. Answer from memory.',
      quiz: [
        {
          prompt: 'What starts a new stage?',
          choices: ['A shuffle', 'A filter', 'Each new column'],
          answer: 0,
          explain: 'This lesson shows which transformations cause one.',
        },
      ],
      progress: 0.08,
    },
    {
      id: 'input',
      short: 'Input',
      kind: 'concept',
      metrics: { moved: 0, stages: null },
      callout: { kind: 'notice', text: 'Colors are keys. Notice A rows sit in partitions 1 and 3, so no single partition has all of A.' },
      title: 'Three partitions, keys mixed',
      body: 'Rows land in partitions by file position, not by key. Partition 1 holds an A and a B, partition 2 a B and a C, partition 3 an A and a C.',
      progress: 0.2,
    },
    {
      id: 'narrow',
      short: 'Narrow',
      kind: 'concept',
      metrics: { moved: 0, stages: 1 },
      callout: { kind: 'key', text: 'Narrow: filter, select, withColumn, map, union, coalesce. Each output partition depends on one input partition.' },
      title: 'Narrow steps stay inside each partition',
      body: 'A filter decides row by row, so each partition is filtered where it is. One row is dropped, nothing crosses the network, and the task moves straight on to the next narrow step.',
      progress: 0.38,
    },
    {
      id: 'wide',
      short: 'Wide',
      kind: 'concept',
      metrics: { moved: 5, stages: 2 },
      metricFocus: ['moved', 'stages'],
      callout: { kind: 'key', text: 'Wide: groupBy, join, distinct, orderBy, repartition, window by partition. Output partitions need rows from many inputs.' },
      title: 'Wide steps need every partition',
      body: 'groupBy(key) must put all A rows together, all B rows together. Each input partition sends rows to every output partition by key hash. That all-to-all exchange is the shuffle.',
      progress: 0.56,
    },
    {
      id: 'stages',
      short: 'Stages',
      kind: 'technique',
      metrics: { moved: 5, stages: 2 },
      callout: {
        kind: 'interview',
        text: '"Narrow steps are pipelined in one stage with no data movement. Wide steps shuffle: disk, network and a stage boundary. Minimize them."',
      },
      title: 'Narrow steps fuse; wide steps cut stages',
      body: 'Spark runs read, filter and map back to back in one task per partition, with no intermediate writes. At a wide step it writes shuffle files, and the next stage reads them. Filter before a shuffle so less data crosses.',
      progress: 0.78,
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'wide',
      metrics: { moved: 5, stages: 2 },
      callout: { kind: 'interview', text: '"Narrow: one parent partition. Wide: many parents, so a shuffle."' },
      title: 'Check yourself',
      body: 'Two questions. Pick before you look.',
      quiz: [
        {
          prompt: 'Which is narrow?',
          choices: ['df.distinct()', 'df.withColumn("x", col("a") + 1)', 'df.orderBy("a")'],
          answer: 1,
          explain: 'Adding a column looks at one row at a time. distinct and orderBy need rows from everywhere.',
        },
        {
          prompt: 'How do you reduce shuffle cost before a groupBy?',
          choices: ['Filter and select columns first', 'Add more stages', 'Call collect()'],
          answer: 0,
          explain: 'Less data in means less data written and sent during the shuffle.',
        },
      ],
      progress: 1,
    },
  ],
}

/* ------------------------------------------------------------------ */
/* repartition versus coalesce                                          */
/* ------------------------------------------------------------------ */

const TOP = [0, 1, 2, 3].map((i): BoxDef => ({ id: `t${i}`, label: `P${i + 1}`, x: 2 + i * 24.5, y: 4, w: 22, h: 16 }))
const BOT = [0, 1, 2, 3].map((i): BoxDef => ({ id: `b${i}`, label: `P${i + 1}`, x: 2 + i * 24.5, y: 28, w: 22, h: 16 }))
const ALL: BoxDef = { id: 'all', label: 'P1: everything', x: 2, y: 28, w: 96, h: 16 }
const RC_KEYS: Hue[] = ['a', 'b', 'a', 'c', 'b', 'c', 'a', 'b']
const rcTokens: Record<string, TokenDef> = Object.fromEntries(RC_KEYS.map((hue, i) => [`r${i}`, { label: `row ${i + 1}`, shape: 'filled', hue, w: 9 } satisfies TokenDef]))
const cellPos = (box: BoxDef, slot: number) => ({ x: box.x + 6 + (slot % 2) * 10.5, y: box.y + 8 + Math.floor(slot / 2) * 5 })
const topPos = (i: number) => cellPos(TOP[Math.floor(i / 2)], i % 2)

const rcSpec = (place: (i: number) => { x: number; y: number }, boxes: FrameSpec['boxes'], text: string, tone?: 'accent' | 'danger', links?: FrameSpec['links']): FrameSpec => ({
  boxes,
  tokens: Object.fromEntries(RC_KEYS.map((_, i) => [`r${i}`, { ...place(i), order: i }])),
  links,
  notes: [{ id: 'n', x: 50, y: 52.5, text, tone }],
})
const tops = (tone?: 'muted') => Object.fromEntries(TOP.map((b) => [b.id, { tone }]))

const rcSpecs: Record<string, FrameSpec> = {
  start: rcSpec(topPos, tops(), '4 partitions with 2 rows each'),
  coalesce: rcSpec(
    (i) => cellPos(BOT[Math.floor(i / 4)], i % 4),
    { ...tops('muted'), b0: { tone: 'accent', label: 'P1 + P2' }, b1: { tone: 'accent', label: 'P3 + P4' } },
    'coalesce(2): neighbours merge where they are, no shuffle',
    'accent',
  ),
  one: rcSpec(
    (i) => ({ x: 8 + i * 11.8, y: ALL.y + 9 }),
    { ...tops('muted'), all: { tone: 'danger', meter: 1 } },
    'coalesce(1) before a write: one task does all the work, upstream too',
    'danger',
  ),
  repartition: rcSpec(
    (i) => cellPos(BOT[i % 4], Math.floor(i / 4)),
    { ...tops('muted'), ...Object.fromEntries(BOT.map((b) => [b.id, { tone: 'accent' as const }])) },
    'repartition(4): full shuffle, rows dealt out evenly',
    'accent',
    TOP.flatMap((a, i) => BOT.map((b, j) => ({ id: `x${i}${j}`, from: [a.x + 11, 20] as [number, number], to: [b.x + 11, 28] as [number, number], style: 'dashed' as const }))),
  ),
  bykey: rcSpec(
    (i) => {
      const p = RC_KEYS[i] === 'a' ? 0 : RC_KEYS[i] === 'b' ? 1 : 2
      const slot = RC_KEYS.slice(0, i).filter((h) => h === RC_KEYS[i]).length
      return cellPos(BOT[p], slot)
    },
    { ...tops('muted'), b0: { tone: 'accent', label: 'key A' }, b1: { tone: 'accent', label: 'key B' }, b2: { tone: 'accent', label: 'key C' }, b3: { tone: 'muted', label: 'empty' } },
    'repartition(4, "key"): rows grouped by key, sizes follow the data',
  ),
}

const rcLegend: SceneFrame['legend'] = [
  { hue: 'a', shape: 'filled', label: 'key A' },
  { hue: 'b', shape: 'filled', label: 'key B' },
  { hue: 'c', shape: 'filled', label: 'key C' },
]

const repartitionCoalesce: LessonModule = {
  id: 'spark-repartition-coalesce',
  title: 'repartition versus coalesce',
  summary: 'coalesce merges neighbouring partitions without a shuffle. repartition shuffles to any count, evenly or by key.',
  topicGroupId: 'spark',
  level: 'mechanics',
  prereqs: ['spark-narrow-wide'],
  eyebrow: 'Spark',
  durationMin: 4,
  accent: ACCENT,
  Visual: flatVisual([...TOP, ...BOT, ALL], rcTokens, rcSpecs, 'Four partitions merged with coalesce, then reshuffled with repartition', rcLegend),
  metrics: [
    { id: 'parts', label: 'Partitions after' },
    { id: 'shuffle', label: 'Shuffle?' },
  ],
  learn: [
    { text: 'coalesce merges without a shuffle', stepId: 'coalesce' },
    { text: 'The coalesce(1) trap', stepId: 'one' },
    { text: 'repartition for even sizes or by key', stepId: 'repartition' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'start',
      title: 'Before we start',
      body: 'This lesson builds on Narrow versus wide transformations. Answer from memory.',
      quiz: [
        {
          prompt: 'A transformation where each output partition reads many input partitions is…',
          choices: ['Narrow', 'Wide, and it shuffles'],
          answer: 1,
          explain: 'Keep that in mind: one of today\'s two functions is narrow and the other is wide.',
        },
      ],
      progress: 0.08,
    },
    {
      id: 'start',
      short: 'Start',
      kind: 'concept',
      metrics: { parts: 4, shuffle: null },
      callout: { kind: 'notice', text: 'You change the partition count to match the next step: fewer output files, or more parallelism.' },
      title: 'Four partitions, and you want a different number',
      body: 'Maybe a filter left 4 small partitions and you want fewer files, or a big join needs more parallelism. Two functions change the count, at very different cost.',
      progress: 0.2,
    },
    {
      id: 'coalesce',
      short: 'coalesce',
      kind: 'technique',
      metrics: { parts: 2, shuffle: 'no' },
      metricFocus: ['parts'],
      callout: { kind: 'key', text: 'coalesce(n) only reduces the count, merging partitions on the same executor. Narrow, no shuffle, cheap.' },
      title: 'coalesce merges neighbours in place',
      body: 'coalesce(2) glues P1 to P2 and P3 to P4. No rows cross the network. Sizes are as uneven as the inputs were, since nothing is rebalanced.',
      progress: 0.36,
      code: { language: 'python', title: 'Fewer output files', source: `df.coalesce(2).write.parquet(path)` },
    },
    {
      id: 'one',
      short: 'coalesce(1)',
      kind: 'pitfall',
      metrics: { parts: 1, shuffle: 'no' },
      metricFocus: ['parts'],
      callout: { kind: 'pitfall', text: 'Because coalesce has no stage boundary, coalesce(1) can make the whole upstream stage run as one task.' },
      title: 'coalesce(1) can serialize the whole job',
      body: 'To write one file, people call coalesce(1). Spark folds it into the previous stage, so the expensive work before it also runs on a single core. repartition(1) adds a shuffle but keeps the upstream work parallel.',
      progress: 0.52,
    },
    {
      id: 'repartition',
      short: 'repartition',
      kind: 'technique',
      metrics: { parts: 4, shuffle: 'yes' },
      metricFocus: ['shuffle'],
      callout: { kind: 'key', text: 'repartition(n) does a full shuffle into n partitions of near-equal size. It can increase or decrease the count.' },
      title: 'repartition shuffles to even sizes',
      body: 'Every row is sent out round-robin, so the 4 new partitions are balanced. It costs a shuffle, so use it when balance or more parallelism is worth it, for example before an expensive UDF.',
      progress: 0.68,
    },
    {
      id: 'bykey',
      short: 'By key',
      kind: 'technique',
      metrics: { parts: 4, shuffle: 'yes' },
      callout: {
        kind: 'interview',
        text: '"coalesce to cut files cheaply after a filter; repartition to rebalance or raise parallelism; repartition by the partition column before partitionBy writes."',
      },
      title: 'repartition by a column groups rows by key',
      body: 'repartition(4, "key") hash-partitions: all A rows together. Before df.write.partitionBy("day"), repartitioning by day means each task writes one day, so each folder gets one file instead of one per task. Sizes now follow the data, so a hot key makes a big partition.',
      progress: 0.84,
      code: { language: 'python', title: 'One file per day folder', source: `(df.repartition("day")
   .write.partitionBy("day")
   .parquet(path))` },
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'coalesce',
      metrics: { parts: 2, shuffle: 'no' },
      callout: { kind: 'interview', text: '"coalesce: narrow, reduce only, may be uneven. repartition: shuffle, any count, even or by key."' },
      title: 'Check yourself',
      body: 'Two questions. Pick before you look.',
      quiz: [
        {
          prompt: 'You need 400 partitions from 50 for an expensive step. Which?',
          choices: ['coalesce(400)', 'repartition(400)'],
          answer: 1,
          explain: 'coalesce cannot increase the count. Only a shuffle can spread rows out.',
        },
        {
          prompt: 'After a filter, 2,000 partitions are mostly empty. Cheapest way to write ~20 files?',
          choices: ['coalesce(20)', 'repartition(20)', 'collect() then write'],
          answer: 0,
          explain: 'Merging without a shuffle is cheapest. Use repartition if the result is badly unbalanced.',
        },
      ],
      progress: 1,
    },
  ],
}

export const sparkCoreLessons = { cluster, lazy, partitions, narrowWide, repartitionCoalesce }
