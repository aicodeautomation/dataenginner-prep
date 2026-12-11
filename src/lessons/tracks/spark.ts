import { ShuffleJoinVisual } from '../shuffle-join/ShuffleJoinVisual'
import { SkewSaltVisual } from '../skew-salt/Visual'
import type { LessonMetric, LessonModule } from '../types'
import { sparkCoreLessons as core } from './sparkCore'

const JOIN_METRICS: LessonMetric[] = [
  { id: 'orders', label: 'Order rows moved' },
  { id: 'cust', label: 'Customer rows sent' },
  { id: 'pairs', label: 'Joined pairs' },
  { id: 'scale', label: 'Rows moved at 1B orders' },
]

const SKEW_METRICS: LessonMetric[] = [
  { id: 'max', label: 'Biggest task', unit: 'rows' },
  { id: 'idle', label: 'Idle tasks' },
  { id: 'dim', label: 'Dimension rows' },
  { id: 'scale', label: 'Biggest task at 1B rows' },
]

const AT_REST = { orders: 0, cust: 0, pairs: 0, scale: null }

const shuffle: LessonModule = {
  id: 'spark-shuffle',
  title: 'The shuffle',
  summary: 'A join needs matching keys in one task. Watch hashing send both tables across the network to get them there.',
  topicGroupId: 'spark',
  level: 'mechanics',
  eyebrow: 'Spark',
  durationMin: 4,
  accent: 'var(--copper)',
  Visual: ShuffleJoinVisual,
  metrics: JOIN_METRICS,
  learn: [
    { text: 'Why a join needs matching keys in one task', stepId: 'refresh' },
    { text: 'How hashing the key picks each row’s destination', stepId: 'hash' },
    { text: 'What a shuffle costs, in rows over the network', stepId: 'exchange' },
    { text: 'How to find the shuffle in a query plan', stepId: 'deeper' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'local',
      metrics: AT_REST,
      title: 'Before we start',
      body: 'Spark splits a table into partitions and runs one task per partition. Answer from what you already know.',
      quiz: [
        {
          prompt: 'Where does Spark compare an order row with a customer row during a join?',
          choices: ['On the driver', 'Inside one task, on one executor', 'In the storage layer'],
          answer: 1,
          explain: 'A task can only compare rows it holds. Both rows of a matching pair must be in the same task.',
        },
      ],
      progress: 0.1,
    },
    {
      id: 'refresh',
      short: 'The problem',
      kind: 'problem',
      scene: 'local',
      metrics: AT_REST,
      callout: { kind: 'interview', text: '"Join 1B orders to 10k customers." The first question is where the matching rows live.' },
      title: 'Matching keys sit on different executors',
      body: 'The key-42 orders are on P0. cust 42 is on P1. A join inside one partition would miss the pair. Spark has to move rows so each key lands in one place.',
      progress: 0.25,
    },
    {
      id: 'hash',
      short: 'Hash the key',
      kind: 'concept',
      metrics: AT_REST,
      callout: { kind: 'key', text: 'hash(key) % partitions picks the destination. Both sides use the same rule, so matches meet.' },
      title: 'Both sides hash the join key',
      body: 'The destination comes from the key alone. Key 7 is tagged R0. Key 42 is tagged R1. Nothing has moved yet.',
      progress: 0.42,
    },
    {
      id: 'exchange',
      short: 'Shuffle',
      kind: 'technique',
      metrics: { orders: 3, cust: 2, pairs: 0, scale: 1000010000 },
      metricFocus: ['orders', 'cust', 'scale'],
      callout: { kind: 'notice', text: 'Every row of both tables crosses the network. At 1B orders, that is about 1B rows moved.' },
      title: 'The shuffle sends both sides across the network',
      body: 'Orders and customers both leave their executors. Rows that share a key arrive on one reducer. The shuffle writes to local disk, sends over the network, and ends the stage.',
      progress: 0.6,
      code: { language: 'python', title: 'A plain join shuffles on the key', source: `orders.join(customers, "customer_id")` },
    },
    {
      id: 'reduce',
      short: 'Join locally',
      kind: 'result',
      metrics: { orders: 3, cust: 2, pairs: 3, scale: 1000010000 },
      metricFocus: ['pairs'],
      callout: { kind: 'key', text: 'After the shuffle the join itself is cheap. The exchange was the cost.' },
      title: 'Co-located keys join locally',
      body: 'R0 emits the key-7 pair. R1 emits the two key-42 pairs. The match is local.',
      progress: 0.75,
    },
    {
      id: 'deeper',
      short: 'In the plan',
      kind: 'technique',
      scene: 'plan',
      metrics: { orders: 3, cust: 2, pairs: 3, scale: 1000010000 },
      callout: {
        kind: 'notice',
        text: 'spark.sql.shuffle.partitions defaults to 200. With AQE on (the default since Spark 3.2), Spark coalesces small shuffle partitions after the fact.',
      },
      title: 'Find the shuffle in the plan',
      body: 'Every Exchange in explain() is a shuffle and a stage boundary. A sort-merge join shows one Exchange under each side.',
      progress: 0.88,
      code: {
        language: 'text',
        title: 'orders.join(customers, "customer_id").explain()',
        source: `SortMergeJoin [customer_id], [customer_id], Inner
:- Sort [customer_id ASC]
:  +- Exchange hashpartitioning(customer_id, 200)
:     +- Scan parquet orders
+- Sort [customer_id ASC]
   +- Exchange hashpartitioning(customer_id, 200)
      +- Scan parquet customers`,
        highlight: [3, 6],
      },
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'reduce',
      metrics: { orders: 3, cust: 2, pairs: 3, scale: 1000010000 },
      callout: { kind: 'interview', text: '"A shuffle hashes the key on both sides so matches meet in one task. It is the expensive part of a join."' },
      title: 'Check yourself',
      body: 'Two questions. Pick before you look.',
      quiz: [
        {
          prompt: 'Which operations cause a shuffle?',
          choices: ['filter and select', 'groupBy, join on a new key, distinct, repartition', 'Reading a Parquet file'],
          answer: 1,
          explain: 'Wide operations need rows with the same key together, so they shuffle. filter and select are narrow.',
        },
        {
          prompt: 'What does an Exchange node in a Spark plan mean?',
          choices: ['A cache', 'A shuffle and a new stage', 'A broadcast to the driver'],
          answer: 1,
          explain: 'Exchange hashpartitioning is a shuffle. Stages are cut at every Exchange.',
        },
      ],
      progress: 1,
    },
  ],
}

const broadcast: LessonModule = {
  id: 'spark-broadcast',
  title: 'Broadcast join',
  summary: 'If one side is small, copy it to every partition and leave the big table where it is.',
  topicGroupId: 'spark',
  level: 'optimize',
  prereqs: ['spark-shuffle'],
  eyebrow: 'Spark',
  durationMin: 4,
  accent: 'var(--copper)',
  Visual: ShuffleJoinVisual,
  metrics: JOIN_METRICS,
  learn: [
    { text: 'When a table is small enough to broadcast', stepId: 'refresh' },
    { text: 'How a broadcast join avoids moving the big table', stepId: 'copy' },
    { text: 'The threshold, the hint, and when it backfires', stepId: 'deeper' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'exchange',
      metrics: { orders: 3, cust: 2, pairs: 0, scale: 1000010000 },
      title: 'Before we start',
      body: 'This lesson builds on The shuffle. Answer from memory.',
      quiz: [
        {
          prompt: 'In a shuffle join of 1B orders and 10k customers, which rows cross the network?',
          choices: ['Only customers', 'Only orders', 'Both tables, all rows'],
          answer: 2,
          explain: 'Both sides are hashed and sent to the reducer that owns each key, so about 1B rows move.',
        },
      ],
      progress: 0.1,
    },
    {
      id: 'refresh',
      short: 'Small side',
      kind: 'concept',
      scene: 'small',
      metrics: AT_REST,
      callout: { kind: 'key', text: 'Broadcast works when one side fits in each executor’s memory. Customers here is two rows.' },
      title: 'Customers is the small side',
      body: 'Same orders, same keys, back on P0 and P1. If the small table can sit in memory on every executor, the orders never need to move.',
      progress: 0.28,
    },
    {
      id: 'copy',
      short: 'Broadcast',
      kind: 'technique',
      metrics: { orders: 0, cust: 4, pairs: 0, scale: 2000000 },
      metricFocus: ['cust', 'scale'],
      callout: { kind: 'notice', text: '2 rows × 2 partitions = 4 rows sent. At scale, 10k customers × 200 executors is 2M rows, not 1B.' },
      title: 'Copy the small table onto every partition',
      body: 'P0 and P1 each receive all of customers. The order rows stay where they are.',
      progress: 0.48,
      code: {
        language: 'python',
        title: 'Broadcast the small side',
        source: `from pyspark.sql.functions import broadcast

orders.join(broadcast(customers), "customer_id")`,
        highlight: [3],
      },
    },
    {
      id: 'local-join',
      short: 'Join in place',
      kind: 'result',
      metrics: { orders: 0, cust: 4, pairs: 3, scale: 2000000 },
      metricFocus: ['pairs'],
      callout: { kind: 'key', text: 'Same 3 pairs the shuffle made. No order row moved, so there is no Exchange on the big side.' },
      title: 'Each partition joins in place',
      body: 'P0 already held the key-42 orders, and the copy brought cust 42 to them. P1 matches its key-7 order the same way. Copies that match nothing drop out.',
      progress: 0.66,
    },
    {
      id: 'deeper',
      short: 'Threshold',
      kind: 'pitfall',
      scene: 'same-output',
      metrics: { orders: 0, cust: 4, pairs: 3, scale: 2000000 },
      callout: {
        kind: 'pitfall',
        text: 'Broadcasting a table that is too big collects it on the driver first, and can fail with an out-of-memory error or a broadcast timeout.',
      },
      title: 'Spark broadcasts on its own below a threshold',
      body: 'spark.sql.autoBroadcastJoinThreshold is 10 MB by default. With AQE, Spark can also switch a sort-merge join to a broadcast at runtime once it sees the real size after a filter.',
      progress: 0.84,
      code: {
        language: 'sql',
        title: 'The SQL hint, and the size knob',
        source: `SELECT /*+ BROADCAST(c) */ o.*, c.segment
FROM orders o
JOIN customers c USING (customer_id);

SET spark.sql.autoBroadcastJoinThreshold = 50MB;`,
        highlight: [1],
      },
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'same-output',
      metrics: { orders: 0, cust: 4, pairs: 3, scale: 2000000 },
      callout: { kind: 'interview', text: '"If one side fits in memory, broadcast it: the big table stays put and the shuffle disappears."' },
      title: 'Check yourself',
      body: 'Two questions. Pick before you look.',
      quiz: [
        {
          prompt: 'Which join is a poor broadcast candidate?',
          choices: ['1B orders × 200 country codes', '1B orders × 800M customers', '50M events × a 5 MB lookup'],
          answer: 1,
          explain: 'An 800M-row table will not fit on every executor. Broadcast needs one small side.',
        },
        {
          prompt: 'In a LEFT JOIN orders → customers, which side can Spark broadcast?',
          choices: ['customers, the right side', 'orders, the left side', 'Either'],
          answer: 0,
          explain: 'For a left outer join only the right side can be broadcast, because every left row must be kept and checked.',
        },
      ],
      progress: 1,
    },
  ],
}

const skew: LessonModule = {
  id: 'spark-skew',
  title: 'Skew: one task runs for an hour',
  summary: 'A stage ends when its slowest task ends. Watch one hot key park most of the rows on one task.',
  topicGroupId: 'spark',
  level: 'mechanics',
  prereqs: ['spark-shuffle'],
  eyebrow: 'Spark',
  durationMin: 3,
  accent: 'var(--danger-soft)',
  Visual: SkewSaltVisual,
  metrics: SKEW_METRICS,
  learn: [
    { text: 'Why the slowest task sets the stage time', stepId: 'refresh' },
    { text: 'How a hot key piles onto one task', stepId: 'pile' },
    { text: 'How to confirm skew in the Spark UI and with a count', stepId: 'deeper' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'hot',
      metrics: { max: 2, idle: 0, dim: 2, scale: null },
      title: 'Before we start',
      body: 'This lesson builds on The shuffle. Answer from memory.',
      quiz: [
        {
          prompt: 'During a shuffle, what decides which task a row goes to?',
          choices: ['Random assignment', 'hash(join key) % number of partitions', 'The file the row came from'],
          answer: 1,
          explain: 'The key alone decides. So every row with the same key goes to the same task, however many there are.',
        },
      ],
      progress: 0.1,
    },
    {
      id: 'refresh',
      short: 'Hot key',
      kind: 'problem',
      scene: 'hot',
      metrics: { max: 2, idle: 0, dim: 2, scale: null },
      callout: { kind: 'interview', text: '"199 tasks finish in a minute and one runs for an hour." That is the classic skew symptom.' },
      title: 'One key owns most of the rows',
      body: 'Customer A is a hot key: four of the five fact rows. A stage is only done when its last task is done, so the work has to be even for the stage to be fast.',
      progress: 0.3,
    },
    {
      id: 'pile',
      short: 'One task',
      kind: 'pitfall',
      metrics: { max: 4, idle: 2, dim: 2, scale: 800000000 },
      metricFocus: ['max', 'scale'],
      callout: { kind: 'notice', text: 'If key A is 80% of 1B rows, one task gets 800M rows while the rest sit idle.' },
      title: 'The shuffle parks that key on one task',
      body: 'hash(A) always lands on task 0, so every A row goes there. That task spills to disk. Tasks 1 and 3 have nothing to do.',
      progress: 0.55,
      code: { language: 'python', title: 'An unsalted join gathers the hot key', source: `facts.join(dim, "customer_id")` },
    },
    {
      id: 'deeper',
      short: 'Confirm it',
      kind: 'technique',
      scene: 'ui',
      metrics: { max: 4, idle: 2, dim: 2, scale: 800000000 },
      callout: {
        kind: 'key',
        text: 'In the Spark UI stage page, compare the max task duration and shuffle read size with the median. 10× or more is skew.',
      },
      title: 'Confirm skew before you fix it',
      body: 'Count rows per key on the big side. A handful of keys with most of the rows, often a null or a default like 0 or "unknown", is your culprit.',
      progress: 0.8,
      code: {
        language: 'python',
        title: 'Which keys are hot?',
        source: `from pyspark.sql.functions import desc

(facts.groupBy("customer_id").count()
      .orderBy(desc("count"))
      .show(5))`,
      },
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'pile',
      metrics: { max: 4, idle: 2, dim: 2, scale: 800000000 },
      callout: { kind: 'interview', text: '"Skew is uneven data per key after a shuffle. I confirm it in the Spark UI, then check whether AQE handles it."' },
      title: 'Check yourself',
      body: 'Two questions. Pick before you look.',
      quiz: [
        {
          prompt: 'Adding more executors fixes a skewed join. True?',
          choices: ['True', 'False: the hot key still goes to one task'],
          answer: 1,
          explain: 'More executors add more tasks, but hash(A) still sends all of A to one of them.',
        },
        {
          prompt: 'Which key is a common hidden source of skew?',
          choices: ['A primary key', 'NULL or a default value like 0', 'A timestamp'],
          answer: 1,
          explain: 'Missing values often collapse into one key. Filter them out or handle them separately before the join.',
        },
      ],
      progress: 1,
    },
  ],
}

const aqe: LessonModule = {
  id: 'spark-aqe',
  title: 'AQE splits skewed partitions',
  summary: 'Adaptive query execution re-plans at runtime with real sizes, and can split a hot partition for you.',
  topicGroupId: 'spark',
  level: 'optimize',
  prereqs: ['spark-skew', 'spark-broadcast'],
  eyebrow: 'Spark',
  durationMin: 3,
  accent: 'var(--danger-soft)',
  Visual: SkewSaltVisual,
  metrics: SKEW_METRICS,
  learn: [
    { text: 'What AQE does at each stage boundary', stepId: 'refresh' },
    { text: 'How a skew join split spreads the hot key', stepId: 'split' },
    { text: 'The settings that decide when it kicks in', stepId: 'deeper' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'pile',
      metrics: { max: 4, idle: 2, dim: 2, scale: 800000000 },
      title: 'Before we start',
      body: 'This lesson builds on Skew and Broadcast join. Answer from memory.',
      quiz: [
        {
          prompt: 'Why does one hot key slow the whole stage?',
          choices: [
            'The driver has to sort it',
            'All of its rows hash to one task, and the stage waits for that task',
            'Hot keys are stored uncompressed',
          ],
          answer: 1,
          explain: 'The stage finishes with its slowest task, and the hot key makes one task far slower than the rest.',
        },
      ],
      progress: 0.1,
    },
    {
      id: 'refresh',
      short: 'Runtime stats',
      kind: 'concept',
      scene: 'pile',
      metrics: { max: 4, idle: 2, dim: 2, scale: 800000000 },
      callout: {
        kind: 'key',
        text: 'AQE does three things: coalesce small shuffle partitions, switch to a broadcast join, and split skewed join partitions.',
      },
      title: 'AQE re-plans once it sees real sizes',
      body: 'The first plan is a guess from table statistics. After each shuffle, Spark knows the real size of every partition. Adaptive query execution uses that to change the rest of the plan.',
      progress: 0.3,
    },
    {
      id: 'split',
      short: 'Skew split',
      kind: 'technique',
      scene: 'aqe',
      metrics: { max: 2, idle: 0, dim: 5, scale: 200000000 },
      metricFocus: ['max', 'dim'],
      callout: { kind: 'notice', text: 'Only the hot partition is split, and only its matching dimension rows are copied. B is untouched.' },
      title: 'AQE splits the hot partition',
      body: 'Spark sees that partition A is far bigger than the median. It cuts A into four parts and copies the A dimension row to each. Four tasks share the work.',
      progress: 0.55,
    },
    {
      id: 'deeper',
      short: 'Settings',
      kind: 'technique',
      scene: 'aqe-rule',
      metrics: { max: 2, idle: 0, dim: 5, scale: 200000000 },
      callout: {
        kind: 'pitfall',
        text: 'AQE skew handling is for shuffled joins. It does not split a skewed groupBy, and it needs a shuffle to measure.',
      },
      title: 'When AQE calls a partition skewed',
      body: 'A partition is skewed when it is more than 5× the median and over 256 MB. Both are settings. AQE is on by default since Spark 3.2, and stays on in Spark 4.',
      progress: 0.8,
      code: {
        language: 'sql',
        title: 'The defaults, written out',
        source: `SET spark.sql.adaptive.enabled = true;
SET spark.sql.adaptive.skewJoin.enabled = true;
SET spark.sql.adaptive.skewJoin.skewedPartitionFactor = 5;
SET spark.sql.adaptive.skewJoin.skewedPartitionThresholdInBytes = 256MB;`,
        highlight: [3, 4],
      },
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'aqe',
      metrics: { max: 2, idle: 0, dim: 5, scale: 200000000 },
      callout: { kind: 'interview', text: '"First I check AQE is on and the partition crosses its thresholds. I salt by hand only when AQE cannot help."' },
      title: 'Check yourself',
      body: 'Two questions. Pick before you look.',
      quiz: [
        {
          prompt: 'When does AQE make its decisions?',
          choices: ['Before the job starts', 'At stage boundaries, from real shuffle statistics', 'After the job, for the next run'],
          answer: 1,
          explain: 'AQE waits for a shuffle to finish so it can measure partitions, then re-plans the remaining stages.',
        },
        {
          prompt: 'A skewed groupBy("customer_id").agg(...) is slow. Will AQE’s skew join split fix it?',
          choices: ['Yes', 'No, skew join handling is for joins'],
          answer: 1,
          explain: 'Skewed aggregations need another fix, such as a two-step aggregation with a salt.',
        },
      ],
      progress: 1,
    },
  ],
}

const salting: LessonModule = {
  id: 'spark-salting',
  title: 'Salting when AQE is not enough',
  summary: 'Add a random salt to the hot key so it spreads, and copy the small side once per salt.',
  topicGroupId: 'spark',
  level: 'optimize',
  prereqs: ['spark-aqe'],
  eyebrow: 'Spark',
  durationMin: 3,
  accent: 'var(--danger-soft)',
  Visual: SkewSaltVisual,
  metrics: SKEW_METRICS,
  learn: [
    { text: 'When to salt by hand', stepId: 'refresh' },
    { text: 'How a salt splits the hot key', stepId: 'salt' },
    { text: 'The cost: a dimension N times bigger', stepId: 'join' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'pile',
      metrics: { max: 4, idle: 2, dim: 2, scale: 800000000 },
      title: 'Before we start',
      body: 'This lesson builds on AQE splits skewed partitions. Answer from memory.',
      quiz: [
        {
          prompt: 'What does AQE need before it can split a skewed partition?',
          choices: ['A hint in the SQL', 'Runtime shuffle statistics from a finished stage', 'A broadcast table'],
          answer: 1,
          explain: 'AQE measures real partition sizes after a shuffle. Without that, it cannot see the skew.',
        },
      ],
      progress: 0.1,
    },
    {
      id: 'refresh',
      short: 'Why by hand',
      kind: 'concept',
      scene: 'pile',
      metrics: { max: 4, idle: 2, dim: 2, scale: 800000000 },
      callout: { kind: 'key', text: 'Salt when AQE is off, the skew sits under its thresholds, or the skew is in an aggregation.' },
      title: 'Sometimes you spread the key yourself',
      body: 'The idea is simple. If key A is too big for one task, make it several keys: A·0, A·1, A·2, A·3. Then the hash sends them to different tasks.',
      progress: 0.28,
    },
    {
      id: 'salt',
      short: 'Salt',
      kind: 'technique',
      metrics: { max: 2, idle: 0, dim: 8, scale: 200000000 },
      metricFocus: ['dim', 'max'],
      callout: { kind: 'key', text: 'Salt the big side randomly. Copy the small side once per salt value so every row still finds its match.' },
      title: 'Salt splits the hot key',
      body: 'Each fact row gets a random salt from 0 to N-1. The dimension is copied once per salt, so A·2 on the fact side still finds A·2 on the dimension side.',
      progress: 0.5,
      code: {
        language: 'python',
        title: 'Salt the fact and replicate the dimension',
        source: `from pyspark.sql.functions import col, floor, rand

N = 4
salts = spark.range(N).select(col("id").alias("salt"))
salted_facts = facts.withColumn("salt", floor(rand() * N).cast("long"))
salted_dim = dim.crossJoin(salts)`,
        highlight: [5, 6],
      },
    },
    {
      id: 'join',
      short: 'Join on salt',
      kind: 'result',
      metrics: { max: 2, idle: 0, dim: 8, scale: 200000000 },
      metricFocus: ['scale'],
      callout: { kind: 'pitfall', text: 'The dimension grew from 2 rows to 8. Salt every key and the small side grows N times. Salt only the hot keys if you can.' },
      title: 'Join on the key plus the salt',
      body: 'The match spreads across four tasks. Drop the salt afterwards so downstream rows look unsalted.',
      progress: 0.74,
      code: {
        language: 'python',
        title: 'Match, then drop the salt',
        source: `(
    salted_facts.join(salted_dim, ["customer_id", "salt"])
    .drop("salt")
)`,
      },
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'join',
      metrics: { max: 2, idle: 0, dim: 8, scale: 200000000 },
      callout: { kind: 'interview', text: '"Salting turns one hot key into N keys. The price is copying the small side N times, so I salt only the hot keys."' },
      title: 'Check yourself',
      body: 'Two questions. Pick before you look.',
      quiz: [
        {
          prompt: 'Why must the dimension be copied once per salt value?',
          choices: [
            'To make it a broadcast',
            'So every salted fact row still has a matching row on the other side',
            'To sort it',
          ],
          answer: 1,
          explain: 'A·3 on the fact side only joins if A·3 exists on the dimension side.',
        },
        {
          prompt: 'N = 10 salts over a 5M-row dimension. How big is the salted dimension?',
          choices: ['5M', '50M', '500K'],
          answer: 1,
          explain: 'Every dimension row is copied once per salt: 5M × 10 = 50M rows.',
        },
      ],
      progress: 1,
    },
  ],
}

export const sparkLessons: LessonModule[] = [
  core.cluster,
  core.lazy,
  core.partitions,
  core.narrowWide,
  core.repartitionCoalesce,
  shuffle,
  broadcast,
  skew,
  aqe,
  salting,
]
