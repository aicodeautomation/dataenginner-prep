import { CdcMergeVisual } from './cdc-merge/CdcMergeVisual'
import { MedallionVisual } from './medallion-flow/Visual'
import { SHUFFLE_STEPS } from './shuffle-join/flows'
import { ShuffleJoinVisual } from './shuffle-join/ShuffleJoinVisual'
import { SkewSaltVisual } from './skew-salt/Visual'
import { SqlWindowsVisual } from './sql-windows/SqlWindowsVisual'
import { StarGrainVisual } from './star-grain/Visual'
import type { LessonId, LessonModule } from './types'

export const lessons: LessonModule[] = [
  {
    id: 'sql-windows',
    title: 'SQL window functions',
    summary: 'Watch ROW_NUMBER, RANK, and DENSE_RANK fill three columns on the same tied rows.',
    topicGroupId: 'sql',
    eyebrow: 'SQL',
    durationMin: 4,
    accent: '#2f8f9d',
    Visual: SqlWindowsVisual,
    metrics: [
      { id: "partitions", label: "Partitions" },
      { id: "tied", label: "Tied rows" },
      { id: "filled", label: "Columns filled" },
      { id: "differ", label: "Rows that differ from rn" },
    ],
    learn: [
      { text: "Why ties are where ranking functions disagree", stepId: "scan" },
      { text: "What PARTITION BY does to the numbering", stepId: "partition" },
      { text: "ROW_NUMBER and why it needs a tie-breaker", stepId: "row-number" },
      { text: "RANK versus DENSE_RANK on the same tie", stepId: "dense" },
    ],
    steps: [
      {
        id: 'scan',
        short: "The tie",
        kind: "problem",
        metrics: { "partitions": null, "tied": 2, "filled": "0 / 3", "differ": null },
        metricFocus: ["tied"],
        callout: { kind: "interview", text: "\"Top 3 orders per region\" sounds simple. Ask first: what happens when two orders tie?" },
        title: 'A tie is sitting in West',
        body: 'Five orders. West has two amounts of 55. East has no tie. The ranking columns are absent, because the functions only disagree once a tie exists.',
        progress: 0.15,
      },
      {
        id: 'partition',
        short: "PARTITION BY",
        kind: "concept",
        metrics: { "partitions": 2, "tied": 2, "filled": "0 / 3", "differ": null },
        metricFocus: ["partitions"],
        callout: { kind: "key", text: "PARTITION BY restarts the count. It never removes rows, unlike GROUP BY." },
        title: 'PARTITION BY draws two frames',
        body: 'The window restarts for West and for East. Both frames stay on screen. The shared sort is amount descending. The three result columns are reserved and still empty.',
        progress: 0.32,
        code: {
          language: 'sql',
          title: 'The window the three functions share',
          source: `-- shared window, no ranking function yet
OVER (
  PARTITION BY region
  ORDER BY amount DESC
)`,
        },
      },
      {
        id: 'row-number',
        short: "ROW_NUMBER",
        kind: "technique",
        metrics: { "partitions": 2, "tied": 2, "filled": "1 / 3", "differ": 0 },
        metricFocus: ["filled"],
        callout: { kind: "pitfall", text: "Without a tie-breaker like id, ROW_NUMBER can number the tie differently on each run." },
        title: 'ROW_NUMBER makes the tie unique',
        body: 'This sort adds id, so w2 comes before w3. The two 55s become 1 and 2. rank and dense stay blank. East is 1 then 2, with nothing tied.',
        progress: 0.5,
        code: {
          language: 'sql',
          title: 'Break the tie so the number stays unique',
          source: `ROW_NUMBER() OVER (
  PARTITION BY region
  ORDER BY amount DESC, id
) AS rn`,
        },
      },
      {
        id: 'rank',
        short: "RANK",
        kind: "technique",
        metrics: { "partitions": 2, "tied": 2, "filled": "2 / 3", "differ": 1 },
        metricFocus: ["differ"],
        callout: { kind: "notice", text: "After a two-way tie for 1st, RANK jumps to 3. There is no rank 2 in West." },
        title: 'RANK shares the tie and skips',
        body: 'id is not in this ORDER BY. Both West 55s get 1, and the West 40 gets 3. Across w3, rn is 2 and rank is 1. East still matches rn, because East has no tie.',
        progress: 0.75,
        code: {
          language: 'sql',
          title: 'Ties share a rank, then the sequence skips',
          source: `RANK() OVER (
  PARTITION BY region
  ORDER BY amount DESC
) AS rnk`,
        },
      },
      {
        id: 'dense',
        short: "DENSE_RANK",
        kind: "result",
        metrics: { "partitions": 2, "tied": 2, "filled": "3 / 3", "differ": 2 },
        metricFocus: ["differ"],
        callout: { kind: "interview", text: "Say which one you mean: ROW_NUMBER for exactly N rows, RANK or DENSE_RANK for \"top N values\"." },
        title: 'DENSE_RANK shares the tie and does not skip',
        body: 'Both West 55s get 1, and the West 40 gets 2. w1 now reads 3, 3, 2. East reads 1, 1, 1 and 2, 2, 2. The tie is the only place the columns differ.',
        progress: 1,
        code: {
          language: 'sql',
          title: 'Ties share a rank and the next value does not skip',
          source: `DENSE_RANK() OVER (
  PARTITION BY region
  ORDER BY amount DESC
) AS dense_rnk`,
        },
      },
    ],
  },
  {
    id: 'shuffle-join',
    title: 'Shuffle join, then broadcast',
    summary: 'Watch both sides move for a shuffle, then watch a second plan copy only the small table.',
    topicGroupId: 'spark',
    eyebrow: 'Spark / compute',
    durationMin: 7,
    accent: '#c97b3a',
    Visual: ShuffleJoinVisual,
    variants: ['flat', 'iso'],
    metrics: [
      { id: 'orders', label: 'Order rows moved' },
      { id: 'cust', label: 'Customer rows sent' },
      { id: 'pairs', label: 'Joined pairs' },
      { id: 'scale', label: 'Rows moved at 1B orders' },
    ],
    learn: [
      { text: 'Why a join needs matching keys on one machine', stepId: 'local' },
      { text: 'How hashing the key decides where each row goes', stepId: 'hash' },
      { text: 'What a shuffle costs, in rows over the network', stepId: 'exchange' },
      { text: 'How a broadcast join avoids moving the big table', stepId: 'copy' },
      { text: 'When to say "broadcast" in an interview', stepId: 'same-output' },
    ],
    steps: SHUFFLE_STEPS,
  },
  {
    id: 'cdc-merge',
    title: 'CDC merge into SCD Type 2',
    summary: 'Follow changelog events as they close old dimension versions and open new ones.',
    topicGroupId: 'pipelines',
    eyebrow: 'Pipelines + modeling',
    durationMin: 5,
    accent: '#0f3d3e',
    Visual: CdcMergeVisual,
    metrics: [
      { id: "events", label: "Events applied" },
      { id: "versions", label: "Versions stored" },
      { id: "current", label: "Current rows" },
      { id: "closed", label: "Closed versions" },
    ],
    learn: [
      { text: "Why CDC reads a changelog, not the whole table", stepId: "listen" },
      { text: "How an insert opens the first SCD2 version", stepId: "insert" },
      { text: "How MERGE closes one version and opens the next", stepId: "update-plan" },
      { text: "Which columns to version and which to overwrite", stepId: "update-region" },
    ],
    steps: [
      {
        id: 'listen',
        short: "Changelog",
        kind: "problem",
        metrics: { "events": 0, "versions": 0, "current": 0, "closed": 0 },
        callout: { kind: "interview", text: "\"Customer 9 moved to EU. What region were they in when they bought in March?\" SCD2 is how you answer." },
        title: 'CDC is a stream of changes',
        body: 'Log-based CDC emits inserts, updates, and deletes in commit order. Your warehouse job consumes that changelog instead of re-reading the whole table.',
        progress: 0.15,
      },
      {
        id: 'insert',
        short: "Insert",
        kind: "concept",
        metrics: { "events": 1, "versions": 1, "current": 1, "closed": 0 },
        metricFocus: ["versions"],
        callout: { kind: "key", text: "The current version has valid_to open (∞) and is_current = true." },
        title: 'An insert opens the first version',
        body: 'New customer 9 becomes surrogate key 101 with valid_from set and valid_to open. Facts that arrive now can point at this version.',
        progress: 0.4,
      },
      {
        id: 'update-plan',
        short: "Close + open",
        kind: "technique",
        metrics: { "events": 2, "versions": 2, "current": 1, "closed": 1 },
        metricFocus: ["closed", "versions"],
        callout: { kind: "notice", text: "One update becomes two writes: close the old row, then insert the new one. Current rows stay at 1." },
        title: 'An update closes and opens',
        body: 'Plan changes from basic to pro. SCD2 closes 101 (valid_to, is_current false) and inserts 102. History stays queryable.',
        progress: 0.7,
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
        },
      },
      {
        id: 'update-region',
        short: "Again",
        kind: "result",
        metrics: { "events": 3, "versions": 3, "current": 1, "closed": 2 },
        metricFocus: ["versions"],
        callout: { kind: "interview", text: "Name your Type 2 columns (plan, region) and your Type 1 columns (say, email), and say facts join on customer_sk." },
        title: 'Each tracked attribute change versions again',
        body: 'Region moves to EU. Close 102, open 103. In the interview, name which columns are Type 2 versus Type 1 overwrite, and how facts join on the surrogate key.',
        progress: 1,
        code: {
          language: 'sql',
          title: 'Open the new current version',
          source: `INSERT INTO dim_customer (
  customer_sk, customer_id, plan, region,
  valid_from, valid_to, is_current
) VALUES (
  103, 9, 'pro', 'EU',
  DATE '2026-06-01', NULL, true
)`,
        },
      },
    ],
  },
  {
    id: 'star-grain',
    title: 'Star schema grain',
    summary: 'Start from a wide copied table, peel it into a star, and see which number is safe to sum.',
    topicGroupId: 'modeling',
    eyebrow: 'Modeling',
    durationMin: 6,
    accent: '#1a6a6c',
    Visual: StarGrainVisual,
    metrics: [
      { id: "lines", label: "Order lines" },
      { id: "custrows", label: "Customer text copies" },
      { id: "revenue", label: "Revenue by segment" },
      { id: "disc", label: "Order 100 discount" },
    ],
    learn: [
      { text: "How to name the grain before you design keys", stepId: "grain" },
      { text: "What moves into dimensions and why", stepId: "peel" },
      { text: "Which numbers belong on the fact", stepId: "fact" },
      { text: "Why an order-level number breaks a line-level sum", stepId: "trap" },
    ],
    steps: [
      {
        id: 'wide',
        short: "Wide extract",
        kind: "problem",
        metrics: { "lines": 3, "custrows": 3, "revenue": null, "disc": null },
        metricFocus: ["custrows"],
        callout: { kind: "interview", text: "\"Design a model for order analytics.\" Start by saying what one row of the fact means." },
        title: 'One wide table, copied down the lines',
        body: 'This extract is not a star. Maya and growth are stored on both lines of order 100. The order discount of 5 is stored on both lines too. Quantity and amount are the numbers that belong to a single line.',
        progress: 0.12,
        code: {
          language: 'sql',
          title: 'The extract. One row per line, descriptions copied.',
          source: `CREATE TABLE order_lines_wide (
  order_id       BIGINT,
  line_nbr       INT,
  customer_name  VARCHAR(64),
  segment        VARCHAR(32),
  sku            VARCHAR(32),
  quantity       INT,
  amount         NUMERIC(12, 2),
  order_discount NUMERIC(12, 2)
);`,
        },
      },
      {
        id: 'grain',
        short: "Name the grain",
        kind: "concept",
        metrics: { "lines": 3, "custrows": 3, "revenue": null, "disc": null },
        metricFocus: ["lines"],
        callout: { kind: "key", text: "Grain is one sentence: \"one row per order line.\" Every column must be true at that grain." },
        title: 'The grain is one order line',
        body: 'Order 100 line 1 and line 2 are two facts. The table is already at that grain, which is why a copied discount can be mistaken for a line measure. Name the grain before choosing keys.',
        progress: 0.28,
      },
      {
        id: 'peel',
        short: "Dimensions",
        kind: "technique",
        metrics: { "lines": 3, "custrows": 2, "revenue": null, "disc": null },
        metricFocus: ["custrows"],
        callout: { kind: "notice", text: "Maya was stored twice. Now she is stored once, and the lines point at her by key." },
        title: 'Descriptions collapse into dimensions',
        body: 'Name and segment leave the line and become one row per customer. The sku leaves and becomes one row per product. The line keeps a key, not another copy of the text. Maya becomes one dimension row for two lines.',
        progress: 0.45,
        code: {
          language: 'sql',
          title: 'Customer dimension',
          source: `CREATE TABLE dim_customer (
  customer_sk BIGINT,
  customer_id VARCHAR(32),
  name        VARCHAR(64),
  segment     VARCHAR(32)
);`,
        },
      },
      {
        id: 'fact',
        short: "The fact",
        kind: "technique",
        metrics: { "lines": 3, "custrows": 2, "revenue": null, "disc": 5 },
        callout: { kind: "key", text: "A measure belongs on the fact only if it is additive at the fact grain." },
        title: 'The fact keeps numbers you can add',
        body: 'Quantity and amount stay on the line. The discount is one number per order, so it leaves the fact. It sits once beside order 100 and once beside order 101.',
        progress: 0.62,
        code: {
          language: 'sql',
          title: 'Line-grain fact',
          source: `CREATE TABLE fact_order_line (
  order_line_sk BIGINT,
  order_id      BIGINT,
  customer_sk   BIGINT,
  product_sk    BIGINT,
  quantity      INT,
  amount        NUMERIC(12, 2)
);`,
        },
      },
      {
        id: 'join',
        short: "Join + sum",
        kind: "result",
        metrics: { "lines": 3, "custrows": 2, "revenue": "growth 35 · core 40", "disc": 5 },
        metricFocus: ["revenue"],
        callout: { kind: "notice", text: "Three lines in, three lines out. A correct dimension join never changes the row count." },
        title: 'The surrogate join keeps the grain',
        body: 'customer_sk 501 points at Maya. The join adds growth to each of her lines and does not add lines. Three lines in, three lines out.',
        progress: 0.8,
        code: {
          language: 'sql',
          title: 'Sum amount at the fact grain',
          source: `SELECT c.segment, SUM(f.amount) AS revenue
FROM fact_order_line AS f
JOIN dim_customer AS c
  ON f.customer_sk = c.customer_sk
GROUP BY c.segment;`,
        },
      },
      {
        id: 'trap',
        short: "Double count",
        kind: "pitfall",
        metrics: { "lines": 3, "custrows": 2, "revenue": "growth 35 · core 40", "disc": 10 },
        metricFocus: ["disc"],
        callout: { kind: "pitfall", text: "The real discount is 5. Summing a copied order-level value over two lines reports 10." },
        title: 'The copied discount would double-count',
        body: "Put order_discount back on the line and both of order 100's rows carry 5. The sum is 10. The order discount is 5, which is why that column stays off this fact.",
        progress: 1,
        code: {
          language: 'sql',
          title: 'This sum is not the order discount',
          source: `SELECT order_id, SUM(order_discount) AS discount
FROM fact_order_line
GROUP BY order_id;`,
        },
      },
    ],
  },
  {
    id: 'medallion-flow',
    title: 'Medallion with a quality gate',
    summary: 'Move rows from bronze to gold, and stop the hop when a check fails.',
    topicGroupId: 'pipelines',
    eyebrow: 'Pipelines',
    durationMin: 4,
    accent: '#c97b3a',
    Visual: MedallionVisual,
    metrics: [
      { id: "in", label: "Rows landed" },
      { id: "typed", label: "Rows typed" },
      { id: "passed", label: "Passed gate" },
      { id: "held", label: "Held back" },
      { id: "rev", label: "Gold revenue" },
    ],
    learn: [
      { text: "Why bronze keeps the raw file untouched", stepId: "bronze" },
      { text: "What silver adds: types and dedupe", stepId: "silver" },
      { text: "How a quality gate stops bad rows", stepId: "gate" },
      { text: "What gold serves, and how to debug a gap", stepId: "gold" },
    ],
    steps: [
      {
        id: 'bronze',
        short: "Bronze",
        kind: "problem",
        metrics: { "in": 3, "typed": null, "passed": null, "held": null, "rev": null },
        metricFocus: ["in"],
        callout: { kind: "interview", text: "\"Yesterday's revenue looks wrong. Where do you look?\" Layers let you answer layer by layer." },
        title: 'Bronze keeps the raw file',
        body: 'Land the file as received. Do not cast, dedupe, or drop rows here. You need the original when a later step was wrong.',
        progress: 0.2,
      },
      {
        id: 'silver',
        short: "Silver",
        kind: "concept",
        metrics: { "in": 3, "typed": 3, "passed": null, "held": null, "rev": null },
        metricFocus: ["typed"],
        callout: { kind: "key", text: "Silver is where a row first has types, so it is the first place a check can fail." },
        title: 'Silver conforms the rows',
        body: 'Cast amount and drop duplicate order ids. Silver is the first place a check has a type it can fail.',
        progress: 0.45,
        code: {
          language: 'python',
          title: 'Cast and dedupe before the check',
          source: `from pyspark.sql.functions import col

silver = (
    bronze.withColumn("amount", col("amount").cast("decimal(12,2)"))
    .dropDuplicates(["order_id"])
)`,
        },
      },
      {
        id: 'gate',
        short: "Gate",
        kind: "technique",
        metrics: { "in": 3, "typed": 3, "passed": 2, "held": 1 },
        metricFocus: ["held"],
        callout: { kind: "pitfall", text: "A null key or negative amount that reaches gold becomes a wrong number on someone's dashboard." },
        title: 'The quality gate stops the hop',
        body: 'A null order id or a negative amount fails the gate. Gold does not read past a failed check.',
        progress: 0.7,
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
        short: "Gold",
        kind: "result",
        metrics: { "in": 3, "typed": 3, "passed": 2, "held": 1, "rev": 60 },
        metricFocus: ["rev"],
        callout: { kind: "interview", text: "Say what happens on failure: stop the hop, alert, quarantine the rows, and keep serving yesterday's gold." },
        title: 'Gold is the metric someone queries',
        body: 'Revenue is summed from rows that passed. If a day is missing, point at the gate, not at the raw file.',
        progress: 1,
        code: {
          language: 'sql',
          title: 'Serve the passed grain',
          source: `SELECT order_date, SUM(amount) AS revenue
FROM silver_orders
GROUP BY order_date;`,
        },
      },
    ],
  },
  {
    id: 'skew-salt',
    title: 'Skew and a salted join',
    summary: 'Watch a hot key pile onto one task, then split it with salt.',
    topicGroupId: 'spark',
    eyebrow: 'Spark',
    durationMin: 4,
    accent: '#a84a3b',
    Visual: SkewSaltVisual,
    metrics: [
      { id: "max", label: "Biggest task", unit: "rows" },
      { id: "idle", label: "Idle tasks" },
      { id: "dim", label: "Dimension rows" },
      { id: "scale", label: "Biggest task at 1B rows" },
    ],
    learn: [
      { text: "How to spot a skewed key", stepId: "hot" },
      { text: "Why one hot key stalls the whole stage", stepId: "pile" },
      { text: "How salting splits the hot key", stepId: "salt" },
      { text: "The cost of salting: a bigger dimension", stepId: "join" },
    ],
    steps: [
      {
        id: 'hot',
        short: "Hot key",
        kind: "problem",
        metrics: { "max": 2, "idle": 0, "dim": 2, "scale": null },
        callout: { kind: "interview", text: "\"199 tasks finish in a minute and one runs for an hour.\" That is the classic skew symptom." },
        title: 'One key owns the rows',
        body: 'Customer A is a hot key. Most fact rows share it. The small dimension row is not the problem. The pile of fact rows is.',
        progress: 0.2,
      },
      {
        id: 'pile',
        short: "One task",
        kind: "pitfall",
        metrics: { "max": 4, "idle": 2, "dim": 2, "scale": 800000000 },
        metricFocus: ["max", "scale"],
        callout: { kind: "notice", text: "If key A is 80% of 1B rows, one task gets 800M rows while the rest sit idle." },
        title: 'The shuffle parks that key on one task',
        body: 'A hash of customer_id sends every A row to the same partition. That task spills. The other tasks wait.',
        progress: 0.45,
        code: {
          language: 'python',
          title: 'An unsalted join gathers the hot key',
          source: `facts.join(dim, "customer_id")`,
        },
      },
      {
        id: 'salt',
        short: "Salt",
        kind: "technique",
        metrics: { "max": 2, "idle": 0, "dim": 8, "scale": 200000000 },
        metricFocus: ["dim", "max"],
        callout: { kind: "key", text: "Salt the big side randomly. Copy the small side once per salt value so every row still finds its match." },
        title: 'Salt splits the hot key',
        body: 'Add a random salt from 0 to N-1 on the fact. Replicate the dimension once per salt so each salted fact still matches.',
        progress: 0.7,
        code: {
          language: 'python',
          title: 'Salt the fact and replicate the dimension',
          source: `from pyspark.sql.functions import col, floor, rand

N = 4
salts = spark.range(N).select(col("id").alias("salt"))
salted_facts = facts.withColumn("salt", floor(rand() * N).cast("long"))
salted_dim = dim.crossJoin(salts)`,
        },
      },
      {
        id: 'join',
        short: "Join on salt",
        kind: "result",
        metrics: { "max": 2, "idle": 0, "dim": 8, "scale": 200000000 },
        metricFocus: ["scale"],
        callout: { kind: "interview", text: "Mention AQE first: Spark 3 can split skewed partitions for you. Reach for manual salting when AQE is not enough." },
        title: 'Join on the key plus the salt',
        body: 'The match spreads across tasks. Drop salt in the projection so downstream rows look unsalted.',
        progress: 1,
        code: {
          language: 'python',
          title: 'Match, then drop the salt',
          source: `(
    salted_facts.join(salted_dim, ["customer_id", "salt"])
    .drop("salt")
)`,
        },
      },
    ],
  },
]

export function getLesson(id: string): LessonModule | undefined {
  return lessons.find((lesson) => lesson.id === id)
}

export function isLessonId(id: string): id is LessonId {
  return lessons.some((lesson) => lesson.id === id)
}
