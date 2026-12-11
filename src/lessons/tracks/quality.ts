import { row } from '../../components/table/build'
import { tableVisual } from '../../components/table/tableVisual'
import type { TableFrame } from '../../components/table/types'
import type { LessonModule } from '../types'

/**
 * Data quality beyond a single gate. Data quality was named in 73% of the
 * postings in the study; contracts and observability showed up in 2026
 * postings at Flywheel, Duetto, Apple and Airbnb.
 */

const ACCENT = 'var(--track-pipelines)'

// ---------------------------------------------------------------------------
// Data contracts
// ---------------------------------------------------------------------------

const contract = (state: 'plain' | 'hl' = 'plain') => ({
  id: 'contract',
  title: 'contract: orders.v2 (owned by checkout team)',
  columns: ['field', 'type', 'rule'],
  rows: [
    row('id', ['order_id', 'string', 'unique, not null']),
    row('amt', ['amount_cents', 'int', '>= 0'], { state: state === 'hl' ? 'hl' : undefined }),
    row('cur', ['currency', 'string', "in ('USD','EUR')"]),
    row('em', ['email', 'string', 'PII: masked downstream'], { tag: 'pii' }),
    row('slo', ['freshness', '–', 'lands within 30 min']),
  ],
})

const contractFrames: Record<string, TableFrame> = {
  drift: {
    tables: [
      {
        id: 'src',
        title: 'producer changed the payload',
        columns: ['order_id', 'amount'],
        rows: [row('1', ['o1', '19.99'], { mark: { 1: 'danger' } }), row('2', ['o2', '5.00'], { mark: { 1: 'danger' } })],
      },
      { id: 'dash', title: 'revenue dashboard', columns: ['day', 'revenue'], rows: [row('d', ['2026-03-01', 'NULL'], { state: 'danger' })] },
    ],
    arrows: ['silently breaks'],
    note: { text: 'amount_cents became amount, a string. Nobody told the data team.', tone: 'danger' },
  },
  contract: {
    tables: [contract()],
    note: { text: 'A contract is the producer’s promise: schema, semantics, quality rules, SLA and owner.', tone: 'accent' },
  },
  enforce: {
    tables: [
      contract('hl'),
      {
        id: 'ci',
        title: 'producer CI',
        columns: ['check', 'result'],
        rows: [row('1', ['schema compatible with v2?', 'FAIL: amount_cents removed'], { state: 'danger' }), row('2', ['deploy', 'blocked'], { state: 'danger' })],
      },
    ],
    arrows: ['checked in CI'],
    note: { text: 'Enforce at the source: a breaking change fails the producer’s build, not your 3 a.m. job.', tone: 'accent' },
  },
  version: {
    tables: [
      {
        id: 'v',
        title: 'evolving the contract',
        columns: ['change', 'compatible?', 'how'],
        rows: [
          row('1', ['add optional field', 'yes', 'ship it']),
          row('2', ['rename or retype a field', 'no', 'publish orders.v3, dual-write, migrate, retire v2']),
          row('3', ['tighten a rule', 'maybe', 'warn first, then enforce']),
        ],
      },
    ],
    note: { text: 'Backward-compatible changes ship; breaking ones get a new version and a migration window.' },
  },
}

const qualityContracts: LessonModule = {
  id: 'quality-contracts',
  title: 'Data contracts: catch schema drift at the source',
  summary: 'A contract is a versioned promise from the producer: schema, rules, PII tags, SLA and owner. Checked in the producer’s CI, it turns silent breakage into a failed build.',
  topicGroupId: 'pipelines',
  level: 'new',
  prereqs: ['quality-gate'],
  eyebrow: 'Data quality',
  durationMin: 4,
  accent: ACCENT,
  Visual: tableVisual(contractFrames, 'A producer change breaking a dashboard, then a contract that blocks it in CI and a versioned migration'),
  metrics: [{ id: 'where', label: 'Caught at' }],
  learn: [
    { text: 'What a contract contains', stepId: 'contract' },
    { text: 'Enforcing it in the producer’s CI', stepId: 'enforce' },
    { text: 'Versioning breaking changes', stepId: 'version' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'drift',
      metrics: { where: 'the dashboard' },
      title: 'Before we start',
      body: 'A producer renamed a field and the revenue dashboard went blank. From the quality gate lesson:',
      quiz: [
        {
          prompt: 'Where does a quality gate inside your pipeline catch this?',
          choices: ['Before the producer deploys', 'When your job reads the new data, after the producer has shipped', 'It cannot catch it'],
          answer: 1,
          explain: 'A gate in your job catches it on read, which stops bad publishes but still breaks your pipeline. A contract moves the check upstream.',
        },
      ],
      progress: 0.15,
    },
    {
      id: 'contract',
      short: 'Contract',
      kind: 'concept',
      metrics: { where: '–' },
      title: 'What a contract holds',
      body: 'Field names and types, semantic rules (non-negative cents, allowed currencies), PII tags that drive masking, a freshness SLA, and an owner to page. It lives in the producer’s repo, as YAML or a schema registry entry.',
      progress: 0.38,
    },
    {
      id: 'enforce',
      short: 'Enforce',
      kind: 'technique',
      metrics: { where: 'producer CI' },
      metricFocus: ['where'],
      callout: { kind: 'key', text: 'Shift left: the cheapest place to catch a breaking change is the producer’s pull request.' },
      title: 'Enforce it where the change is made',
      body: 'A compatibility check runs in the producer’s CI against the published contract. Removing amount_cents fails the build. Your pipeline keeps its own gate as the second line.',
      progress: 0.6,
    },
    {
      id: 'version',
      short: 'Versions',
      kind: 'technique',
      metrics: { where: 'producer CI' },
      title: 'Version breaking changes',
      body: 'Adding an optional field is compatible. A rename is not: publish v3, write both for a while, move consumers, then retire v2. Tightening a rule starts as a warning.',
      progress: 0.82,
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'enforce',
      metrics: { where: 'producer CI' },
      callout: { kind: 'interview', text: 'Contracts are an agreement between teams first and a tool second. Say who owns each side.' },
      title: 'Check yourself',
      body: 'Pick before you look.',
      quiz: [
        {
          prompt: 'Which change can ship without a new contract version?',
          choices: ['Renaming a field', 'Adding an optional field', 'Changing int to string'],
          answer: 1,
          explain: 'Adding an optional field is backward compatible; renames and type changes break readers.',
        },
      ],
      progress: 1,
    },
  ],
}

// ---------------------------------------------------------------------------
// Observability
// ---------------------------------------------------------------------------

const RUNS = [
  ['d1', '03-01', '08:10', '1.02M', '0.1%'],
  ['d2', '03-02', '08:12', '0.99M', '0.1%'],
  ['d3', '03-03', '08:09', '1.01M', '0.2%'],
  ['d4', '03-04', '11:40', '0.31M', '9.8%'],
] as const

const runs = (focus?: 2 | 3 | 4) => ({
  id: 'runs',
  title: 'fact_orders daily loads',
  columns: ['day', 'landed', 'rows', 'null email'],
  rows: RUNS.map(([k, d, t, n, e]) =>
    row(k, [d, t, n, e], { state: k === 'd4' && focus ? 'danger' : undefined, mark: k === 'd4' && focus ? { [focus - 1]: 'danger' } : undefined }),
  ),
  focusCols: focus ? [focus - 1] : undefined,
})

const obsFrames: Record<string, TableFrame> = {
  runs: { tables: [runs()], note: { text: 'The job succeeded every day. Day 4 is still wrong.' } },
  fresh: {
    tables: [runs(2), { id: 'm', title: 'freshness check', columns: ['rule', 'status'], rows: [row('r', ['lands by 09:00', 'LATE by 2h40'], { state: 'danger' })] }],
    arrows: ['check'],
    note: { text: 'Freshness: did it land on time? An SLA per dataset makes "late" a page, not a surprise.', tone: 'accent' },
  },
  volume: {
    tables: [runs(3), { id: 'm', title: 'volume check', columns: ['rule', 'status'], rows: [row('r', ['rows within ±30% of 7-day mean', '−69%'], { state: 'danger' })] }],
    arrows: ['check'],
    note: { text: 'Volume: a successful job that loads a third of the rows is the most common silent failure.', tone: 'accent' },
  },
  dist: {
    tables: [runs(4), { id: 'm', title: 'distribution check', columns: ['rule', 'status'], rows: [row('r', ['null rate < 1%', '9.8%'], { state: 'danger' })] }],
    arrows: ['check'],
    note: { text: 'Schema and distribution: null rates, distinct counts, value ranges.', tone: 'accent' },
  },
  lineage: {
    tables: [
      {
        id: 'l',
        title: 'lineage: who is affected',
        columns: ['downstream', 'owner', 'action'],
        rows: [row('a', ['rev_dashboard', 'finance', 'banner: data delayed']), row('b', ['churn_model features', 'ML team', 'skip today’s retrain']), row('c', ['exec email', 'BI', 'hold send'])],
      },
    ],
    note: { text: 'Lineage turns one failed check into the list of people to tell.' },
  },
}

const qualityObservability: LessonModule = {
  id: 'quality-observability',
  title: 'Observability: freshness, volume, distribution and lineage',
  summary: 'A green job can still load bad data. Four signals catch it: freshness against an SLA, volume against history, distribution checks, and lineage to know who to tell.',
  topicGroupId: 'pipelines',
  level: 'mechanics',
  prereqs: ['quality-gate'],
  eyebrow: 'Data quality',
  durationMin: 4,
  accent: ACCENT,
  Visual: tableVisual(obsFrames, 'Four daily loads checked for freshness, volume and null rate, then traced to downstream owners'),
  metrics: [
    { id: 'job', label: 'Job status' },
    { id: 'alerts', label: 'Alerts' },
  ],
  learn: [
    { text: 'Freshness against an SLA', stepId: 'fresh' },
    { text: 'Volume against recent history', stepId: 'volume' },
    { text: 'Null rates and distributions', stepId: 'dist' },
    { text: 'Lineage to find who is affected', stepId: 'lineage' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'runs',
      metrics: { job: 'success', alerts: 0 },
      title: 'Before we start',
      body: 'Four daily loads, all green. Recall the gate:',
      quiz: [
        {
          prompt: 'A quality gate checks each batch against rules. What can it NOT see on its own?',
          choices: ['A null in a required column', 'That today has a third of yesterday’s rows', 'A duplicate key'],
          answer: 1,
          explain: 'Row-level rules see one batch. Volume and freshness need history and a clock: that is observability.',
        },
      ],
      progress: 0.12,
    },
    {
      id: 'fresh',
      short: 'Freshness',
      kind: 'technique',
      metrics: { job: 'success', alerts: 1 },
      metricFocus: ['alerts'],
      title: 'Freshness: did it land on time?',
      body: 'Compare the latest load time, or the max event time, with an SLA for the dataset. Late data is the failure stakeholders notice first.',
      code: {
        language: 'sql',
        title: 'Freshness check',
        source: `SELECT MAX(loaded_at) < now() - interval '1 hour' AS is_late
FROM fact_orders;`,
      },
      progress: 0.32,
    },
    {
      id: 'volume',
      short: 'Volume',
      kind: 'technique',
      metrics: { job: 'success', alerts: 2 },
      metricFocus: ['alerts'],
      title: 'Volume: compare with recent history',
      body: 'Compare today’s row count with a trailing average, per partition or per source. A drop of two thirds with a green job usually means an upstream filter or a partial extract.',
      progress: 0.5,
    },
    {
      id: 'dist',
      short: 'Distribution',
      kind: 'technique',
      metrics: { job: 'success', alerts: 3 },
      metricFocus: ['alerts'],
      title: 'Distribution: null rates and value ranges',
      body: 'Track the null rate, distinct count and range of key columns. A jump from 0.1% to 9.8% null email is a schema or source change that no row-level rule was written for.',
      progress: 0.68,
    },
    {
      id: 'lineage',
      short: 'Lineage',
      kind: 'concept',
      metrics: { job: 'success', alerts: 3 },
      callout: { kind: 'interview', text: '"First I check freshness and volume, then I use lineage to tell the owners downstream before they notice."' },
      title: 'Lineage: who to tell',
      body: 'Column or table lineage turns an alert into a list of affected dashboards, models and emails, with owners. Communicate before the stakeholder finds it.',
      progress: 0.85,
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'volume',
      metrics: { job: 'success', alerts: 3 },
      title: 'Check yourself',
      body: 'Pick before you look.',
      quiz: [
        {
          prompt: 'DAU fell 30% this morning and every job is green. First check?',
          choices: ['Rewrite the DAU query', 'Volume and freshness per source and platform', 'Restart the cluster'],
          answer: 1,
          explain: 'A drop with green jobs is usually missing input. Volume by source or platform localizes it fast.',
        },
      ],
      progress: 1,
    },
  ],
}

export const qualityLessons: LessonModule[] = [qualityObservability, qualityContracts]
