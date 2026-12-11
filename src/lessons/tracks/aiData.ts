import { row } from '../../components/table/build'
import { tableVisual } from '../../components/table/tableVisual'
import type { TableFrame } from '../../components/table/types'
import type { LessonModule } from '../types'

/**
 * Data for model training. Four AI data engineer postings in the study
 * (Arcee, poolside, Cohere, Aldea) were about training data, and the 2026
 * design guides ask for feature stores with point-in-time correctness.
 */

const ACCENT = 'var(--track-ai)'

// ---------------------------------------------------------------------------
// Training data: dedupe and quality filters
// ---------------------------------------------------------------------------

const DOCS = [
  ['d1', 'How to reset your password in three steps.', 'en', 412],
  ['d2', 'How to reset your password in 3 steps!', 'en', 405],
  ['d3', 'buy cheap pills buy cheap pills buy cheap', 'en', 41],
  ['d4', 'Contact jane.doe@example.com for refunds.', 'en', 120],
  ['d5', 'How to reset your password in three steps.', 'en', 412],
] as const

const docs = (states: Record<string, 'drop' | 'hl' | 'dim' | 'new'> = {}, tags: Record<string, string> = {}) => ({
  id: 'docs',
  title: 'crawled documents',
  columns: ['id', 'text', 'chars'],
  rows: DOCS.map(([id, text, , chars]) => row(id, [id, text, chars], { state: states[id], tag: tags[id] })),
})

const tdFrames: Record<string, TableFrame> = {
  raw: { tables: [docs()], note: { text: 'Five documents. A model trained on this repeats d1 three times and learns spam.' } },
  exact: {
    tables: [docs({ d5: 'drop' }, { d5: 'same hash' })],
    note: { text: 'Exact dedupe: hash the normalized text, keep the first. Cheap, catches d5.', tone: 'accent' },
  },
  near: {
    tables: [
      docs({ d5: 'drop', d2: 'drop' }, { d5: 'same hash', d2: 'near dup' }),
      {
        id: 'sh',
        title: 'word 3-gram shingles, Jaccard',
        columns: ['pair', 'Jaccard', 'decision'],
        rows: [row('p', ['d1 vs d2', '0.67', '≥ 0.6: duplicate'], { state: 'hl' }), row('q', ['d1 vs d4', '0.0', 'keep both'])],
      },
    ],
    arrows: ['MinHash + LSH at scale'],
    note: { text: 'Near duplicates differ by a word or punctuation. MinHash estimates Jaccard; LSH finds candidate pairs without comparing all n².' },
  },
  filter: {
    tables: [
      docs({ d5: 'drop', d2: 'drop', d3: 'drop' }, { d5: 'same hash', d2: 'near dup', d3: 'repetition' }),
      {
        id: 'q',
        title: 'quality filters',
        columns: ['rule', 'drops'],
        rows: [row('r', ['top word > 30% of words', 'd3']), row('l', ['under 50 characters', '–']), row('lang', ['language ≠ target', '–'])],
      },
    ],
    arrows: ['heuristics'],
    note: { text: 'Cheap heuristics first: length, repetition, language, symbol ratio. Classifiers after.' },
  },
  pii: {
    tables: [
      {
        id: 'out',
        title: 'training set',
        columns: ['id', 'text'],
        rows: [row('d1', ['d1', 'How to reset your password in three steps.']), row('d4', ['d4', 'Contact <EMAIL> for refunds.'], { state: 'new', mark: { 1: 'new' } })],
      },
      { id: 'v', title: 'dataset manifest', columns: ['field', 'value'], rows: [row('v', ['version', 'v2026-03-04']), row('s', ['sources', 'crawl-0301 (hash a91f)']), row('f', ['filters', 'dedupe v3, quality v5, pii v2'])] },
    ],
    arrows: ['version it'],
    note: { text: 'Mask PII, then record exactly what went in so a training run can be reproduced.', tone: 'accent' },
  },
}

const aiTrainingData: LessonModule = {
  id: 'ai-training-data',
  title: 'Training data: dedupe, quality filters, PII and versions',
  summary: 'The pipeline behind an LLM training set: exact then near-duplicate removal with MinHash, cheap quality heuristics, PII masking, and a versioned manifest.',
  topicGroupId: 'ai',
  level: 'new',
  prereqs: ['ai-chunking'],
  eyebrow: 'Data for AI',
  durationMin: 5,
  accent: ACCENT,
  Visual: tableVisual(tdFrames, 'Crawled documents deduplicated exactly and approximately, filtered for quality, masked for PII, and versioned'),
  metrics: [
    { id: 'kept', label: 'Docs kept' },
    { id: 'step', label: 'Stage' },
  ],
  learn: [
    { text: 'Exact dedupe with a hash', stepId: 'exact' },
    { text: 'Near-duplicates with shingles, MinHash and LSH', stepId: 'near' },
    { text: 'Heuristic quality filters', stepId: 'filter' },
    { text: 'PII masking and dataset versions', stepId: 'pii' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'raw',
      metrics: { kept: 5, step: 'raw' },
      title: 'Before we start',
      body: 'Five crawled documents headed for a training set. A quick recall from the chunking lesson:',
      quiz: [
        {
          prompt: 'Why normalize text (case, whitespace) before hashing it for dedupe?',
          choices: ['It makes hashing faster', 'So copies that differ only in formatting get the same hash', 'Hashes need lowercase input'],
          answer: 1,
          explain: 'Two copies that differ only in case or spacing should count as one. Normalizing first makes their hashes equal.',
        },
      ],
      progress: 0.1,
    },
    {
      id: 'exact',
      short: 'Exact',
      kind: 'technique',
      metrics: { kept: 4, step: 'exact dedupe' },
      metricFocus: ['kept'],
      title: 'Exact dedupe: hash the normalized text',
      body: 'Lowercase, collapse whitespace, hash, keep the first of each hash. It is one pass and a set, and it removes the copies that crawls produce most.',
      code: {
        language: 'python',
        title: 'Exact dedupe',
        source: `import hashlib

def key(text):
    norm = " ".join(text.lower().split())
    return hashlib.sha1(norm.encode()).hexdigest()

seen, kept = set(), []
for d in docs:
    k = key(d["text"])
    if k not in seen:
        seen.add(k)
        kept.append(d)`,
        highlight: [4, 10],
      },
      progress: 0.28,
    },
    {
      id: 'near',
      short: 'Near-dup',
      kind: 'technique',
      metrics: { kept: 3, step: 'near dedupe' },
      metricFocus: ['kept'],
      callout: { kind: 'key', text: 'MinHash turns a set of shingles into a short signature whose agreement rate estimates Jaccard similarity.' },
      title: 'Near-duplicates: shingles, Jaccard, MinHash and LSH',
      body: 'd2 differs from d1 by "3" and "!". Split each into word 3-grams and compare sets with Jaccard. At billions of documents you cannot compare every pair, so MinHash signatures plus locality-sensitive hashing bucket likely pairs together.',
      progress: 0.48,
    },
    {
      id: 'filter',
      short: 'Quality',
      kind: 'technique',
      metrics: { kept: 2, step: 'quality filters' },
      metricFocus: ['kept'],
      title: 'Quality filters: cheap heuristics first',
      body: 'Repetition, length, language, and symbol ratios remove most junk for almost no compute. Model-based quality classifiers run after, on what is left. Run ablations to check a filter helps the model, not just the dashboard.',
      progress: 0.66,
    },
    {
      id: 'pii',
      short: 'PII + version',
      kind: 'technique',
      metrics: { kept: 2, step: 'masked, versioned' },
      callout: { kind: 'interview', text: 'Say how you would reproduce a training run: a manifest with sources, hashes and filter versions.' },
      title: 'Mask PII, then version the dataset',
      body: 'Replace emails, phone numbers and keys with placeholders. Record the sources, their hashes, and the filter versions in a manifest, so a model can be traced to exactly the data it saw.',
      progress: 0.84,
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'near',
      metrics: { kept: 2, step: 'masked, versioned' },
      title: 'Check yourself',
      body: 'Pick before you look.',
      quiz: [
        {
          prompt: 'Why use LSH with MinHash on a billion documents?',
          choices: ['To compress the text', 'To find likely duplicate pairs without comparing all n² pairs', 'To translate languages'],
          answer: 1,
          explain: 'LSH bands the signatures so only documents that share a band are compared.',
        },
      ],
      progress: 1,
    },
  ],
}

// ---------------------------------------------------------------------------
// Feature store and point-in-time correctness
// ---------------------------------------------------------------------------

const labels = { id: 'labels', title: 'training labels', columns: ['user', 'label_time', 'churned'], rows: [row('a', ['u1', '03-10', 1]), row('b', ['u2', '03-12', 0])] }

const fsFrames: Record<string, TableFrame> = {
  base: {
    tables: [
      labels,
      {
        id: 'feat',
        title: 'feature: orders_30d (history)',
        columns: ['user', 'as_of', 'orders_30d'],
        rows: [row('1', ['u1', '03-01', 4]), row('2', ['u1', '03-09', 2]), row('3', ['u1', '03-15', 0]), row('4', ['u2', '03-05', 6]), row('5', ['u2', '03-20', 7])],
      },
    ],
    note: { text: 'Labels at a point in time, and a feature that changes over time.' },
  },
  leak: {
    tables: [
      labels,
      {
        id: 'feat',
        title: 'naive join: latest value',
        columns: ['user', 'as_of', 'orders_30d'],
        rows: [row('3', ['u1', '03-15', 0], { state: 'danger', tag: 'future' }), row('5', ['u2', '03-20', 7], { state: 'danger', tag: 'future' })],
      },
    ],
    arrows: ['latest'],
    note: { text: 'Joining the latest value leaks the future: u1’s 0 orders is a consequence of churning.', tone: 'danger' },
  },
  pit: {
    tables: [
      labels,
      {
        id: 'feat',
        title: 'point-in-time join: last value at or before label_time',
        columns: ['user', 'as_of', 'orders_30d'],
        rows: [row('2', ['u1', '03-09', 2], { state: 'new' }), row('4', ['u2', '03-05', 6], { state: 'new' })],
      },
    ],
    arrows: ['as of'],
    note: { text: 'Each label sees only what was known at its time. The same rule a Type 2 dimension join uses.', tone: 'accent' },
  },
  store: {
    tables: [
      {
        id: 'fs',
        title: 'one definition, two stores',
        columns: ['store', 'holds', 'serves'],
        rows: [row('off', ['offline (lakehouse table)', 'full history by as_of', 'point-in-time training sets']), row('on', ['online (key-value)', 'latest value per user', 'model at request time, ms latency'])],
      },
    ],
    note: { text: 'Both are written from one feature definition, so training and serving compute the same thing.', tone: 'accent' },
  },
}

const aiFeatureStore: LessonModule = {
  id: 'ai-feature-store',
  title: 'Feature stores: point-in-time joins and training-serving skew',
  summary: 'Training rows must see features as of the label time, not the latest value. A feature store writes one definition to an offline history and an online store so training and serving agree.',
  topicGroupId: 'ai',
  level: 'optimize',
  prereqs: ['model-point-in-time'],
  eyebrow: 'Data for AI',
  durationMin: 4,
  accent: ACCENT,
  Visual: tableVisual(fsFrames, 'Churn labels joined to a changing feature, first leaking the future, then as of the label time, then served from two stores'),
  metrics: [{ id: 'leak', label: 'Future leakage' }],
  learn: [
    { text: 'How a latest-value join leaks the future', stepId: 'leak' },
    { text: 'The point-in-time join', stepId: 'pit' },
    { text: 'Offline and online stores from one definition', stepId: 'store' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'base',
      metrics: { leak: null },
      title: 'Before we start',
      body: 'Churn labels and a feature that changes over time. From the modeling track:',
      quiz: [
        {
          prompt: 'Joining a fact to a Type 2 dimension "as of" the fact date picks which version?',
          choices: ['The current version', 'The version valid at the fact date', 'The first version'],
          answer: 1,
          explain: 'The version whose valid_from ≤ date < valid_to. Feature stores use the same rule.',
        },
      ],
      progress: 0.15,
    },
    {
      id: 'leak',
      short: 'Leakage',
      kind: 'pitfall',
      metrics: { leak: 'yes' },
      metricFocus: ['leak'],
      title: 'The latest value leaks the future',
      body: 'Join labels to the current feature value and the model learns from data that did not exist at prediction time. Offline metrics look great; production does not.',
      progress: 0.38,
    },
    {
      id: 'pit',
      short: 'As-of join',
      kind: 'technique',
      metrics: { leak: 'no' },
      metricFocus: ['leak'],
      title: 'Point-in-time join: the last value at or before the label',
      body: 'For each label, take the feature row with the greatest as_of that is at or before label_time. In SQL: a lateral join with ORDER BY as_of DESC LIMIT 1, or ROW_NUMBER over a range join. In Spark: an as-of join.',
      code: {
        language: 'sql',
        title: 'As-of join',
        source: `SELECT l.user_id, l.label_time, f.orders_30d
FROM labels l
LEFT JOIN LATERAL (
  SELECT orders_30d FROM features f
  WHERE f.user_id = l.user_id AND f.as_of <= l.label_time
  ORDER BY f.as_of DESC LIMIT 1
) f ON true;`,
        highlight: [5, 6],
      },
      progress: 0.62,
    },
    {
      id: 'store',
      short: 'Two stores',
      kind: 'concept',
      metrics: { leak: 'no' },
      callout: { kind: 'interview', text: 'Training-serving skew is two code paths computing "the same" feature differently. One definition fixes it.' },
      title: 'One definition, an offline and an online store',
      body: 'The offline store keeps history for point-in-time training sets. The online store keeps the latest value per key for millisecond serving. Writing both from one definition is how you avoid training-serving skew.',
      progress: 0.84,
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'pit',
      metrics: { leak: 'no' },
      title: 'Check yourself',
      body: 'Pick before you look.',
      quiz: [
        {
          prompt: 'A model scores 0.95 AUC offline and 0.70 in production. A likely data cause?',
          choices: ['Too few epochs', 'Features joined without point-in-time correctness, or computed differently at serving', 'The online store is too fast'],
          answer: 1,
          explain: 'Leakage inflates offline metrics; skew between pipelines hurts online. Both are data engineering bugs.',
        },
      ],
      progress: 1,
    },
  ],
}

export const aiDataLessons: LessonModule[] = [aiTrainingData, aiFeatureStore]
