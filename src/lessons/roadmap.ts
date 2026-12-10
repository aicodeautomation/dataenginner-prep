import { PLANNED_EVIDENCE } from './evidence.generated'
import type { PlannedLesson, TopicGroupId } from './types'

/**
 * Lessons on the topic map that are not built yet, in ladder order. When a
 * lesson ships, remove its line here. The priority written below is replaced by
 * the evidence from the interview study (research/gaps.md): an item no source
 * mentions is cut, one mention makes it P2, two or more P1. P0 is kept for
 * built lessons.
 */
const topicMap: Record<TopicGroupId, PlannedLesson[]> = {
  python: [
    { title: 'Linked lists, strings and graphs: the general DSA round', level: 'mechanics', priority: 'P1' },
    { title: 'Reading and refactoring an unfamiliar codebase', level: 'new', priority: 'P1' },
    { title: 'Coding with an AI assistant: specify, review the diff, test', level: 'new', priority: 'P1' },
  ],
  sql: [
    { title: 'Set operations: UNION versus UNION ALL, EXCEPT', level: 'basics', priority: 'P1' },
    { title: 'CTEs and recursive CTEs for hierarchies', level: 'mechanics', priority: 'P1' },
    { title: 'Date spines: filling missing days', level: 'mechanics', priority: 'P1' },
    { title: 'Retention and cohorts', level: 'mechanics', priority: 'P1' },
    { title: 'Funnels and conversion rates', level: 'mechanics', priority: 'P1' },
    { title: 'Sessionization with a 30-minute gap', level: 'mechanics', priority: 'P1' },
    { title: 'Medians and percentiles', level: 'mechanics', priority: 'P1' },
    { title: 'Join algorithms: nested loop, hash, sort-merge', level: 'optimize', priority: 'P1' },
    { title: 'Reading a plan: pruning and pushdown', level: 'optimize', priority: 'P1' },
    { title: 'Indexes in OLTP versus clustering in a warehouse', level: 'optimize', priority: 'P1' },
    { title: 'Semi-structured data: JSON, VARIANT, UNNEST', level: 'new', priority: 'P1' },
    { title: 'Approximate distinct counts: HyperLogLog', level: 'optimize', priority: 'P2' },
  ],
  modeling: [
    { title: 'Normalization: 1NF to 3NF in one example', level: 'basics', priority: 'P1' },
    { title: 'SCD Types 0, 3, 4 and 6 at a glance', level: 'mechanics', priority: 'P1' },
    { title: 'Conformed dimensions and the bus matrix', level: 'mechanics', priority: 'P1' },
    { title: 'Many-to-many: bridge tables and factless facts', level: 'mechanics', priority: 'P1' },
    { title: 'Junk, degenerate and role-playing dimensions', level: 'mechanics', priority: 'P1' },
    { title: 'Late-arriving dimensions and inferred members', level: 'optimize', priority: 'P1' },
    { title: 'Star versus One Big Table on a columnar warehouse', level: 'new', priority: 'P1' },
    { title: 'Data mesh: domain ownership and data products', level: 'new', priority: 'P1' },
    { title: 'Semantic layers and shared metric definitions', level: 'new', priority: 'P1' },
    { title: 'Data Vault 2.0: hubs, links, satellites', level: 'mechanics', priority: 'P2' },
    { title: 'Activity schema and event modeling', level: 'new', priority: 'P2' },
    { title: 'Feature tables for ML: entity and timestamp keys', level: 'new', priority: 'P2' },
  ],
  storage: [
    { title: 'Row groups, min/max stats and predicate pushdown', level: 'mechanics', priority: 'P1' },
    { title: 'Compression and encoding: dictionary and run-length', level: 'mechanics', priority: 'P1' },
    { title: 'Iceberg, Delta and Hudi compared', level: 'mechanics', priority: 'P1' },
    { title: 'Time travel and schema evolution', level: 'mechanics', priority: 'P1' },
    { title: 'Hidden partitioning and partition evolution', level: 'mechanics', priority: 'P1' },
    { title: 'Compaction, OPTIMIZE and snapshot expiry', level: 'optimize', priority: 'P1' },
    { title: 'Warehouse internals: micro-partitions, clustering, slots', level: 'mechanics', priority: 'P1' },
    { title: 'Catalogs: Hive metastore, Unity, Polaris, the REST catalog', level: 'new', priority: 'P1' },
    { title: 'Copy-on-write, merge-on-read and deletion vectors', level: 'new', priority: 'P1' },
    { title: 'Z-order and liquid clustering', level: 'new', priority: 'P1' },
    { title: 'Bucketing', level: 'mechanics', priority: 'P2' },
    { title: 'Format interop: UniForm, VARIANT and row lineage', level: 'new', priority: 'P2' },
  ],
  pipelines: [
    { title: 'Late-arriving data in batch: reprocessing windows', level: 'mechanics', priority: 'P1' },
    { title: 'Schema drift and schema evolution', level: 'mechanics', priority: 'P1' },
    { title: 'Airflow internals: scheduler, executors, sensors', level: 'mechanics', priority: 'P1' },
    { title: 'PII: masking, access control and GDPR deletes', level: 'mechanics', priority: 'P1' },
    { title: 'dbt incremental strategies: merge, insert_overwrite, microbatch', level: 'optimize', priority: 'P1' },
    { title: 'Data-aware scheduling: Airflow 3 assets and Dagster', level: 'new', priority: 'P1' },
    { title: 'Write-audit-publish with table branches', level: 'new', priority: 'P2' },
    { title: 'Column-level lineage', level: 'mechanics', priority: 'P2' },
  ],
  spark: [
    { title: 'Join strategies: sort-merge, shuffle hash, broadcast', level: 'mechanics', priority: 'P1' },
    { title: 'Catalyst and Tungsten: how a DataFrame gets optimized', level: 'mechanics', priority: 'P1' },
    { title: 'Partition sizing: shuffle partitions and file sizes', level: 'optimize', priority: 'P1' },
    { title: 'Caching and storage levels', level: 'optimize', priority: 'P1' },
    { title: 'Memory, spill and OOM debugging', level: 'optimize', priority: 'P1' },
    { title: 'Python UDFs versus built-ins versus Arrow UDFs', level: 'optimize', priority: 'P1' },
    { title: 'Reading the Spark UI', level: 'optimize', priority: 'P1' },
    { title: 'Spark 4: Spark Connect, VARIANT, ANSI mode', level: 'new', priority: 'P2' },
    { title: 'Single-node engines: DuckDB and Polars', level: 'new', priority: 'P2' },
  ],
  streaming: [
    { title: 'Consumer groups and rebalancing', level: 'mechanics', priority: 'P1' },
    { title: 'Exactly-once: idempotent producers and transactions', level: 'optimize', priority: 'P1' },
    { title: 'State and checkpoints', level: 'optimize', priority: 'P1' },
    { title: 'Stream-stream and stream-table joins', level: 'optimize', priority: 'P1' },
    { title: 'Backpressure and consumer lag', level: 'optimize', priority: 'P1' },
    { title: 'Schema registry and compatibility modes', level: 'mechanics', priority: 'P1' },
    { title: 'Flink, Spark Structured Streaming and Kafka Streams', level: 'mechanics', priority: 'P1' },
    { title: 'Lambda versus Kappa', level: 'mechanics', priority: 'P1' },
    { title: 'Streaming into the lakehouse: table sinks and small files', level: 'new', priority: 'P1' },
    { title: 'Kafka 4: KRaft and share groups', level: 'new', priority: 'P2' },
  ],
  ai: [
    { title: 'Document parsing: PDFs, tables and OCR', level: 'mechanics', priority: 'P1' },
    { title: 'Choosing a vector store: pgvector or a dedicated database', level: 'mechanics', priority: 'P1' },
    { title: 'ANN tradeoffs: recall, latency, memory and quantization', level: 'optimize', priority: 'P1' },
    { title: 'Metadata filters and per-tenant access', level: 'optimize', priority: 'P1' },
    { title: 'Reranking with a cross-encoder', level: 'new', priority: 'P1' },
    { title: 'Re-embed only what changed', level: 'new', priority: 'P1' },
    { title: 'Embedding model upgrades and re-indexing', level: 'optimize', priority: 'P1' },
    { title: 'Evaluating answers: faithfulness and LLM-as-judge', level: 'new', priority: 'P1' },
    { title: 'Training versus serving skew', level: 'mechanics', priority: 'P1' },
    { title: 'Query rewriting and HyDE', level: 'new', priority: 'P2' },
    { title: 'Labeling and dataset versioning', level: 'mechanics', priority: 'P2' },
    { title: 'Data access for agents: MCP and governed tools', level: 'new', priority: 'P2' },
    { title: 'LLM observability: traces, tokens and cost', level: 'new', priority: 'P2' },
  ],
  'system-design': [
    { title: 'Batch or streaming: freshness and cost', level: 'mechanics', priority: 'P1' },
    { title: 'Design RAG over company documents', level: 'new', priority: 'P1' },
    { title: 'The backfill and reprocessing story', level: 'optimize', priority: 'P1' },
  ],
  behavioral: [
    { title: 'Saying no with data', level: 'mechanics', priority: 'P1' },
  ],
}

function withEvidence(items: PlannedLesson[]): PlannedLesson[] {
  return items.flatMap((item) => {
    const n = PLANNED_EVIDENCE[item.title]
    if (n === undefined) return [item]
    if (n === 0) return []
    return [{ ...item, priority: n >= 2 ? ('P1' as const) : ('P2' as const) }]
  })
}

export const plannedLessons = Object.fromEntries(
  Object.entries(topicMap).map(([id, items]) => [id, withEvidence(items)]),
) as Record<TopicGroupId, PlannedLesson[]>

/** Roadmap items the interview study cut: no source mentioned them. */
export const cutFromRoadmap: string[] = Object.values(topicMap)
  .flat()
  .filter((item) => PLANNED_EVIDENCE[item.title] === 0)
  .map((item) => item.title)

/** Tracks shown as later. Every track now has built lessons, so none. */
export const LATER_TRACKS: TopicGroupId[] = []

export const LEVEL_LABEL = {
  basics: 'Basics',
  mechanics: 'Mechanics',
  optimize: 'Optimize',
  new: 'New in 2025–26',
} as const
