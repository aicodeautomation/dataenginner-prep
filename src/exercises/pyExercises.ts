import type { Exercise, LessonId } from '../lessons/types'
import { pyExercise, r } from './py'

/** Python and PySpark exercises. The starter, tests and model answer are read from exercises/. */
export const pyExercises: Partial<Record<LessonId, Exercise>> = {
  // ---------- Python coding round ----------
  'py-collections': pyExercise('python', 'python/py_collections', {
    minutes: 15,
    prompt:
      'Warm-up coding round. Given a list of clickstream events, write three functions: views per user, users who viewed but never clicked, and the top k users by event count. No pandas.',
    given: ['events: list of {"user": str, "action": "view" | "click"}'],
    rubric: [
      r(2, 'Uses a dict or Counter for counts and sets for membership, each in one pass'),
      r(2, 'never_clicked is a set difference, not a nested loop'),
      r(2, 'top_users breaks ties deterministically (count desc, then user id)'),
      r(1, 'States the time complexity of each function'),
      r(1, 'Handles an empty list and k larger than the user count'),
    ],
    notes:
      'Interviewers watch for O(n) passes and deterministic tie-breaks. Saying "Counter.most_common does not break ties by key, so I sort on (-count, user)" earns the tie-break point.',
  }),
  'py-parse-aggregate': pyExercise('python', 'python/py_parse_aggregate', {
    minutes: 20,
    prompt:
      'Raw purchase logs arrive as text lines. Parse them, skip and count malformed lines, drop exact retries, and return revenue per day and user. Then write a forward fill helper for a sparse sensor series.',
    given: ['line format: "2026-03-01T10:02Z u1 purchase 19.99"', 'an identical line twice is a producer retry'],
    rubric: [
      r(3, 'Rejects malformed lines without crashing (wrong field count, bad amount, bad timestamp) and counts them'),
      r(2, 'Dedupes exact duplicate lines before aggregating'),
      r(2, 'Aggregates with a dict keyed by (day, user) and sorts the output'),
      r(1, 'Rounds money at the end, or mentions Decimal for currency'),
      r(1, 'forward_fill keeps leading None values as None'),
    ],
    notes:
      'This is the "parse a log file" question from Meta, Amazon and Netflix loops. Talk through what counts as malformed before coding; that is half the signal.',
  }),
  'py-heaps-intervals': pyExercise('python', 'python/py_heaps_intervals', {
    minutes: 20,
    prompt:
      'Two algorithm shapes that DE loops ask most. Return the top k keys by count in O(n log k), merge overlapping intervals, and find the most intervals open at the same time (peak concurrent sessions).',
    rubric: [
      r(2, 'top_k uses a heap of size k (heapq.nsmallest or nlargest with a key) and explains O(n log k)'),
      r(2, 'merge_intervals sorts by start and merges in one pass, including touching intervals'),
      r(3, 'max_concurrent uses a sweep line of +1 and -1 events, with ends sorted before starts at the same time'),
      r(1, 'Tests the edge cases: empty input, k = 0, nested intervals'),
    ],
    notes:
      'The sweep line is the trick for concurrency questions ("peak streams", "max meeting rooms"). Sort ends before starts at equal times so back-to-back sessions do not overlap.',
  }),

  // ---------- Streaming ----------
  'stream-producer-keys': pyExercise('python', 'streaming/stream_producer_keys', {
    minutes: 10,
    prompt:
      'You are writing the producer for an order event topic. Every event for the same order must be read in order. Pick a partition for a key, and route a list of events to partitions.',
    rubric: [
      r(3, 'Uses a stable hash (crc32, md5), not Python hash(), which changes per process'),
      r(2, 'Keeps arrival order inside each partition'),
      r(2, 'Explains that order is guaranteed per partition only, so the key decides what stays ordered'),
      r(1, 'Mentions a hot key and what adding partitions does to key placement'),
    ],
    notes:
      'Python randomizes hash() for strings per process, so two producer instances would disagree on partitions. Kafka uses murmur2 for the same reason.',
  }),
  'stream-delivery': pyExercise('python', 'streaming/stream_delivery', {
    minutes: 12,
    prompt:
      'Your consumer is at-least-once: after a crash it may replay a batch it already applied. Build a sink that keeps running totals per account and stays correct under replays.',
    given: ['events: {"event_id", "account", "amount"}'],
    rubric: [
      r(3, 'Records applied event_ids and skips ones already seen, including duplicates inside one batch'),
      r(2, 'Names the pattern: at-least-once delivery plus an idempotent sink gives effectively-once results'),
      r(2, 'Says the seen-set and totals must be committed together (one transaction or one state store)'),
      r(1, 'Mentions bounding the seen-set (TTL or watermark) in a real system'),
    ],
    notes:
      'Exactly-once end to end needs the dedupe state and the output to commit atomically. If they commit separately, a crash between them loses or doubles an update.',
  }),
  'stream-event-time': pyExercise('python', 'streaming/stream_event_time', {
    minutes: 10,
    prompt:
      'A mobile app buffers events offline and uploads them later. Count events per minute by event time and by arrival time, and explain which one a dashboard of user activity should use.',
    rubric: [
      r(2, 'Floors timestamps to the window start with integer division'),
      r(3, 'Explains why event time is correct for activity, and arrival time only shows ingest load'),
      r(2, 'Names the cost of event time: late data means windows are never certainly complete'),
      r(1, 'Leads into watermarks as the answer to "when is a window final"'),
    ],
  }),
  'stream-windows': pyExercise('python', 'streaming/stream_windows', {
    minutes: 20,
    prompt:
      'Implement tumbling, sliding and session windows over a list of event timestamps, the three window types every streaming interview asks you to compare.',
    rubric: [
      r(2, 'Tumbling: each event lands in exactly one window'),
      r(2, 'Sliding: each event lands in size / slide windows, starts aligned to multiples of slide'),
      r(3, 'Sessions: sorts first, starts a new session when the gap is more than the timeout'),
      r(1, 'Says when to use each: fixed reports, moving averages, user visits'),
    ],
    notes:
      'Sessions are the one people get wrong: the window has no fixed size, and unsorted input must be sorted (or buffered by watermark) first.',
  }),
  'stream-watermarks': pyExercise('python', 'streaming/stream_watermarks', {
    minutes: 25,
    prompt:
      'Simulate a streaming engine: tumbling-window counts with a watermark of max event time minus allowed lateness. Emit a window once the watermark passes its end, and drop events for windows already emitted.',
    rubric: [
      r(3, 'Advances the watermark from the max event time seen, never backwards'),
      r(2, 'Emits a window once watermark >= window end, and flushes open windows at the end'),
      r(2, 'Drops (and reports) events for windows already emitted, keeps late events whose window is open'),
      r(1, 'Explains the trade-off: more lateness means more correct counts but later results and more state'),
    ],
    notes:
      'This is Spark Structured Streaming and Flink semantics in 30 lines. In an interview, say what you do with dropped events: a side output or dead-letter table, then a batch correction.',
  }),

  // ---------- AI data engineering ----------
  'ai-embeddings': pyExercise('python', 'ai/ai_embeddings', {
    minutes: 12,
    prompt:
      'You are embedding a large corpus through an API that accepts at most N texts and T tokens per request. Batch the texts in order, and truncate (and report) any single text over the token limit.',
    rubric: [
      r(3, 'Respects both limits and never sends an empty batch'),
      r(2, 'Truncates an oversized text and reports its index rather than failing the whole run'),
      r(2, 'Keeps input order so vectors map back to their chunks'),
      r(1, 'Mentions retries with backoff, rate limits, and caching by content hash so reruns do not pay twice'),
    ],
  }),
  'ai-similarity': pyExercise('python', 'ai/ai_similarity', {
    minutes: 10,
    prompt:
      'Without numpy, write dot product, cosine similarity and a brute-force top k search over a dict of document vectors.',
    rubric: [
      r(2, 'Cosine divides by both norms and rejects zero vectors and mismatched dimensions'),
      r(2, 'top_k is deterministic on ties'),
      r(2, 'Explains that normalized vectors make cosine equal to dot product, which is what vector indexes exploit'),
      r(1, 'Gives the brute-force cost O(n·d) and when you need an ANN index instead'),
    ],
  }),
  'ai-chunking': pyExercise('python', 'ai/ai_chunking', {
    minutes: 15,
    prompt:
      'Write two chunkers for a RAG pipeline: fixed-size word windows with overlap, and heading-aware chunks for markdown that split long sections.',
    rubric: [
      r(2, 'Fixed windows step by size - overlap and validate 0 <= overlap < size'),
      r(2, 'Heading chunks keep the heading with each piece, so retrieved text has its context'),
      r(2, 'Explains the trade-off: small chunks retrieve precisely but lose context; overlap costs storage'),
      r(1, 'Mentions chunk ids and metadata (doc id, position) for citations and updates'),
    ],
  }),
  'ai-rag-ingest': pyExercise('python', 'ai/ai_rag_ingest', {
    minutes: 20,
    prompt:
      'Documents change daily. Given the current chunks of each document and the hashes already in the vector index, plan the upserts and deletes so you only re-embed what changed.',
    rubric: [
      r(3, 'Re-embeds only new or changed chunks, compared by content hash'),
      r(2, 'Deletes chunks of removed documents and the tail chunks of documents that got shorter'),
      r(2, 'Uses a stable hash (sha256), not Python hash()'),
      r(1, 'Says how this runs as a pipeline: CDC or a changed-since watermark on the source, idempotent upserts'),
    ],
    notes:
      'This is the incremental-load lesson applied to a vector store. Stale chunks of deleted documents are the classic RAG bug: answers that cite something no longer true.',
  }),
  'ai-hybrid-search': pyExercise('python', 'ai/ai_hybrid_search', {
    minutes: 10,
    prompt:
      'You have a keyword (BM25) ranking and a vector ranking for the same query. Fuse them with reciprocal rank fusion and return the top n.',
    rubric: [
      r(3, 'Implements score = sum of 1 / (k + rank) with rank starting at 1'),
      r(2, 'Handles a document that appears in only one ranking'),
      r(2, 'Explains why RRF uses ranks, not raw scores: BM25 and cosine scores are on different scales'),
      r(1, 'Mentions when keyword search wins: ids, error codes, rare names'),
    ],
  }),
  'ai-retrieval-eval': pyExercise('python', 'ai/ai_retrieval_eval', {
    minutes: 12,
    prompt:
      'Before shipping a new chunking strategy you need numbers. Given a golden set of questions with relevant doc ids and the retriever results, compute recall@k and MRR.',
    rubric: [
      r(2, 'recall@k divides by the number of relevant docs and averages over questions'),
      r(2, 'MRR uses the rank of the first relevant hit, 0 when none'),
      r(2, 'Scores a question with no results as 0 rather than skipping it'),
      r(2, 'Says how to use it: a fixed golden set, run on every index change, alongside answer-level evals'),
    ],
  }),
  'ai-training-data': pyExercise('python', 'ai/ai_training_data', {
    minutes: 25,
    prompt:
      'You are cleaning web text for model training. Drop low-quality docs, exact duplicates after normalizing, and near duplicates (Jaccard of 3-word shingles at or above a threshold) of a doc already kept.',
    rubric: [
      r(2, 'Normalizes before exact dedupe and hashes the normalized text'),
      r(2, 'Shingles and Jaccard are correct, including short texts'),
      r(2, 'Quality filter catches short and repetitive docs'),
      r(2, 'Names the scale fix: MinHash plus LSH instead of comparing every pair, which is O(n²)'),
      r(1, 'Mentions keeping counts of what each filter dropped, so the data team can audit it'),
    ],
  }),

  // ---------- Pipelines and quality ----------
  'pipe-orchestration': pyExercise('python', 'pipelines/pipe_orchestration', {
    minutes: 20,
    prompt:
      'Write the core of a scheduler: order a DAG of tasks so upstreams run first (alphabetical among ready tasks, error on a cycle), then run it with retries, marking tasks downstream of a failure as upstream_failed.',
    rubric: [
      r(3, "Topological sort (Kahn's algorithm) with a heap for deterministic order, and cycle detection"),
      r(2, 'Retries a failing task up to the limit, then marks it failed'),
      r(2, 'Skips tasks whose upstream failed, without attempting them'),
      r(1, 'Connects it to Airflow or Dagster: retries need idempotent tasks'),
    ],
  }),
  'quality-contracts': pyExercise('python', 'pipelines/quality_contracts', {
    minutes: 20,
    prompt:
      'The payments team publishes events under a data contract. Write a validator that lists every violation in a record, and a CI check that flags contract changes that would break consumers.',
    given: ['contract: {"fields": {name: {"type", "required", "min"?, "allowed"?}}}'],
    rubric: [
      r(2, 'Validator reports every problem, not just the first, in readable messages'),
      r(2, 'Type check does not accept bool as int'),
      r(3, 'Breaking changes: removed field, changed type, new required field; adding an optional field is safe'),
      r(1, 'Says where it runs: producer CI blocks the merge, consumer side quarantines bad records'),
    ],
    notes:
      'A contract moves quality checks to the producer, before bad data ships. The breaking-change rules are the same ones schema registries apply as "backward compatible".',
  }),

  // ---------- PySpark ----------
  'spark-lazy': pyExercise('pyspark', 'spark/spark_lazy', {
    minutes: 10,
    prompt:
      'Build paid revenue by country as a lazy PySpark pipeline. The function must return a DataFrame without running a Spark job; the test checks that no job ran inside it.',
    rubric: [
      r(3, 'Uses only transformations (filter, groupBy, agg); no count, collect or show inside'),
      r(2, 'Filters before aggregating so the filter is pushed down'),
      r(2, 'Explains that the action at the end triggers the whole plan, and why a debugging count() doubles the work'),
    ],
  }),
  'spark-partitions': pyExercise('pyspark', 'spark/spark_partitions', {
    minutes: 10,
    prompt:
      'Repartition events into n partitions by user_id so each user sits in exactly one partition, and report the row count of each partition.',
    rubric: [
      r(3, 'repartition(n, "user_id") hash-partitions by key'),
      r(2, 'Counts rows per partition with spark_partition_id or mapPartitions, not by collecting rows'),
      r(2, 'Explains how a hot user shows up as one oversized partition (skew)'),
    ],
  }),
  'spark-narrow-wide': pyExercise('pyspark', 'spark/spark_narrow_wide', {
    minutes: 12,
    prompt:
      'Compute daily totals of valid events with exactly one shuffle in the physical plan. The test counts Exchange nodes.',
    rubric: [
      r(3, 'Filter and to_date are narrow and come before the single groupBy'),
      r(2, 'Does not add an extra repartition or orderBy that adds a second Exchange'),
      r(2, 'Reads the plan: explains Exchange as the stage boundary'),
    ],
  }),
  'spark-repartition-coalesce': pyExercise('pyspark', 'spark/spark_repartition_coalesce', {
    minutes: 8,
    prompt:
      'A job produces a small result spread over many partitions. Write it as exactly `files` Parquet files without a full shuffle.',
    rubric: [
      r(3, 'Uses coalesce, which merges partitions without a shuffle'),
      r(2, 'Explains when repartition is better: increasing partitions, or balancing very uneven ones'),
      r(1, 'Mentions that coalesce(1) early in a plan can shrink parallelism for the work before it'),
    ],
  }),
  'spark-shuffle': pyExercise('pyspark', 'spark/spark_shuffle', {
    minutes: 12,
    prompt:
      'Join orders to products and sum revenue by category. Ignore orders with an unknown product. Then say where the shuffles are.',
    rubric: [
      r(3, 'Inner join on product_id, revenue as sum(qty * price) by category'),
      r(2, 'Names both shuffles: the join (unless broadcast) and the aggregate'),
      r(2, 'Mentions reducing shuffle size: select needed columns first, pre-aggregate, broadcast the small side'),
    ],
  }),
  'spark-broadcast': pyExercise('pyspark', 'spark/spark_broadcast', {
    minutes: 8,
    prompt:
      'Enrich a large events table with a small countries table, keeping every event. The plan must use a broadcast hash join.',
    rubric: [
      r(3, 'Uses broadcast() on the small side with a left join'),
      r(2, 'Explains what broadcast avoids: shuffling the large table'),
      r(2, 'Knows the limits: the broadcast side must fit in executor memory; autoBroadcastJoinThreshold'),
    ],
  }),
  'spark-skew': pyExercise('pyspark', 'spark/spark_skew', {
    minutes: 20,
    prompt:
      'One customer holds most of the fact rows and the join stalls on one task. Salt the join key: random salt on the facts, the dimension replicated per salt, and the same result as the plain join.',
    rubric: [
      r(3, 'Facts get a random salt in [0, buckets); dims are exploded over every salt value'),
      r(2, 'Joins on (key, salt) and drops the salt, matching the plain join row for row'),
      r(2, 'Mentions AQE skew join handling first (spark.sql.adaptive.skewJoin.enabled) and when manual salting is still needed'),
      r(1, 'Notes the cost: the dimension grows by the bucket count'),
    ],
    notes:
      'Say AQE first: on Spark 3+ it splits skewed partitions automatically. Salting is the answer when AQE is off, for aggregations, or when the skew is extreme.',
  }),
  'medallion-layers': pyExercise('pyspark', 'spark/medallion_silver', {
    minutes: 15,
    prompt:
      'Turn a bronze table of raw orders (string amounts, retries, junk) into silver: typed amount, rows that fail to parse removed, and one row per order_id keeping the latest ingested_at.',
    rubric: [
      r(2, 'Casts with try_cast (or a safe cast) so junk becomes null instead of failing the job'),
      r(2, 'Removes null keys and unparseable amounts'),
      r(3, 'Dedupes with row_number over (partition by order_id order by ingested_at desc)'),
      r(1, 'Says rejected rows should be counted or quarantined, not silently dropped'),
    ],
  }),
  'quality-gate': pyExercise('pyspark', 'spark/quality_gate', {
    minutes: 15,
    prompt:
      'Before publishing a table, check duplicate keys, nulls in required columns and a minimum row count. Publish only if all checks pass, otherwise raise with every failure.',
    rubric: [
      r(3, 'Computes all checks in a single aggregation instead of one job per check'),
      r(2, 'Reports every failure, not just the first'),
      r(2, 'Never calls publish when a check fails (write-audit-publish)'),
      r(1, 'Mentions where the thresholds come from and alerting the owner'),
    ],
  }),
  'storage-partitioning': pyExercise('pyspark', 'spark/storage_partitioning', {
    minutes: 12,
    prompt:
      'Write events partitioned by event date, then read one day so Spark scans only that folder. The test checks the folders and the pruning in the plan.',
    rubric: [
      r(3, 'partitionBy("event_date") on write, a filter on event_date on read'),
      r(2, 'Explains partition pruning and why filtering on to_date(event_ts) instead would scan everything'),
      r(2, 'Picks a low-cardinality partition column and warns about partitioning by user_id'),
    ],
  }),
  'storage-small-files': pyExercise('pyspark', 'spark/storage_small_files', {
    minutes: 12,
    prompt:
      'A streaming job left thousands of tiny Parquet files. Compact the folder into right-sized files and return how many were written.',
    rubric: [
      r(3, 'Computes the file count from rows (or bytes) and repartitions to it'),
      r(2, 'Explains why small files hurt: per-file open and metadata cost, slow listing, poor compression'),
      r(2, 'Mentions table-format compaction (Iceberg rewrite_data_files, Delta OPTIMIZE) as the production answer'),
    ],
  }),
}
