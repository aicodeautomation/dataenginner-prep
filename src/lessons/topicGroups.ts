import { TRACK_WEIGHT } from './evidence.generated'
import type { TopicGroup } from './types'

/**
 * Every track, each a ladder from basics to what is new. The course shows them
 * in order of interview weight from the interview study (research/matrix.md),
 * heaviest first, so the time a learner spends follows what loops ask.
 */
const groups: TopicGroup[] = [
  {
    id: 'sql',
    title: 'SQL',
    blurb: 'How a query runs, then joins, windows, dedupe, and reading a plan.',
  },
  {
    id: 'python',
    title: 'Python coding',
    blurb: 'Dicts, sets and parsing, then heaps and intervals, timed and tested.',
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
    blurb: 'Incremental loads, idempotency, CDC, quality gates, contracts and observability.',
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
    blurb: 'A framework for the round, a clickstream design, and cost.',
  },
  {
    id: 'behavioral',
    title: 'Behavioral',
    blurb: 'Bad data, failed jobs, and the tradeoff you would actually make.',
  },
]

export const topicGroups: TopicGroup[] = [...groups].sort((a, b) => (TRACK_WEIGHT[b.id] ?? 0) - (TRACK_WEIGHT[a.id] ?? 0))
