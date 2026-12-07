import { CdcMergeVisual } from './cdc-merge/CdcMergeVisual'
import { MedallionVisual } from './medallion-flow/Visual'
import { ShuffleJoinVisual } from './shuffle-join/ShuffleJoinVisual'
import { SkewSaltVisual } from './skew-salt/Visual'
import { SqlWindowsVisual } from './sql-windows/SqlWindowsVisual'
import { StarGrainVisual } from './star-grain/Visual'
import type { LessonId, LessonModule } from './types'

export const lessons: LessonModule[] = [
  {
    id: 'sql-windows',
    title: 'SQL window functions',
    summary: 'Watch PARTITION BY and ranking functions assign numbers as the frame moves over rows.',
    topicGroupId: 'sql',
    topic: 'SQL',
    durationMin: 4,
    accent: '#2f8f9d',
    Visual: SqlWindowsVisual,
    steps: [
      {
        id: 'scan',
        title: 'Start from the grain',
        body: 'Interview SQL usually begins with a concrete table. Here each row is an order amount in a region. Before you write a window, say what one row means.',
        progress: 0.1,
      },
      {
        id: 'partition',
        title: 'PARTITION BY draws the groups',
        body: 'A window can restart per group. PARTITION BY region tells the engine to rank West separately from East. Rows outside the active partition fade.',
        progress: 0.35,
        code: {
          language: 'sql',
          title: 'The window restarts per region',
          source: `SELECT
  region,
  amount,
  ROW_NUMBER() OVER (
    PARTITION BY region
    ORDER BY amount DESC
  ) AS rn
FROM orders`,
        },
      },
      {
        id: 'row-number',
        title: 'ROW_NUMBER is unique inside the partition',
        body: 'ORDER BY amount DESC, then ROW_NUMBER gives 1, 2, 3 even when amounts tie. Use it for “latest row per key” with a deterministic tie-breaker.',
        progress: 0.55,
        code: {
          language: 'sql',
          title: 'Break ties so the number stays unique',
          source: `ROW_NUMBER() OVER (
  PARTITION BY region
  ORDER BY amount DESC, id
) AS rn`,
        },
      },
      {
        id: 'rank',
        title: 'RANK shares ties and skips',
        body: 'Tied amounts both get rank 1, then the next value jumps to 3. Ask whether “top 3” means three rows or three distinct values.',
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
        title: 'DENSE_RANK shares ties without gaps',
        body: 'Ties still share a rank, but the next value is 2. Same business question, different contract. Say which ranking you mean before you code.',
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
    title: 'Shuffle and distributed join',
    summary: 'See why a join on a large fact table moves bytes across the network before rows can meet.',
    topicGroupId: 'spark',
    topic: 'Spark / compute',
    durationMin: 5,
    accent: '#c97b3a',
    Visual: ShuffleJoinVisual,
    steps: [
      {
        id: 'local',
        title: 'Data starts in arbitrary partitions',
        body: 'Orders and customers live on different executors. A local map-side read cannot join them yet because matching keys are not co-located.',
        progress: 0.15,
      },
      {
        id: 'exchange',
        title: 'Shuffle redistributes by join key',
        body: 'The engine hashes the join key and ships rows so every record with key 42 lands on the same reducer partition. This network exchange is the expensive part.',
        progress: 0.45,
        code: {
          language: 'python',
          title: 'A plain join shuffles on the key',
          source: `orders.join(customers, "customer_id")`,
        },
      },
      {
        id: 'reduce',
        title: 'Reducers join co-located keys',
        body: 'Once keys share a partition, the join is local again. Interview tip: broadcast the small side instead when it fits in memory, and you skip this shuffle.',
        progress: 0.7,
        code: {
          language: 'python',
          title: 'Broadcast the small side and skip the exchange',
          source: `from pyspark.sql.functions import broadcast

orders.join(broadcast(customers), "customer_id")`,
        },
      },
      {
        id: 'result',
        title: 'Output partitions hold matched pairs',
        body: 'Joined rows emerge per key. Skew shows up here when one key owns most of the traffic. That is when salting or AQE enters the conversation.',
        progress: 1,
      },
    ],
  },
  {
    id: 'cdc-merge',
    title: 'CDC merge into SCD Type 2',
    summary: 'Follow changelog events as they close old dimension versions and open new ones.',
    topicGroupId: 'pipelines',
    topic: 'Pipelines + modeling',
    durationMin: 5,
    accent: '#0f3d3e',
    Visual: CdcMergeVisual,
    steps: [
      {
        id: 'listen',
        title: 'CDC is a stream of changes',
        body: 'Log-based CDC emits inserts, updates, and deletes in commit order. Your warehouse job consumes that changelog instead of re-reading the whole table.',
        progress: 0.15,
      },
      {
        id: 'insert',
        title: 'An insert opens the first version',
        body: 'New customer 9 becomes surrogate key 101 with valid_from set and valid_to open. Facts that arrive now can point at this version.',
        progress: 0.4,
      },
      {
        id: 'update-plan',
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
    summary: 'Fix the grain first, then see which numbers are safe to sum.',
    topicGroupId: 'modeling',
    topic: 'Modeling',
    durationMin: 5,
    accent: '#1a6a6c',
    Visual: StarGrainVisual,
    steps: [
      {
        id: 'grain',
        title: 'Name the grain before the keys',
        body: 'One row is one order line. Say that before you draw the star. Every later join and sum has to respect it.',
        progress: 0.15,
      },
      {
        id: 'fact',
        title: 'Facts store what you can add',
        body: 'Quantity and amount add across lines. If a number does not add, it does not belong on this fact.',
        progress: 0.35,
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
        id: 'dim',
        title: 'Dimensions describe, they do not add',
        body: 'Customer and product give the line its context. Segment and name are labels. Summing them is meaningless.',
        progress: 0.55,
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
        id: 'star',
        title: 'Join on the surrogate and keep the grain',
        body: 'customer_sk points at one customer row. The join must not multiply fact rows, or the revenue sum lies.',
        progress: 0.75,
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
        title: 'A copied order attribute double-counts',
        body: 'The $5 discount belongs to the order, and both lines carry it. SUM(discount) returns 10. Store it at order grain, or allocate it.',
        progress: 1,
        code: {
          language: 'sql',
          title: 'This sum is not the order discount',
          source: `SELECT order_id, SUM(order_discount) AS discount
FROM fact_order_line
GROUP BY order_id;
-- order 100 has two lines, so 5 + 5 = 10`,
        },
      },
    ],
  },
  {
    id: 'medallion-flow',
    title: 'Medallion with a quality gate',
    summary: 'Move rows from bronze to gold, and stop the hop when a check fails.',
    topicGroupId: 'pipelines',
    topic: 'Pipelines',
    durationMin: 4,
    accent: '#c97b3a',
    Visual: MedallionVisual,
    steps: [
      {
        id: 'bronze',
        title: 'Bronze keeps the raw file',
        body: 'Land the file as received. Do not cast, dedupe, or drop rows here. You need the original when a later step was wrong.',
        progress: 0.2,
      },
      {
        id: 'silver',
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
    topic: 'Spark',
    durationMin: 4,
    accent: '#a84a3b',
    Visual: SkewSaltVisual,
    steps: [
      {
        id: 'hot',
        title: 'One key owns the rows',
        body: 'Customer A is a hot key. Most fact rows share it. The small dimension row is not the problem. The pile of fact rows is.',
        progress: 0.2,
      },
      {
        id: 'pile',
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
        title: 'Salt splits the hot key',
        body: 'Add a random salt from 0 to N-1 on the fact. Replicate the dimension once per salt so each salted fact still matches.',
        progress: 0.7,
        code: {
          language: 'python',
          title: 'Salt the fact and replicate the dimension',
          source: `from pyspark.sql.functions import col, floor, rand

N = 8
salts = spark.range(N).select(col("id").alias("salt"))
salted_facts = facts.withColumn("salt", floor(rand() * N).cast("long"))
salted_dim = dim.crossJoin(salts)`,
        },
      },
      {
        id: 'join',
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
