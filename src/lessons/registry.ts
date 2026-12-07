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
    steps: [
      {
        id: 'scan',
        title: 'A tie is sitting in West',
        body: 'Five orders. West has two amounts of 55. East has no tie. The ranking columns are absent, because the functions only disagree once a tie exists.',
        progress: 0.15,
      },
      {
        id: 'partition',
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
    summary: 'Start from a wide copied table, peel it into a star, and see which number is safe to sum.',
    topicGroupId: 'modeling',
    eyebrow: 'Modeling',
    durationMin: 6,
    accent: '#1a6a6c',
    Visual: StarGrainVisual,
    steps: [
      {
        id: 'wide',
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
        title: 'The grain is one order line',
        body: 'Order 100 line 1 and line 2 are two facts. The table is already at that grain, which is why a copied discount can be mistaken for a line measure. Name the grain before choosing keys.',
        progress: 0.28,
      },
      {
        id: 'peel',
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
    eyebrow: 'Spark',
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
