import type { SceneFrame } from '../components/scene/types'
import type { FC } from 'react'

export type LessonId =
  | 'sql-query-order'
  | 'sql-where-having'
  | 'sql-null-logic'
  | 'sql-join-types'
  | 'sql-join-fanout'
  | 'sql-window-vs-groupby'
  | 'sql-case-pivot'
  | 'sql-ranking-ties'
  | 'sql-top-n'
  | 'sql-dedupe-latest'
  | 'sql-lag-lead'
  | 'sql-running-totals'
  | 'sql-gaps-islands'
  | 'model-grain'
  | 'model-star'
  | 'model-double-count'
  | 'model-scd-types'
  | 'model-oltp-olap'
  | 'model-star-snowflake'
  | 'model-fact-types'
  | 'model-surrogate-keys'
  | 'model-point-in-time'
  | 'storage-lake-warehouse'
  | 'storage-row-columnar'
  | 'storage-file-formats'
  | 'storage-partitioning'
  | 'storage-small-files'
  | 'storage-table-formats'
  | 'pipe-etl-elt'
  | 'pipe-incremental'
  | 'pipe-idempotency'
  | 'pipe-orchestration'
  | 'pipe-backfills'
  | 'pipe-dbt'
  | 'cdc-basics'
  | 'cdc-apply-merge'
  | 'medallion-layers'
  | 'quality-gate'
  | 'spark-cluster'
  | 'spark-lazy'
  | 'spark-partitions'
  | 'spark-narrow-wide'
  | 'spark-repartition-coalesce'
  | 'spark-shuffle'
  | 'spark-broadcast'
  | 'spark-skew'
  | 'spark-aqe'
  | 'spark-salting'
  | 'stream-batch-micro'
  | 'stream-log'
  | 'stream-producer-keys'
  | 'stream-delivery'
  | 'stream-event-time'
  | 'stream-windows'
  | 'stream-watermarks'
  | 'ai-embeddings'
  | 'ai-similarity'
  | 'ai-chunking'
  | 'ai-rag-ingest'
  | 'ai-vector-index'
  | 'ai-hybrid-search'
  | 'ai-retrieval-eval'
  | 'ai-training-data'
  | 'ai-feature-store'
  | 'py-collections'
  | 'py-parse-aggregate'
  | 'py-heaps-intervals'
  | 'quality-contracts'
  | 'quality-observability'
  | 'design-framework'
  | 'design-clickstream'
  | 'cost-reasoning'
  | 'behavioral-incident'
  | 'behavioral-tradeoffs'

/** Where a lesson sits on its track's ladder. */
export type LessonLevel = 'basics' | 'mechanics' | 'optimize' | 'new'

export type TopicGroupId =
  | 'sql'
  | 'python'
  | 'modeling'
  | 'pipelines'
  | 'spark'
  | 'storage'
  | 'streaming'
  | 'ai'
  | 'system-design'
  | 'behavioral'

export type TopicGroup = {
  id: TopicGroupId
  title: string
  blurb: string
}

export type StepCode = {
  language: 'sql' | 'python' | 'text'
  title?: string
  source: string
  /** 1-based line numbers to highlight as the part this step is about. */
  highlight?: number[]
}

/** What role a step plays in the story. Shown as a tag above the title. */
export type StepKind =
  | 'recall'
  | 'problem'
  | 'concept'
  | 'technique'
  | 'pitfall'
  | 'result'
  | 'interview'
  | 'check'

/** A question the learner answers before the explanation is shown. */
export type QuizItem = {
  prompt: string
  choices: string[]
  /** Index into choices. */
  answer: number
  /** Shown once the learner picks, right or wrong. */
  explain: string
}

export type CalloutKind = 'key' | 'notice' | 'pitfall' | 'interview'

export type StepCallout = {
  kind: CalloutKind
  text: string
}

/** A live counter shown above the stage. Values are set per step. */
export type LessonMetric = {
  id: string
  label: string
  unit?: string
}

export type MetricValue = number | string | null

export type LessonStep = {
  id: string
  title: string
  /**
   * One line shown under the animation while this step plays, so the words
   * arrive with the picture. Defaults to the title, which states the step's idea.
   */
  caption?: string
  /** Short label for the step timeline. Defaults to the title. */
  short?: string
  kind?: StepKind
  body: string
  callout?: StepCallout
  /** Metric values at this step, keyed by LessonMetric.id. Missing ids show a dash. */
  metrics?: Record<string, MetricValue>
  /** Metric ids that changed in a way worth calling out (drawn in the accent). */
  metricFocus?: string[]
  progress: number
  code?: StepCode
  flowId?: string
  /**
   * The scene frame the visual draws for this step. Defaults to the step id.
   * Lets several small lessons share one animated scene.
   */
  scene?: string
  /** Retrieval practice: a recall step has one question, a check step has one or two. */
  quiz?: QuizItem[]
  /**
   * Set when a teaching step deliberately keeps the previous picture (for
   * example, a step that only shows code). Tests require a reason.
   */
  holdScene?: string
}

export type LearnItem = {
  text: string
  /** The step that teaches it. The item ticks once the learner reaches that step. */
  stepId: string
}

export type LessonVisualProps = {
  stepIndex: number
  playing: boolean
  stepId?: string
  flowId?: string
}

/** A lesson visual plus the scene ids it can draw, so tests can catch a step with no scene. */
export type SceneVisual = FC<LessonVisualProps> & {
  scenes: readonly string[]
  /**
   * The flat-scene frame for a scene id. When present, the lesson player
   * interpolates between frames so play, pause and scrub are frame-exact.
   */
  frameAt?: (sceneId: string) => SceneFrame
}

export type LessonModule = {
  id: LessonId
  title: string
  summary: string
  topicGroupId: TopicGroupId
  level: LessonLevel
  /** Lessons this one builds on. Its recall step asks about one of them. */
  prereqs?: LessonId[]
  eyebrow: string
  durationMin: number
  accent: string
  steps: LessonStep[]
  metrics?: LessonMetric[]
  learn?: LearnItem[]
  Visual: SceneVisual
  /**
   * The timed interview-style exercise the lesson ends with. Attached by the
   * registry from src/exercises; tests require every lesson to have one.
   */
  exercise?: Exercise
}

/** How the exercise is answered and checked. */
export type ExerciseKind = 'sql' | 'pyspark' | 'python' | 'design' | 'behavioral' | 'explain'

export type RubricItem = {
  /** What a strong answer does, phrased so the learner can tick it off. */
  text: string
  points: number
}

/** A SQL exercise runs in the browser against Postgres (PGlite) and is checked against expected rows. */
export type SqlCheck = {
  /** DDL and inserts that build the tables. */
  setup: string
  /** Rows the query must return. Compared as strings, in order when ordered is true. */
  expected: Record<string, string | number | null>[]
  ordered?: boolean
  /** Run the learner's statements this many times before checking, to prove a write is idempotent. */
  repeat?: number
  /** Starting point shown in the editor. */
  starter: string
}

/** A Python or PySpark exercise lives in exercises/ and runs with pytest. */
export type PyCheck = {
  /** Path under exercises/, for example "spark/spark_skew". */
  module: string
  starter: string
  tests: string
}

export type Exercise = {
  kind: ExerciseKind
  /** Timebox, in minutes, as in a real round. */
  minutes: number
  /** The interviewer's prompt. */
  prompt: string
  /** Optional facts the candidate is given (schema, scale, constraints). */
  given?: string[]
  rubric: RubricItem[]
  model: {
    /** The answer an interviewer would score full marks, as code or as an outline. */
    language: 'sql' | 'python' | 'text'
    source: string
    /** Why it is right, and what to say out loud. */
    notes?: string
  }
  sql?: SqlCheck
  py?: PyCheck
}

/** A lesson on the topic map that is not built yet. */
export type PlannedLesson = {
  title: string
  level: LessonLevel
  /** How often it comes up in interviews: P0 most loops, P1 common, P2 a differentiator. */
  priority: 'P0' | 'P1' | 'P2'
}
