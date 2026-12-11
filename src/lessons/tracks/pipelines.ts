import { CdcMergeVisual } from '../cdc-merge/CdcMergeVisual'
import { MedallionVisual } from '../medallion-flow/Visual'
import type { LessonMetric, LessonModule } from '../types'
import { pipelineCoreLessons as core } from './pipelinesCore'

const CDC_METRICS: LessonMetric[] = [
  { id: 'events', label: 'Events applied' },
  { id: 'versions', label: 'Versions stored' },
  { id: 'current', label: 'Current rows' },
  { id: 'closed', label: 'Closed versions' },
]

const cdcBasics: LessonModule = {
  id: 'cdc-basics',
  title: 'CDC: read the changelog',
  summary: 'Instead of re-reading a table, read the database’s log of inserts, updates and deletes in commit order.',
  topicGroupId: 'pipelines',
  level: 'basics',
  eyebrow: 'Pipelines',
  durationMin: 3,
  accent: 'var(--teal)',
  Visual: CdcMergeVisual,
  metrics: CDC_METRICS,
  learn: [
    { text: 'Full, incremental and CDC loads', stepId: 'refresh' },
    { text: 'What a change event carries', stepId: 'event' },
    { text: 'How lakehouse tables emit changes too', stepId: 'deeper' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'listen',
      metrics: { events: 0, versions: 0, current: 0, closed: 0 },
      title: 'Before we start',
      body: 'A common incremental load reads rows WHERE updated_at > the last run. Answer from what you already know.',
      quiz: [
        {
          prompt: 'What does an updated_at incremental load miss?',
          choices: ['New rows', 'Hard deletes, and updates that do not touch updated_at', 'Nothing'],
          answer: 1,
          explain: 'A deleted row is not there to select. A change that skips updated_at looks unchanged.',
        },
      ],
      progress: 0.1,
    },
    {
      id: 'refresh',
      short: 'Three loads',
      kind: 'concept',
      scene: 'listen',
      metrics: { events: 0, versions: 0, current: 0, closed: 0 },
      callout: {
        kind: 'key',
        text: 'Full load: copy everything. Incremental: query rows changed since a watermark. CDC: read the database’s own change log.',
      },
      title: 'Three ways to keep a copy in sync',
      body: 'Log-based CDC reads the write-ahead log (Postgres) or binlog (MySQL), the same log the database uses for replication. Every committed insert, update and delete arrives, in order, with little load on the source.',
      progress: 0.3,
    },
    {
      id: 'event',
      short: 'An event',
      kind: 'concept',
      scene: 'insert',
      metrics: { events: 1, versions: 1, current: 1, closed: 0 },
      metricFocus: ['events'],
      callout: { kind: 'key', text: 'Each event says what happened (op), the row before and after, and where it sits in the log (LSN).' },
      title: 'Each change becomes an event',
      body: 'The insert of customer 9 arrives as one event and lands in the dimension. The two updates behind it wait their turn, because order matters.',
      progress: 0.55,
      code: {
        language: 'text',
        title: 'A Debezium-style change event',
        source: `{
  "op": "u",
  "before": { "customer_id": 9, "plan": "basic" },
  "after":  { "customer_id": 9, "plan": "pro" },
  "source": { "lsn": 2418823, "table": "customers" },
  "ts_ms": 1773312000000
}`,
        highlight: [2, 5],
      },
    },
    {
      id: 'deeper',
      short: 'Lake CDC',
      kind: 'technique',
      scene: 'lake',
      metrics: { events: 1, versions: 1, current: 1, closed: 0 },
      callout: {
        kind: 'notice',
        text: 'Iceberg v3 (GA across major engines in 2026) stores a row id and last-updated sequence number per row, so downstream jobs can read changes without diffing snapshots.',
      },
      title: 'Lakehouse tables can emit changes too',
      body: 'CDC is not only for source databases. Delta’s change data feed and Iceberg’s changelog views let a silver table tell gold exactly which rows changed.',
      progress: 0.8,
      code: {
        language: 'sql',
        title: 'Read row changes from a Delta table',
        source: `SELECT *
FROM table_changes('silver.customers', 42)
WHERE _change_type IN ('insert', 'update_postimage', 'delete');`,
      },
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'insert',
      metrics: { events: 1, versions: 1, current: 1, closed: 0 },
      callout: { kind: 'interview', text: '"Log-based CDC captures every commit, deletes included, in order, without querying the source tables."' },
      title: 'Check yourself',
      body: 'Two questions. Pick before you look.',
      quiz: [
        {
          prompt: 'Why apply CDC events in log order (LSN), not by timestamp?',
          choices: ['It is faster', 'Two changes can share a timestamp; the log order is the commit order', 'Timestamps are optional'],
          answer: 1,
          explain: 'The log sequence number is the true commit order. Timestamps can tie or drift.',
        },
        {
          prompt: 'Which open-source tool is the usual answer for log-based CDC into Kafka?',
          choices: ['Debezium', 'dbt', 'Airflow'],
          answer: 0,
          explain: 'Debezium reads Postgres, MySQL and other logs and writes change events to Kafka topics.',
        },
      ],
      progress: 1,
    },
  ],
}

const cdcMerge: LessonModule = {
  id: 'cdc-apply-merge',
  title: 'Applying CDC with MERGE',
  summary: 'Turn a batch of change events into a Type 2 dimension with one atomic MERGE, safely rerunnable.',
  topicGroupId: 'pipelines',
  level: 'mechanics',
  prereqs: ['cdc-basics', 'model-scd-types', 'sql-ranking-ties'],
  eyebrow: 'Pipelines',
  durationMin: 4,
  accent: 'var(--teal)',
  Visual: CdcMergeVisual,
  metrics: CDC_METRICS,
  learn: [
    { text: 'What MERGE does in one statement', stepId: 'refresh' },
    { text: 'Closing the current version', stepId: 'close' },
    { text: 'Opening the new version', stepId: 'open' },
    { text: 'Dedupe, deletes and reruns', stepId: 'deeper' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'insert',
      metrics: { events: 1, versions: 1, current: 1, closed: 0 },
      title: 'Before we start',
      body: 'This lesson builds on CDC basics and SCD Type 1 versus Type 2. Answer from memory.',
      quiz: [
        {
          prompt: 'In a Type 2 dimension, one tracked change produces how many writes?',
          choices: ['One update', 'Two: close the current row, insert a new one', 'One delete'],
          answer: 1,
          explain: 'The old version gets valid_to and is_current = false, and a new current version is inserted.',
        },
      ],
      progress: 0.08,
    },
    {
      id: 'refresh',
      short: 'MERGE',
      kind: 'concept',
      scene: 'insert',
      metrics: { events: 1, versions: 1, current: 1, closed: 0 },
      callout: { kind: 'key', text: 'MERGE matches source rows to target rows on a key, then updates, inserts or deletes, all in one transaction.' },
      title: 'MERGE is upsert plus delete in one statement',
      body: 'The target is dim_customer. The source is the batch of changes. Because it is one transaction, a failed run leaves the table as it was.',
      progress: 0.22,
    },
    {
      id: 'close',
      short: 'Close',
      kind: 'technique',
      scene: 'update-plan',
      metrics: { events: 2, versions: 2, current: 1, closed: 1 },
      metricFocus: ['closed'],
      callout: { kind: 'notice', text: 'Match only the current row (AND d.is_current), or you would close versions that are already closed.' },
      title: 'Close the current version',
      body: 'The plan change matches row 101, which is current. MERGE sets valid_to and is_current = false on it.',
      progress: 0.42,
      code: {
        language: 'sql',
        title: 'Close the current row when a tracked attribute changes',
        source: `MERGE INTO dim_customer AS d
USING changes AS c
  ON d.customer_id = c.customer_id
 AND d.is_current
WHEN MATCHED AND d.plan <> c.plan THEN
  UPDATE SET
    is_current = false,
    valid_to = c.changed_at`,
        highlight: [4, 5],
      },
    },
    {
      id: 'open',
      short: 'Open',
      kind: 'result',
      scene: 'update-region',
      metrics: { events: 3, versions: 3, current: 1, closed: 2 },
      metricFocus: ['versions'],
      callout: { kind: 'key', text: 'Current rows stay at 1 per customer. Closed versions keep growing, and that is the history.' },
      title: 'Open the new current version',
      body: 'MERGE can only touch a matched row once, so the new pro version goes in with a separate INSERT. Run both in one transaction so readers never see a customer with no current row.',
      progress: 0.62,
      code: {
        language: 'sql',
        title: 'Insert the new current version',
        source: `INSERT INTO dim_customer
  (customer_sk, customer_id, plan, region,
   valid_from, valid_to, is_current)
SELECT next_sk(), customer_id, plan, region,
       changed_at, NULL, true
FROM changes;`,
      },
    },
    {
      id: 'deeper',
      short: 'Safe reruns',
      kind: 'pitfall',
      scene: 'dedupe',
      metrics: { events: 3, versions: 3, current: 1, closed: 2 },
      callout: {
        kind: 'pitfall',
        text: 'Two events for one key in a batch make MERGE fail ("multiple source rows matched"). Keep the latest per key first.',
      },
      title: 'Dedupe the batch, handle deletes, rerun safely',
      body: 'Keep the latest event per customer with ROW_NUMBER ordered by LSN. Turn a delete into a close, not a hard delete. Because a rerun matches nothing new, the job is idempotent.',
      progress: 0.82,
      code: {
        language: 'sql',
        title: 'Latest change per key, from the ranking lesson',
        source: `SELECT *
FROM raw_changes
QUALIFY ROW_NUMBER() OVER (
  PARTITION BY customer_id
  ORDER BY lsn DESC
) = 1;`,
        highlight: [3, 4, 5, 6],
      },
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'update-region',
      metrics: { events: 3, versions: 3, current: 1, closed: 2 },
      callout: { kind: 'interview', text: '"Dedupe to the latest event per key by LSN, close the current row, insert the new one, and the job is safe to rerun."' },
      title: 'Check yourself',
      body: 'Two questions. Pick before you look.',
      quiz: [
        {
          prompt: 'Your MERGE fails with "multiple source rows matched". What do you do?',
          choices: ['Retry', 'Keep only the latest change per key before the MERGE', 'Switch to INSERT'],
          answer: 1,
          explain: 'Deduplicate the source with ROW_NUMBER over the key, ordered by LSN, and keep row 1.',
        },
        {
          prompt: 'Why is MERGE safer than INSERT for a rerun of the same batch?',
          choices: ['It is faster', 'Rows already applied match and are skipped, so nothing doubles', 'It locks the table'],
          answer: 1,
          explain: 'An append would insert the batch twice. A keyed MERGE gives the same result however many times it runs.',
        },
      ],
      progress: 1,
    },
  ],
}

const MED_METRICS: LessonMetric[] = [
  { id: 'in', label: 'Rows landed' },
  { id: 'typed', label: 'Rows typed' },
  { id: 'passed', label: 'Passed gate' },
  { id: 'held', label: 'Held back' },
  { id: 'rev', label: 'Gold revenue' },
]

const medallion: LessonModule = {
  id: 'medallion-layers',
  title: 'Medallion layers',
  summary: 'Raw in bronze, cleaned in silver, served in gold. Each layer has one job.',
  topicGroupId: 'pipelines',
  level: 'basics',
  eyebrow: 'Pipelines',
  durationMin: 3,
  accent: 'var(--copper)',
  Visual: MedallionVisual,
  metrics: MED_METRICS,
  learn: [
    { text: 'Why bronze keeps the raw file untouched', stepId: 'bronze' },
    { text: 'What silver adds: types and dedupe', stepId: 'silver' },
    { text: 'What gold serves', stepId: 'gold' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'bronze',
      metrics: { in: 4, typed: null, passed: null, held: null, rev: null },
      title: 'Before we start',
      body: 'Four raw order rows just landed as JSON strings. Answer from what you already know.',
      quiz: [
        {
          prompt: 'A transform had a bug for a week. What lets you rebuild the right numbers?',
          choices: ['The dashboard cache', 'An untouched copy of the raw input', 'The job logs'],
          answer: 1,
          explain: 'If you kept the raw data as received, you can fix the code and replay it.',
        },
      ],
      progress: 0.1,
    },
    {
      id: 'bronze',
      short: 'Bronze',
      kind: 'concept',
      metrics: { in: 4, typed: null, passed: null, held: null, rev: null },
      metricFocus: ['in'],
      callout: { kind: 'key', text: 'Bronze is append-only and as received. Add load metadata, like file name and load time, and nothing else.' },
      title: 'Bronze keeps the raw data',
      body: 'Land the file as it came. Do not cast, dedupe or drop rows here. Order 100 is in twice, and that is fine for now.',
      progress: 0.3,
    },
    {
      id: 'silver',
      short: 'Silver',
      kind: 'technique',
      metrics: { in: 4, typed: 3, passed: null, held: null, rev: null },
      metricFocus: ['typed'],
      callout: { kind: 'key', text: 'Silver is cleaned and conformed: real types, one row per key, consistent names.' },
      title: 'Silver cleans and conforms',
      body: 'Cast amount to a decimal and drop the duplicate order 100. Four raw rows become three typed rows.',
      progress: 0.55,
      code: {
        language: 'python',
        title: 'Cast and dedupe',
        source: `from pyspark.sql.functions import col

silver = (
    bronze.withColumn("amount", col("amount").cast("decimal(12,2)"))
    .dropDuplicates(["order_id"])
)`,
      },
    },
    {
      id: 'gold',
      short: 'Gold',
      kind: 'result',
      metrics: { in: 4, typed: 3, passed: 2, held: 1, rev: 60 },
      metricFocus: ['rev'],
      callout: { kind: 'notice', text: 'Between silver and gold sits a gate that held one bad row back. That is the next lesson.' },
      title: 'Gold is the number someone queries',
      body: 'Gold is shaped for one use: here, revenue per day. It is aggregated, named for the business, and the only layer a dashboard should read.',
      progress: 0.8,
      code: {
        language: 'sql',
        title: 'A gold table',
        source: `CREATE TABLE gold.daily_revenue AS
SELECT order_date, SUM(amount) AS revenue
FROM silver.orders
GROUP BY order_date;`,
      },
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'gold',
      metrics: { in: 4, typed: 3, passed: 2, held: 1, rev: 60 },
      callout: { kind: 'interview', text: '"Bronze is raw and replayable, silver is clean and conformed, gold is shaped for one consumer."' },
      title: 'Check yourself',
      body: 'Two questions. Pick before you look.',
      quiz: [
        {
          prompt: 'Where do you drop duplicate orders?',
          choices: ['Bronze', 'Silver', 'Gold'],
          answer: 1,
          explain: 'Bronze stays as received. Silver is the first cleaned layer.',
        },
        {
          prompt: 'Yesterday’s revenue looks wrong. Which layer do you check first?',
          choices: ['Gold, then silver, then bronze, until the number is right', 'Only bronze', 'Only the dashboard'],
          answer: 0,
          explain: 'Walk back layer by layer. The first layer where the number is right tells you which step broke it.',
        },
      ],
      progress: 1,
    },
  ],
}

const qualityGate: LessonModule = {
  id: 'quality-gate',
  title: 'A quality gate that fails the job',
  summary: 'Check rows before they reach gold. Hold bad ones back and keep serving yesterday’s numbers.',
  topicGroupId: 'pipelines',
  level: 'mechanics',
  prereqs: ['medallion-layers'],
  eyebrow: 'Pipelines',
  durationMin: 3,
  accent: 'var(--copper)',
  Visual: MedallionVisual,
  metrics: MED_METRICS,
  learn: [
    { text: 'The kinds of data check', stepId: 'refresh' },
    { text: 'How a gate stops bad rows', stepId: 'gate' },
    { text: 'Tests in dbt, and write-audit-publish', stepId: 'deeper' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'silver',
      metrics: { in: 4, typed: 3, passed: null, held: null, rev: null },
      title: 'Before we start',
      body: 'This lesson builds on Medallion layers. Answer from memory.',
      quiz: [
        {
          prompt: 'Which layer is the first where a row has real types?',
          choices: ['Bronze', 'Silver', 'Gold'],
          answer: 1,
          explain: 'Silver casts the raw strings. A check like amount >= 0 needs a number, so silver is where checks start.',
        },
      ],
      progress: 0.1,
    },
    {
      id: 'refresh',
      short: 'Checks',
      kind: 'concept',
      scene: 'silver',
      metrics: { in: 4, typed: 3, passed: null, held: null, rev: null },
      callout: {
        kind: 'key',
        text: 'Common checks: not null, unique, accepted values or ranges, referential integrity, freshness, and row-count volume.',
      },
      title: 'A check is an assertion about the data',
      body: 'Code tests check logic. Data checks check today’s rows. Silver has one row with a null order id and an amount of -5. Two simple rules will catch it.',
      progress: 0.3,
    },
    {
      id: 'gate',
      short: 'Gate',
      kind: 'technique',
      metrics: { in: 4, typed: 3, passed: 2, held: 1, rev: null },
      metricFocus: ['held'],
      callout: { kind: 'pitfall', text: 'A null key or negative amount that reaches gold becomes a wrong number on someone’s dashboard.' },
      title: 'The gate stops the hop',
      body: 'The bad row moves to quarantine, kept for debugging rather than deleted. If the failure is serious, the job stops and gold is not updated.',
      progress: 0.5,
      code: {
        language: 'python',
        title: 'Fail the job instead of serving bad rows',
        source: `bad = silver.filter(col("order_id").isNull() | (col("amount") < 0))
if bad.count() > 0:
    raise ValueError(f"quality gate failed: {bad.count()} rows")`,
      },
    },
    {
      id: 'gold',
      short: 'Serve',
      kind: 'result',
      metrics: { in: 4, typed: 3, passed: 2, held: 1, rev: 60 },
      metricFocus: ['rev'],
      callout: { kind: 'interview', text: 'Say what happens on failure: stop the hop, alert, quarantine the rows, and keep serving yesterday’s gold.' },
      title: 'Gold sums only what passed',
      body: 'Revenue is 20 + 40 = 60. The bad row is not in it. A stale but correct number is better than a fresh wrong one.',
      progress: 0.68,
    },
    {
      id: 'deeper',
      short: 'In practice',
      kind: 'technique',
      scene: 'audit',
      metrics: { in: 4, typed: 3, passed: 2, held: 1, rev: 60 },
      callout: {
        kind: 'notice',
        text: 'Write-audit-publish: write to an Iceberg branch or staging table, run the checks there, and publish only if they pass.',
      },
      title: 'Declare checks next to the model',
      body: 'In dbt, tests live in YAML beside the model and run with dbt build, which stops downstream models when a test fails. Data contracts push the same rules to the producing team.',
      progress: 0.85,
      code: {
        language: 'text',
        title: 'models/silver/orders.yml (dbt)',
        source: `models:
  - name: silver_orders
    columns:
      - name: order_id
        data_tests: [not_null, unique]
      - name: amount
        data_tests:
          - dbt_utils.accepted_range:
              min_value: 0`,
        highlight: [5, 8, 9],
      },
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'gold',
      metrics: { in: 4, typed: 3, passed: 2, held: 1, rev: 60 },
      callout: { kind: 'interview', text: '"Checks run before publish. On failure I stop, alert, quarantine, and gold keeps yesterday’s correct numbers."' },
      title: 'Check yourself',
      body: 'Two questions. Pick before you look.',
      quiz: [
        {
          prompt: 'Today’s load has 40% fewer rows than usual but every row is valid. Which check catches it?',
          choices: ['not_null', 'A volume (row count) check', 'unique'],
          answer: 1,
          explain: 'Row-level checks pass. A volume check against recent days flags the missing data.',
        },
        {
          prompt: 'Why quarantine bad rows instead of deleting them?',
          choices: ['Storage is cheap', 'So you can debug the source and replay them once fixed', 'Compliance only'],
          answer: 1,
          explain: 'Held rows show what went wrong and can be reprocessed after the fix.',
        },
      ],
      progress: 1,
    },
  ],
}

export const pipelineLessons: LessonModule[] = [
  core.etlElt,
  core.incremental,
  core.idempotency,
  core.orchestration,
  medallion,
  qualityGate,
  core.backfills,
  core.dbt,
  cdcBasics,
  cdcMerge,
]
