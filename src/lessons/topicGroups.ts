import type { TopicGroup } from './types'

export const topicGroups: TopicGroup[] = [
  {
    id: 'sql',
    title: 'SQL',
    blurb: 'Joins, windows, and dedupe under a schema you can point at.',
  },
  {
    id: 'modeling',
    title: 'Data modeling',
    blurb: 'Grain first, then facts, dimensions, and history.',
  },
  {
    id: 'pipelines',
    title: 'Pipelines',
    blurb: 'Incremental loads, CDC, and checks that fail the job.',
  },
  {
    id: 'spark',
    title: 'Spark',
    blurb: 'Shuffles, partitions, and what a hot key does to a stage.',
  },
  {
    id: 'warehousing',
    title: 'Warehousing',
    blurb: 'Table layout, partitions, and how BI reads the model.',
  },
  {
    id: 'streaming',
    title: 'Streaming',
    blurb: 'Offsets, event time, and what late data does to a window.',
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
