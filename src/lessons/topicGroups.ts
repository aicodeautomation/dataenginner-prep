import type { TopicGroup } from './types'

/** Tracks in the order a learner should meet them. Each is a ladder from basics to what is new. */
export const topicGroups: TopicGroup[] = [
  {
    id: 'sql',
    title: 'SQL',
    blurb: 'How a query runs, then joins, windows, dedupe, and reading a plan.',
  },
  {
    id: 'modeling',
    title: 'Data modeling',
    blurb: 'Grain first, then facts, dimensions, and history.',
  },
  {
    id: 'storage',
    title: 'Storage and lakehouse',
    blurb: 'Columnar files, partitions, table formats, and deletion vectors.',
  },
  {
    id: 'pipelines',
    title: 'Pipelines',
    blurb: 'Incremental loads, idempotency, CDC, and checks that fail the job.',
  },
  {
    id: 'spark',
    title: 'Spark',
    blurb: 'Partitions and shuffles, then broadcast, skew, AQE, and salting.',
  },
  {
    id: 'streaming',
    title: 'Streaming',
    blurb: 'Offsets, delivery semantics, event time, and late data.',
  },
  {
    id: 'ai',
    title: 'Data for AI',
    blurb: 'Embeddings, chunking, vector indexes, hybrid search, and RAG evals.',
  },
  {
    id: 'system-design',
    title: 'System design',
    blurb: 'Ingest, store, transform, serve, and the backfill story.',
  },
  {
    id: 'behavioral',
    title: 'Behavioral',
    blurb: 'Bad data, failed jobs, and the tradeoff you would actually make.',
  },
]
