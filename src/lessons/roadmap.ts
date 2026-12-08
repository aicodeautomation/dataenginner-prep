import type { PlannedLesson, TopicGroupId } from './types'

/**
 * Lessons on the topic map that are not built yet, in ladder order. Built
 * lessons live in the registry; when one ships, remove its line here.
 */
export const plannedLessons: Record<TopicGroupId, PlannedLesson[]> = {
  sql: [
    { title: 'How a query runs: the logical order', level: 'basics' },
    { title: 'Joins and row counts: fan-out', level: 'basics' },
    { title: 'Latest row per key with QUALIFY', level: 'mechanics' },
    { title: 'Running totals: ROWS versus RANGE', level: 'mechanics' },
    { title: 'Gaps and islands', level: 'mechanics' },
    { title: 'Reading a plan: pruning and pushdown', level: 'optimize' },
  ],
  modeling: [
    { title: 'Surrogate keys and why facts use them', level: 'mechanics' },
    { title: 'Point-in-time join to a Type 2 dimension', level: 'optimize' },
    { title: 'Star versus One Big Table', level: 'new' },
  ],
  storage: [
    { title: 'Row versus columnar: why Parquet', level: 'basics' },
    { title: 'Partitioning and pruning', level: 'basics' },
    { title: 'Row groups and predicate pushdown', level: 'mechanics' },
    { title: 'What a table format adds', level: 'mechanics' },
    { title: 'Time travel and schema evolution', level: 'mechanics' },
    { title: 'Small files and compaction', level: 'optimize' },
    { title: 'Copy-on-write, merge-on-read, deletion vectors', level: 'new' },
    { title: 'Z-order and liquid clustering', level: 'new' },
  ],
  pipelines: [
    { title: 'Full versus incremental loads', level: 'basics' },
    { title: 'Idempotency: append, overwrite, MERGE', level: 'basics' },
    { title: 'Backfills without double counting', level: 'mechanics' },
    { title: 'Data contracts at the source', level: 'new' },
    { title: 'Orchestration and data-aware scheduling', level: 'new' },
  ],
  spark: [
    { title: 'Partitions, tasks, and stages', level: 'basics' },
    { title: 'Narrow versus wide transformations', level: 'basics' },
    { title: 'Memory, spill, and caching', level: 'optimize' },
  ],
  streaming: [
    { title: 'The log: topics, partitions, offsets', level: 'basics' },
    { title: 'Event time versus processing time', level: 'basics' },
    { title: 'Consumer groups and rebalancing', level: 'mechanics' },
    { title: 'At-least-once plus an idempotent sink', level: 'mechanics' },
    { title: 'Tumbling, sliding, and session windows', level: 'mechanics' },
    { title: 'Watermarks and late data', level: 'optimize' },
    { title: 'State and checkpoints', level: 'optimize' },
  ],
  ai: [
    { title: 'Embeddings: similarity as distance', level: 'basics' },
    { title: 'Chunking: size, overlap, structure', level: 'basics' },
    { title: 'The RAG ingestion pipeline', level: 'mechanics' },
    { title: 'Vector indexes: exact, HNSW, IVF', level: 'mechanics' },
    { title: 'Re-embed only what changed', level: 'new' },
    { title: 'Hybrid search with rank fusion', level: 'new' },
    { title: 'Reranking with a cross-encoder', level: 'new' },
    { title: 'Metadata filters and tenant access', level: 'optimize' },
    { title: 'Evaluating retrieval and answers', level: 'new' },
    { title: 'Feature stores and point-in-time correctness', level: 'optimize' },
    { title: 'Training data: dedupe and PII scrubbing', level: 'new' },
  ],
  'system-design': [
    { title: 'Ingest, store, transform, serve', level: 'basics' },
    { title: 'Batch or streaming: freshness and cost', level: 'mechanics' },
    { title: 'Design a clickstream pipeline', level: 'mechanics' },
    { title: 'Design RAG over company documents', level: 'new' },
    { title: 'The backfill and reprocessing story', level: 'optimize' },
  ],
  behavioral: [
    { title: 'Bad data reached a dashboard', level: 'basics' },
    { title: 'A tradeoff: cost, freshness, correctness', level: 'mechanics' },
    { title: 'Saying no with data', level: 'mechanics' },
  ],
}

export const LEVEL_LABEL = {
  basics: 'Basics',
  mechanics: 'Mechanics',
  optimize: 'Optimize',
  new: 'New in 2025–26',
} as const
