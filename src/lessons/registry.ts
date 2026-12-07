import { CdcMergeVisual } from './cdc-merge/CdcMergeVisual'
import { ShuffleJoinVisual } from './shuffle-join/ShuffleJoinVisual'
import { SqlWindowsVisual } from './sql-windows/SqlWindowsVisual'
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
]

export function getLesson(id: string): LessonModule | undefined {
  return lessons.find((lesson) => lesson.id === id)
}

export function isLessonId(id: string): id is LessonId {
  return lessons.some((lesson) => lesson.id === id)
}
