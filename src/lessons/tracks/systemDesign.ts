import { row } from '../../components/table/build'
import { tableVisual } from '../../components/table/tableVisual'
import type { TableFrame } from '../../components/table/types'
import type { LessonModule } from '../types'

/**
 * System design. 64% of interview reports in the study had a pipeline or
 * system design round, and the 2026 guides score cost and observability as
 * rubric lines of their own (research/sources/I07, I10).
 */

const ACCENT = 'var(--track-system-design)'

// ---------------------------------------------------------------------------
// 1. A framework for the round
// ---------------------------------------------------------------------------

const PHASES = ['Requirements', 'Estimate', 'Architecture', 'Deep dive', 'Operate']
const phases = (active: number) => ({
  id: 'phases',
  title: '45-minute round',
  columns: ['phase', 'minutes'],
  rows: PHASES.map((p, i) =>
    row(p, [p, ['5', '5', '15', '12', '8'][i]], { state: i === active ? 'hl' : i < active ? undefined : 'dim' }),
  ),
})

const frameworkFrames: Record<string, TableFrame> = {
  all: { tables: [phases(-1)], note: { text: 'Five phases. Most failed rounds skip the first two and the last one.' } },
  req: {
    tables: [
      phases(0),
      {
        id: 'q',
        title: 'clarifying questions',
        columns: ['ask', 'why it changes the design'],
        rows: [
          row('who', ['Who reads it, and how fresh?', 'Hourly dashboard vs per-second fraud check']),
          row('vol', ['How much data, how spiky?', 'One node vs a cluster; streaming vs batch']),
          row('late', ['Can events arrive late or twice?', 'Dedupe keys, watermarks, reprocessing']),
          row('slo', ['What is the SLA and the cost budget?', 'Sets how much redundancy you buy']),
        ],
      },
    ],
    arrows: ['ask'],
    note: { text: 'Write the answers down as requirements before naming a single tool.', tone: 'accent' },
  },
  est: {
    tables: [
      phases(1),
      {
        id: 'e',
        title: 'back of the envelope',
        columns: ['quantity', 'value'],
        rows: [
          row('dau', ['daily users', '20M']),
          row('ev', ['events per user per day', '50']),
          row('rate', ['events per second, average', '≈ 12K']),
          row('peak', ['peak (×3)', '≈ 35K/s'], { state: 'hl' }),
          row('size', ['bytes per event', '1 KB']),
          row('day', ['raw per day', '≈ 1 TB'], { state: 'hl' }),
        ],
      },
    ],
    arrows: ['size it'],
    note: { text: '1B events a day is about 12K per second. Peak, not average, sizes the system.' },
  },
  arch: {
    tables: [
      phases(2),
      {
        id: 'a',
        title: 'ingest → store → transform → serve',
        columns: ['stage', 'choice', 'trade-off'],
        rows: [
          row('ingest', ['ingest', 'Kafka topic, keyed by user', 'ordering per key, replay']),
          row('store', ['store', 'Iceberg bronze table', 'cheap, replayable raw copy']),
          row('xform', ['transform', 'Spark or dbt, incremental', 'idempotent MERGE by key']),
          row('serve', ['serve', 'warehouse mart + cache', 'fast reads, a second copy']),
        ],
      },
    ],
    arrows: ['draw'],
    note: { text: 'Name one trade-off per box. Tools come last.', tone: 'accent' },
  },
  deep: {
    tables: [
      phases(3),
      {
        id: 'd',
        title: 'deep dive the risky part',
        columns: ['risk', 'answer'],
        rows: [
          row('dup', ['duplicates from retries', 'event_id + MERGE, or dedupe in a window']),
          row('late', ['late events', 'watermark, then a daily correction job']),
          row('skew', ['one huge customer', 'salt the key, or split the hot partition']),
          row('schema', ['producer changes a field', 'contract + schema registry, fail fast']),
        ],
      },
    ],
    arrows: ['zoom in'],
  },
  ops: {
    tables: [
      phases(4),
      {
        id: 'o',
        title: 'run it',
        columns: ['concern', 'what you say'],
        rows: [
          row('obs', ['observability', 'freshness, volume, null-rate checks with alerts']),
          row('bf', ['backfill', 'idempotent jobs by partition, replay from bronze']),
          row('cost', ['cost', 'bytes scanned, cluster hours, storage tiers']),
          row('own', ['ownership', 'on-call, runbook, SLA per dataset']),
        ],
      },
    ],
    arrows: ['operate'],
    note: { text: 'Cost and observability are scored lines in 2026 rubrics. Say them unprompted.', tone: 'accent' },
  },
}

const designFramework: LessonModule = {
  id: 'design-framework',
  title: 'The data system design round: requirements, estimate, design, operate',
  summary: 'A five-phase plan for a 45-minute round: clarify, size it, draw ingest to serve with one trade-off per box, deep dive the risk, then cost and observability.',
  topicGroupId: 'system-design',
  level: 'basics',
  prereqs: ['pipe-idempotency', 'stream-batch-micro'],
  eyebrow: 'System design',
  durationMin: 6,
  accent: ACCENT,
  Visual: tableVisual(frameworkFrames, 'The five phases of a system design round, each filled in for a clickstream pipeline'),
  metrics: [
    { id: 'phase', label: 'Phase' },
    { id: 'min', label: 'Minutes used' },
  ],
  learn: [
    { text: 'Clarifying questions that change the design', stepId: 'req' },
    { text: 'Sizing with back-of-the-envelope numbers', stepId: 'est' },
    { text: 'Ingest, store, transform, serve with trade-offs', stepId: 'arch' },
    { text: 'Deep dive and operate: duplicates, late data, cost', stepId: 'ops' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'all',
      metrics: { phase: null, min: 0 },
      title: 'Before we start',
      body: 'A 45-minute design round, split into five phases. One thing first, from the pipelines track.',
      quiz: [
        {
          prompt: 'A daily job is retried after a crash. What makes the rerun safe?',
          choices: ['Appending again', 'Overwriting the partition or MERGE by key', 'Running it twice as fast'],
          answer: 1,
          explain: 'Idempotent writes, partition overwrite or MERGE on a key, make a rerun give the same result.',
        },
      ],
      progress: 0.1,
    },
    {
      id: 'req',
      short: 'Requirements',
      kind: 'technique',
      metrics: { phase: 'Requirements', min: 5 },
      callout: { kind: 'interview', text: '"Before I design, can I ask who consumes this and how fresh it needs to be?"' },
      title: 'Requirements: four questions that change the design',
      body: 'Freshness, volume, correctness under late or duplicate data, and the SLA and budget. Each answer removes options. A design that starts with "we use Kafka" before these answers loses points even if it is right.',
      progress: 0.25,
    },
    {
      id: 'est',
      short: 'Estimate',
      kind: 'technique',
      metrics: { phase: 'Estimate', min: 10 },
      title: 'Estimate: size it with round numbers',
      body: '20M users × 50 events is 1B events a day. Divide by 86,400 for about 12K per second, then plan for peak. At 1 KB each that is about 1 TB a day raw. Those two numbers decide streaming versus batch and one node versus a cluster.',
      progress: 0.42,
    },
    {
      id: 'arch',
      short: 'Architecture',
      kind: 'concept',
      metrics: { phase: 'Architecture', min: 25 },
      metricFocus: ['phase'],
      title: 'Architecture: ingest, store, transform, serve',
      body: 'Draw four boxes and say one trade-off for each. Keep a raw, replayable copy (bronze) so any bug can be fixed by reprocessing. Make the transform idempotent so retries and backfills are safe.',
      progress: 0.6,
    },
    {
      id: 'deep',
      short: 'Deep dive',
      kind: 'pitfall',
      metrics: { phase: 'Deep dive', min: 37 },
      title: 'Deep dive: the failure modes they will push on',
      body: 'Expect follow-ups on duplicates, late events, a hot key, and a producer changing the schema. Have one concrete answer each. This is where seniority shows: name the mechanism, not just the tool.',
      progress: 0.76,
    },
    {
      id: 'ops',
      short: 'Operate',
      kind: 'interview',
      metrics: { phase: 'Operate', min: 45 },
      title: 'Operate: observability, backfills, cost, ownership',
      body: 'Close with how you would run it: checks and alerts, how a backfill works, what drives cost, and who is on call. The 2026 rubrics score cost reasoning and observability as their own lines.',
      progress: 0.9,
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'ops',
      metrics: { phase: 'Operate', min: 45 },
      title: 'Check yourself',
      body: 'Two prompts in the style of the round.',
      quiz: [
        {
          prompt: 'Minute 2 of the round. Best opening?',
          choices: ['Draw Kafka, Spark and Snowflake', 'Ask about consumers, freshness, volume and SLA', 'Start writing the Spark job'],
          answer: 1,
          explain: 'Requirements first. Tools that do not follow from stated requirements read as pattern matching.',
        },
        {
          prompt: '1B events a day is roughly how many per second on average?',
          choices: ['1,200', '12,000', '120,000'],
          answer: 1,
          explain: '10^9 / 86,400 ≈ 11,600. Then multiply for the peak.',
        },
      ],
      progress: 1,
    },
  ],
}

// ---------------------------------------------------------------------------
// 2. Design a clickstream / DAU pipeline
// ---------------------------------------------------------------------------

const csFrames: Record<string, TableFrame> = {
  ask: {
    tables: [
      {
        id: 'req',
        title: 'the ask',
        columns: ['requirement', 'value'],
        rows: [
          row('m', ['metric', 'DAU and CTR per country']),
          row('f', ['freshness', 'dashboard within 15 min; finance number daily']),
          row('v', ['volume', '1B events/day, peak 35K/s']),
          row('q', ['quality', 'at-least-once delivery, events up to 2 days late']),
        ],
      },
    ],
    note: { text: 'Two consumers with two freshness needs: a hint that one pipeline will not fit both.' },
  },
  stream: {
    tables: [
      {
        id: 'flow',
        title: 'fast path',
        columns: ['step', 'detail'],
        rows: [
          row('k', ['Kafka: clicks', 'key = user_id, 7-day retention'], { state: 'new' }),
          row('s', ['stream job', 'dedupe on event_id within the watermark'], { state: 'new' }),
          row('w', ['5-min windows', 'event time, 2-hour watermark'], { state: 'new' }),
          row('o', ['serving table', 'approx DAU per country, upserted'], { state: 'new' }),
        ],
      },
    ],
    note: { text: 'Fresh, approximately right: good for the dashboard.', tone: 'accent' },
  },
  batch: {
    tables: [
      {
        id: 'flow',
        title: 'fast path',
        columns: ['step', 'detail'],
        rows: [row('k', ['Kafka: clicks', 'key = user_id']), row('s', ['stream job', 'dedupe']), row('w', ['5-min windows', 'watermark']), row('o', ['serving table', 'approx DAU'])],
      },
      {
        id: 'b',
        title: 'correct path',
        columns: ['step', 'detail'],
        rows: [
          row('br', ['bronze', 'every raw event, partitioned by event date'], { state: 'new' }),
          row('si', ['silver', 'deduped on event_id, typed'], { state: 'new' }),
          row('go', ['gold fact_daily_activity', 'grain: user × day; MERGE by key'], { state: 'new' }),
          row('re', ['daily rerun', 'recompute the last 3 days for late events'], { state: 'new' }),
        ],
      },
    ],
    arrows: ['same events'],
    note: { text: 'Both paths read the same topic. The daily job is the number of record.', tone: 'accent' },
  },
  model: {
    tables: [
      {
        id: 'fact',
        title: 'fact_daily_activity (grain: user × day)',
        columns: ['date', 'user_id', 'country', 'views', 'clicks'],
        rows: [row('1', ['2026-03-01', 'u1', 'US', 12, 2]), row('2', ['2026-03-01', 'u2', 'DE', 3, 0]), row('3', ['2026-03-01', 'u3', 'US', 5, 1])],
      },
      {
        id: 'mart',
        title: 'DAU and CTR per country',
        columns: ['date', 'country', 'dau', 'ctr'],
        rows: [row('us', ['2026-03-01', 'US', 2, '17.6%'], { state: 'new' }), row('de', ['2026-03-01', 'DE', 1, '0.0%'], { state: 'new' })],
      },
    ],
    arrows: ['GROUP BY date, country'],
    note: { text: 'DAU is COUNT(DISTINCT user_id) at the user×day grain: no double counting by design.' },
  },
  fail: {
    tables: [
      {
        id: 'f',
        title: 'failure modes',
        columns: ['what breaks', 'what you built for it'],
        rows: [
          row('dup', ['producer retries', 'event_id dedupe in stream and silver']),
          row('late', ['events 2 days late', 'daily rerun of the last 3 partitions']),
          row('bf', ['a bug in silver logic', 'backfill from bronze, idempotent MERGE']),
          row('drop', ['DAU drops 30% at 9am', 'volume check per platform pages on-call'], { state: 'hl' }),
        ],
      },
    ],
    note: { text: 'Each failure mode maps to a part of the design you already drew.', tone: 'accent' },
  },
}

const designClickstream: LessonModule = {
  id: 'design-clickstream',
  title: 'Design a clickstream pipeline for DAU and CTR',
  summary: 'The most common DE design prompt: events to a daily-active and click-through metric, with a fast path, a correct path, a user-by-day fact and failure modes.',
  topicGroupId: 'system-design',
  level: 'mechanics',
  prereqs: ['design-framework', 'stream-watermarks', 'model-grain'],
  eyebrow: 'System design',
  durationMin: 6,
  accent: ACCENT,
  Visual: tableVisual(csFrames, 'Click events flowing through a streaming path and a daily batch path into a DAU and CTR mart'),
  metrics: [
    { id: 'fresh', label: 'Freshness' },
    { id: 'exact', label: 'Exact?' },
  ],
  learn: [
    { text: 'Split freshness needs into two paths', stepId: 'stream' },
    { text: 'A replayable bronze and a daily correction', stepId: 'batch' },
    { text: 'Model the fact at user × day', stepId: 'model' },
    { text: 'Map failure modes to the design', stepId: 'fail' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'ask',
      metrics: { fresh: null, exact: null },
      title: 'Before we start',
      body: 'The prompt: daily active users and click-through rate per country. From the streaming track:',
      quiz: [
        {
          prompt: 'What does a watermark of 2 hours let a stream job do?',
          choices: ['Drop all events older than 2 hours of wall-clock time', 'Close a window once event time passes its end plus 2 hours', 'Process events in arrival order'],
          answer: 1,
          explain: 'The watermark trails the max event time seen; a window closes, and its state is freed, once the watermark passes its end.',
        },
      ],
      progress: 0.1,
    },
    {
      id: 'stream',
      short: 'Fast path',
      kind: 'technique',
      metrics: { fresh: '5 min', exact: 'approx' },
      metricFocus: ['fresh'],
      title: 'Fast path: a stream job for the 15-minute dashboard',
      body: 'Read the topic, dedupe on event_id inside the watermark, and count in 5-minute event-time windows. Write to a small serving table. It is fresh and close, not the number finance signs off.',
      progress: 0.3,
    },
    {
      id: 'batch',
      short: 'Correct path',
      kind: 'technique',
      metrics: { fresh: 'daily', exact: 'yes' },
      metricFocus: ['exact'],
      callout: { kind: 'key', text: 'Keep raw events in bronze. Any bug, late data or new metric becomes a replay, not a re-ingest.' },
      title: 'Correct path: bronze, silver, gold and a daily rerun',
      body: 'Land every raw event in bronze by event date. Silver dedupes and types. Gold is a fact at user × day, written with MERGE so reruns are safe. A daily job recomputes the last three days to absorb late events.',
      progress: 0.5,
    },
    {
      id: 'model',
      short: 'Model',
      kind: 'concept',
      metrics: { fresh: 'daily', exact: 'yes' },
      title: 'Model: one row per user per day',
      body: 'At user × day, DAU is a COUNT(DISTINCT user_id) and CTR is SUM(clicks) / SUM(views), with no fan-out. Say the grain out loud; interviewers ask for it.',
      code: {
        language: 'sql',
        title: 'The mart from the fact',
        source: `SELECT date, country,
       COUNT(DISTINCT user_id)              AS dau,
       SUM(clicks)::numeric / NULLIF(SUM(views), 0) AS ctr
FROM fact_daily_activity
GROUP BY date, country;`,
        highlight: [2, 3],
      },
      progress: 0.7,
    },
    {
      id: 'fail',
      short: 'Failure modes',
      kind: 'interview',
      metrics: { fresh: 'daily', exact: 'yes' },
      title: 'Failure modes, each answered by the design',
      body: 'Retries, late events, a logic bug and a sudden metric drop. Point at the box that handles each. The metric drop is also the classic follow-up: check volume by platform and app version before you trust the dip.',
      progress: 0.86,
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'fail',
      metrics: { fresh: 'daily', exact: 'yes' },
      title: 'Check yourself',
      body: 'Pick before you look.',
      quiz: [
        {
          prompt: 'Why keep a daily batch job when you already have a stream?',
          choices: ['Batch is always cheaper', 'It produces the exact, late-data-complete number and makes backfills easy', 'Streams cannot count'],
          answer: 1,
          explain: 'The stream closes windows at the watermark; the daily rerun catches what arrived later and is the number of record.',
        },
        {
          prompt: 'At what grain should the fact table be for DAU?',
          choices: ['One row per event', 'One row per user per day', 'One row per country per day'],
          answer: 1,
          explain: 'User × day keeps DAU a distinct count with no double counting and still rolls up to any country.',
        },
      ],
      progress: 1,
    },
  ],
}

// ---------------------------------------------------------------------------
// 3. Cost
// ---------------------------------------------------------------------------

const costFrames: Record<string, TableFrame> = {
  bill: {
    tables: [
      {
        id: 'b',
        title: 'monthly bill',
        columns: ['line', 'cost'],
        rows: [row('c', ['compute (warehouse + Spark)', '$41,000']), row('s', ['storage', '$3,000']), row('n', ['network egress', '$1,500'])],
      },
    ],
    note: { text: 'Compute is almost always the line to attack. Storage is cheap; scanning it is not.' },
  },
  scan: {
    tables: [
      {
        id: 'q',
        title: 'one dashboard query',
        columns: ['version', 'bytes scanned', 'cost per run'],
        rows: [
          row('a', ['SELECT * over all days', '4 TB', '$20'], { state: 'danger' }),
          row('b', ['3 columns, all days', '300 GB', '$1.50']),
          row('c', ['3 columns, last 7 days (pruned)', '6 GB', '$0.03'], { state: 'new' }),
        ],
      },
    ],
    note: { text: 'Columnar formats skip columns; partitions skip days. Bytes scanned is the bill.', tone: 'accent' },
  },
  size: {
    tables: [
      {
        id: 'w',
        title: 'warehouse sizing',
        columns: ['setting', 'before', 'after'],
        rows: [
          row('s', ['size', 'XL, always on', 'M']),
          row('a', ['auto-suspend', 'never', '60 s'], { state: 'new' }),
          row('i', ['incremental models', 'full rebuild nightly', 'MERGE last 3 days'], { state: 'new' }),
          row('c', ['monthly compute', '$41,000', '$12,500'], { state: 'new' }),
        ],
      },
    ],
    note: { text: 'Idle time and full rebuilds are the usual waste.' },
  },
  stream: {
    tables: [
      {
        id: 'sb',
        title: 'same metric, two ways',
        columns: ['design', 'freshness', 'cost per day'],
        rows: [row('s', ['always-on stream cluster', '1 min', '$500']), row('b', ['hourly micro-batch', '60 min', '$40'], { state: 'new' }), row('d', ['daily batch', '24 h', '$5'])],
      },
    ],
    note: { text: 'Ask what freshness is worth. Most dashboards are fine at an hour.', tone: 'accent' },
  },
}

const costReasoning: LessonModule = {
  id: 'cost-reasoning',
  title: 'Cost: bytes scanned, idle compute, and what freshness is worth',
  summary: 'Where a data bill comes from and the three levers that cut it: scan less (columns, partitions), stop idling (sizing, auto-suspend, incremental), and buy only the freshness you need.',
  topicGroupId: 'system-design',
  level: 'optimize',
  prereqs: ['design-framework', 'storage-partitioning'],
  eyebrow: 'System design',
  durationMin: 4,
  accent: ACCENT,
  Visual: tableVisual(costFrames, 'A monthly data bill, then a query pruned, a warehouse resized, and streaming compared with batch'),
  metrics: [{ id: 'cost', label: 'Monthly compute' }],
  learn: [
    { text: 'Bytes scanned drive query cost', stepId: 'scan' },
    { text: 'Sizing, auto-suspend and incremental models', stepId: 'size' },
    { text: 'Price freshness before choosing streaming', stepId: 'stream' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'bill',
      metrics: { cost: '$41,000' },
      title: 'Before we start',
      body: 'A team’s monthly bill. From the storage track:',
      quiz: [
        {
          prompt: 'A query filters on event_date and the table is partitioned by event_date. What happens?',
          choices: ['Every file is read and filtered', 'Partitions outside the filter are skipped', 'The query fails'],
          answer: 1,
          explain: 'Partition pruning skips the folders the filter rules out, so far fewer bytes are scanned.',
        },
      ],
      progress: 0.15,
    },
    {
      id: 'scan',
      short: 'Scan less',
      kind: 'technique',
      metrics: { cost: '$41,000' },
      callout: { kind: 'key', text: 'On a pay-per-scan engine, SELECT * over all history is the most expensive line you can write.' },
      title: 'Scan less: columns and partitions',
      body: 'The same dashboard query costs $20 or 3 cents. Select only the columns you need, filter on the partition column, and make sure the filter is on the raw column so pruning still works.',
      progress: 0.4,
    },
    {
      id: 'size',
      short: 'Stop idling',
      kind: 'technique',
      metrics: { cost: '$12,500' },
      metricFocus: ['cost'],
      title: 'Stop paying for idle and for full rebuilds',
      body: 'An always-on warehouse bills while nobody queries it. Right-size it, suspend after a minute, and make nightly models incremental so they touch three days, not three years.',
      progress: 0.65,
    },
    {
      id: 'stream',
      short: 'Freshness',
      kind: 'interview',
      metrics: { cost: '$12,500' },
      title: 'Freshness has a price',
      body: 'An always-on stream can cost 100 times a daily batch. In a design round, ask what decision the freshness serves. If a person reads it once an hour, an hourly micro-batch is the honest answer.',
      progress: 0.85,
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'stream',
      metrics: { cost: '$12,500' },
      callout: { kind: 'interview', text: 'Put a number on it: "$500 a day for one-minute freshness, or $40 for hourly. Which does the business need?"' },
      title: 'Check yourself',
      body: 'Pick before you look.',
      quiz: [
        {
          prompt: 'A BigQuery bill doubled after a new dashboard. First thing to check?',
          choices: ['Storage growth', 'Bytes scanned by the dashboard queries and whether they prune', 'Network egress'],
          answer: 1,
          explain: 'On-demand engines bill by bytes scanned. Unpruned SELECT * dashboards are the usual cause.',
        },
        {
          prompt: 'Stakeholder asks for real-time. Best response?',
          choices: ['Build Flink right away', 'Ask what decision it drives and price the options', 'Say no'],
          answer: 1,
          explain: 'Tie freshness to the decision and cost, then choose. That is the trade-off the round scores.',
        },
      ],
      progress: 1,
    },
  ],
}

export const systemDesignLessons: LessonModule[] = [designFramework, designClickstream, costReasoning]
