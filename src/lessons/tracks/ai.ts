import type { BoxDef, FrameSpec, TokenDef } from '../../components/scene/build'
import { flatVisual } from '../../components/scene/flatVisual'
import type { SceneFrame } from '../../components/scene/types'
import { row } from '../../components/table/build'
import { tableVisual } from '../../components/table/tableVisual'
import type { SceneTable, TableFrame, TableRow } from '../../components/table/types'
import type { LessonModule } from '../types'

const ACCENT = 'var(--track-ai-alt)'

/* ------------------------------------------------------------------ */
/* Embeddings                                                           */
/* ------------------------------------------------------------------ */

const INPUT: BoxDef = { id: 'input', label: 'Text', x: 2, y: 4, w: 30, h: 44 }
const MODEL: BoxDef = { id: 'model', label: 'Model', x: 34, y: 18, w: 13, h: 14 }
const SPACE: BoxDef = { id: 'space', label: 'Vector space', sub: 'shown in 2D', x: 49, y: 4, w: 49, h: 44 }

const SENT = [
  { k: 'refund', text: 'refund policy', at: [62, 18] },
  { k: 'return', text: 'return an item', at: [70, 24] },
  { k: 'cancel', text: 'cancel my order', at: [60, 30] },
  { k: 'gpu', text: 'GPU pricing', at: [88, 42] },
] as const

const embTokens: Record<string, TokenDef> = {
  ...Object.fromEntries(SENT.map((s) => [s.k, { label: s.text, shape: 'outline', hue: 'neutral', w: 15 } satisfies TokenDef])),
  q: { label: 'send it back?', shape: 'filled', hue: 'b', w: 15 },
}
const asText = Object.fromEntries(SENT.map((s, i) => [s.k, { x: 17, y: 13 + i * 6 }])) as FrameSpec['tokens']
const asVec = (hue: 'a' | 'neutral' = 'a') =>
  Object.fromEntries(SENT.map((s, i) => [s.k, { x: s.at[0], y: s.at[1], hue: s.k === 'gpu' ? 'c' : hue, order: i }])) as FrameSpec['tokens']

const embSpecs: Record<string, FrameSpec> = {
  text: {
    boxes: { input: { tone: 'accent' }, model: { tone: 'muted' }, space: { tone: 'muted' } },
    tokens: asText,
    notes: [{ id: 'n', x: 50, y: 52.5, text: 'four pieces of text: computers cannot compare meaning in strings' }],
  },
  model: {
    boxes: { input: {}, model: { tone: 'accent' }, space: { tone: 'muted' } },
    tokens: Object.fromEntries(SENT.map((s, i) => [s.k, { x: 17, y: 13 + i * 6, label: `[${(0.12 * (i + 1)).toFixed(2)}, −0.4, …]`, hue: 'a' as const }])),
    links: [{ id: 'l', from: [32, 25], to: [34, 25], style: 'flow' }],
    notes: [{ id: 'n', x: 50, y: 52.5, text: 'an embedding model maps each text to a fixed-length list of numbers', tone: 'accent' }],
  },
  space: {
    boxes: { input: { tone: 'muted' }, model: {}, space: { tone: 'accent' } },
    tokens: asVec(),
    notes: [{ id: 'n', x: 50, y: 52.5, text: 'similar meanings land close together; unrelated text lands far away', tone: 'accent' }],
  },
  query: {
    boxes: { input: { tone: 'muted' }, model: {}, space: { tone: 'accent' } },
    tokens: { ...asVec(), q: { x: 76, y: 30, tag: 'query' } },
    links: [{ id: 'near', from: [76, 30], to: [70, 24], style: 'dashed' }],
    notes: [{ id: 'n', x: 50, y: 52.5, text: '"send it back?" shares no words with "return an item" but lands next to it', tone: 'accent' }],
  },
  mismatch: {
    boxes: { input: { tone: 'muted' }, model: { tone: 'danger', label: 'Model v2' }, space: { tone: 'danger', sub: 'docs from v1' } },
    tokens: { ...asVec(), q: { x: 87, y: 13, tag: 'v2 query', hue: 'danger' } },
    notes: [{ id: 'n', x: 50, y: 52.5, text: 'a query from a different model lands in a different space: results are noise', tone: 'danger' }],
  },
}

const embLegend: SceneFrame['legend'] = [
  { hue: 'a', shape: 'outline', label: 'support docs' },
  { hue: 'c', shape: 'outline', label: 'unrelated doc' },
  { hue: 'b', shape: 'filled', label: 'query' },
]

const embeddings: LessonModule = {
  id: 'ai-embeddings',
  title: 'Embeddings: text becomes a vector',
  summary: 'An embedding model turns text into a vector so that similar meanings sit close together. Search becomes "find the nearest vectors".',
  topicGroupId: 'ai',
  level: 'basics',
  eyebrow: 'AI engineering',
  durationMin: 4,
  accent: ACCENT,
  Visual: flatVisual([INPUT, MODEL, SPACE], embTokens, embSpecs, 'Support texts embedded into a vector space, with a query landing near its match', embLegend),
  metrics: [
    { id: 'dims', label: 'Dimensions' },
    { id: 'match', label: 'Nearest doc to query' },
  ],
  learn: [
    { text: 'What an embedding is', stepId: 'model' },
    { text: 'Why distance means similarity', stepId: 'space' },
    { text: 'Search by meaning, not words', stepId: 'query' },
    { text: 'One model per index', stepId: 'mismatch' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'text',
      title: 'Before we start',
      body: 'Answer from what you already know.',
      quiz: [
        {
          prompt: 'A user searches "send it back". Keyword search over your help docs finds…',
          choices: ['The "Return an item" page', 'Only pages containing "send" or "back"'],
          answer: 1,
          explain: 'Keyword search matches words, not meaning. Embeddings fix that.',
        },
      ],
      progress: 0.08,
    },
    {
      id: 'text',
      short: 'Text',
      kind: 'problem',
      metrics: { dims: null, match: null },
      callout: { kind: 'interview', text: '"Build search over our support docs that understands paraphrases."' },
      title: 'Strings cannot measure meaning',
      body: '"Refund policy" and "return an item" mean nearly the same thing but share no words. "GPU pricing" shares nothing with either. We need a representation where that closeness is measurable.',
      progress: 0.2,
    },
    {
      id: 'model',
      short: 'Embed',
      kind: 'concept',
      metrics: { dims: 1024, match: null },
      metricFocus: ['dims'],
      callout: { kind: 'key', text: 'Embedding: a fixed-length vector of floats (often 384 to 3,072 numbers) produced by a trained model.' },
      title: 'A model turns text into numbers',
      body: 'An embedding model reads the text and outputs a vector, say 1,024 floats. Every input, a word or a page, gets the same length. The numbers are not readable one by one; only their positions relative to each other matter.',
      progress: 0.34,
    },
    {
      id: 'space',
      short: 'Space',
      kind: 'concept',
      metrics: { dims: 1024, match: null },
      callout: { kind: 'key', text: 'The model is trained so that texts with similar meaning get nearby vectors.' },
      title: 'Close in space means close in meaning',
      body: 'Drawn in two dimensions, the three support texts cluster together and GPU pricing sits far away. Real spaces have hundreds of dimensions, but the idea is the same: distance is dissimilarity.',
      progress: 0.5,
    },
    {
      id: 'query',
      short: 'Query',
      kind: 'technique',
      metrics: { dims: 1024, match: 'return an item' },
      metricFocus: ['match'],
      callout: { kind: 'key', text: 'Semantic search: embed the query with the same model, then return the nearest document vectors.' },
      title: 'Search is "find the nearest vectors"',
      body: 'The query "send it back?" is embedded too. Its nearest neighbour is "return an item", with no word overlap at all. That nearest-neighbour lookup is the retrieval step of RAG.',
      progress: 0.66,
      code: { language: 'python', title: 'Embed and compare', source: `docs = model.embed(["refund policy", "return an item", "cancel my order", "GPU pricing"])
q = model.embed(["send it back?"])[0]
best = max(range(len(docs)), key=lambda i: cosine(q, docs[i]))` },
    },
    {
      id: 'mismatch',
      short: 'Same model',
      kind: 'pitfall',
      metrics: { dims: 1024, match: 'random' },
      metricFocus: ['match'],
      callout: {
        kind: 'pitfall',
        text: 'Vectors from different models, or different versions of one model, are not comparable. Changing models means re-embedding everything.',
      },
      title: 'Documents and queries need the same model',
      body: 'If docs were embedded with v1 and queries with v2, the query lands in a different space and the "nearest" documents are noise. Store the model name and version with every vector.',
      progress: 0.84,
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'query',
      metrics: { dims: 1024, match: 'return an item' },
      callout: { kind: 'interview', text: '"Embed docs and queries with the same model, store the vectors, retrieve by nearest neighbour."' },
      title: 'Check yourself',
      body: 'Two questions. Pick before you look.',
      quiz: [
        {
          prompt: 'Two different texts get very close embeddings. That suggests…',
          choices: ['They share many words', 'They have similar meaning', 'They are the same length'],
          answer: 1,
          explain: 'Embeddings are trained for meaning. Word overlap is neither necessary nor sufficient.',
        },
        {
          prompt: 'You upgrade the embedding model. What must you do with the index?',
          choices: ['Nothing', 'Re-embed all documents with the new model'],
          answer: 1,
          explain: 'Old and new vectors live in different spaces.',
        },
      ],
      progress: 1,
    },
  ],
}

/* ------------------------------------------------------------------ */
/* Similarity                                                           */
/* ------------------------------------------------------------------ */

const VECS = [
  { k: 'A', v: '(6, 8)', len: 10, dot: 50, cos: '1.00', l2: '5.00', n: '(0.6, 0.8)', nl2: '0.00' },
  { k: 'B', v: '(4, 3)', len: 5, dot: 24, cos: '0.96', l2: '1.41', n: '(0.8, 0.6)', nl2: '0.28' },
  { k: 'C', v: '(−3, 4)', len: 5, dot: 7, cos: '0.28', l2: '6.00', n: '(−0.6, 0.8)', nl2: '1.20' },
]

const simTable = (cols: ('len' | 'dot' | 'cos' | 'l2' | 'n' | 'nl2')[], best?: string, focus?: number): SceneTable => {
  const names = { len: 'length', dot: 'q · d', cos: 'cosine', l2: 'L2 distance', n: 'normalized', nl2: 'L2 after normalizing' }
  return {
    id: 'sim',
    title: 'query q = (3, 4), length 5',
    columns: ['doc', 'vector', ...cols.map((c) => names[c])],
    rows: VECS.map((d) => row(d.k, [d.k, d.v, ...cols.map((c) => d[c])], { state: d.k === best ? 'hl' : undefined, tag: d.k === best ? 'ranked 1st' : undefined })),
    newCols: focus !== undefined ? [focus] : undefined,
  }
}

const simFrames: Record<string, TableFrame> = {
  vectors: { tables: [simTable(['len'])], note: { text: 'A points the same way as q but is twice as long; B is close by; C points elsewhere' } },
  dot: { tables: [simTable(['len', 'dot'], 'A', 3)], note: { text: 'dot product rewards both direction and length', tone: 'accent' } },
  cosine: { tables: [simTable(['len', 'dot', 'cos'], 'A', 4)], note: { text: 'cosine = dot / (|q| × |d|): direction only, length ignored', tone: 'accent' } },
  l2: { tables: [simTable(['cos', 'l2'], 'B', 3)], note: { text: 'L2 distance ranks B first: A is far away because it is long', tone: 'danger' } },
  normalize: { tables: [simTable(['n', 'cos', 'nl2'], 'A', 4)], note: { text: 'after normalizing to length 1, dot = cosine and L2 gives the same ranking', tone: 'accent' } },
}

const similarity: LessonModule = {
  id: 'ai-similarity',
  title: 'Similarity: cosine, dot product, L2 and normalization',
  summary: 'Cosine compares direction, dot product adds length, L2 measures straight-line distance. Normalize vectors and all three agree.',
  topicGroupId: 'ai',
  level: 'basics',
  prereqs: ['ai-embeddings'],
  eyebrow: 'AI engineering',
  durationMin: 4,
  accent: ACCENT,
  Visual: tableVisual(simFrames, 'Three document vectors ranked against a query by dot product, cosine and L2 distance'),
  metrics: [
    { id: 'metric', label: 'Metric' },
    { id: 'top', label: 'Top result' },
  ],
  learn: [
    { text: 'Dot product', stepId: 'dot' },
    { text: 'Cosine similarity', stepId: 'cosine' },
    { text: 'L2 distance', stepId: 'l2' },
    { text: 'Why normalizing makes them agree', stepId: 'normalize' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'vectors',
      title: 'Before we start',
      body: 'This lesson builds on Embeddings. Answer from memory.',
      quiz: [
        {
          prompt: 'In embedding space, similar meaning shows up as…',
          choices: ['Similar vector length', 'Vectors that are close or point the same way', 'Equal first numbers'],
          answer: 1,
          explain: 'This lesson pins down "close" with three formulas.',
        },
      ],
      progress: 0.08,
    },
    {
      id: 'vectors',
      short: 'Vectors',
      kind: 'concept',
      metrics: { metric: null, top: null },
      callout: { kind: 'notice', text: 'Two dimensions keep the arithmetic readable. Every formula works the same in 1,024.' },
      title: 'A query and three documents',
      body: 'q is (3, 4). A is (6, 8): same direction, twice as long. B is (4, 3): a slightly different direction, same length as q. C is (−3, 4): a very different direction.',
      progress: 0.2,
    },
    {
      id: 'dot',
      short: 'Dot product',
      kind: 'concept',
      metrics: { metric: 'dot', top: 'A' },
      metricFocus: ['top'],
      callout: { kind: 'key', text: 'Dot product: multiply matching numbers and add. Large when vectors align and when they are long.' },
      title: 'Dot product: alignment times length',
      body: 'q·A = 3×6 + 4×8 = 50, q·B = 24, q·C = 7. A wins, partly because it is long. If some documents get longer vectors, they win more often.',
      progress: 0.36,
    },
    {
      id: 'cosine',
      short: 'Cosine',
      kind: 'concept',
      metrics: { metric: 'cosine', top: 'A' },
      callout: { kind: 'key', text: 'Cosine similarity: dot product divided by both lengths. 1 = same direction, 0 = unrelated, −1 = opposite.' },
      title: 'Cosine: direction only',
      body: 'Dividing by the lengths removes size: A scores 1.00 because it points exactly where q points, B 0.96, C 0.28. Most text embeddings are compared this way.',
      progress: 0.52,
    },
    {
      id: 'l2',
      short: 'L2 distance',
      kind: 'pitfall',
      metrics: { metric: 'L2', top: 'B' },
      metricFocus: ['top'],
      callout: { kind: 'pitfall', text: 'On unnormalized vectors the metrics can disagree. A mismatched metric silently lowers retrieval quality.' },
      title: 'L2 distance can disagree',
      body: 'Euclidean distance is the straight line between the points. A is 5 away from q because it is long; B is only 1.41 away. So L2 ranks B first while cosine ranks A first.',
      progress: 0.68,
    },
    {
      id: 'normalize',
      short: 'Normalize',
      kind: 'technique',
      metrics: { metric: 'any', top: 'A' },
      metricFocus: ['top'],
      callout: {
        kind: 'interview',
        text: '"Normalize to unit length, then use dot product (inner product): it equals cosine and is the fastest to compute."',
      },
      title: 'Normalize, and all three agree',
      body: 'Scale every vector to length 1. Now dot product equals cosine, and L2 distance is a function of cosine, so all rank A, B, C. Many models already output unit vectors; check the model card and use the metric it recommends.',
      progress: 0.84,
      code: { language: 'python', title: 'Normalize once, at write time', source: `v = v / np.linalg.norm(v)
# pgvector: ORDER BY embedding <#> :q   (negative inner product)` },
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'normalize',
      metrics: { metric: 'any', top: 'A' },
      callout: { kind: 'interview', text: '"Cosine ignores length; on unit vectors cosine, dot product and L2 give the same ranking."' },
      title: 'Check yourself',
      body: 'Two questions. Pick before you look.',
      quiz: [
        {
          prompt: 'Two vectors point the same way, one is 3 times longer. Cosine similarity?',
          choices: ['1', '3', '0.33'],
          answer: 0,
          explain: 'Cosine only looks at direction.',
        },
        {
          prompt: 'Your vectors are normalized. Which metric is cheapest and still correct?',
          choices: ['Dot product', 'L2 with a square root'],
          answer: 0,
          explain: 'On unit vectors the dot product is the cosine, without dividing by lengths.',
        },
      ],
      progress: 1,
    },
  ],
}

/* ------------------------------------------------------------------ */
/* Chunking                                                             */
/* ------------------------------------------------------------------ */

const DOC = [
  { k: 'h1', text: '# Returns', head: true },
  { k: 's1', text: 'Items can be returned within 30 days.' },
  { k: 's2', text: 'Refunds are issued within 14 days of receiving the item.' },
  { k: 'h2', text: '# Shipping', head: true },
  { k: 's3', text: 'Standard shipping takes 3 to 5 days.' },
  { k: 's4', text: 'Express orders ship the same day before 2 pm.' },
]

const chunkTable = (assign: (k: string) => string, opts: { danger?: string[]; prefix?: (k: string) => string } = {}): SceneTable => ({
  id: 'doc',
  title: 'help/policies.md',
  columns: ['text', 'chunk'],
  rows: DOC.map((d) =>
    row(d.k, [opts.prefix ? opts.prefix(d.k) + d.text : d.text, assign(d.k)], {
      group: assign(d.k),
      state: opts.danger?.includes(d.k) ? 'danger' : d.head ? 'dim' : undefined,
    }),
  ),
  groups: Object.fromEntries(DOC.map((d) => [assign(d.k), assign(d.k)])),
})

const chunkFrames: Record<string, TableFrame> = {
  doc: { tables: [chunkTable(() => 'whole doc')], note: { text: 'a real policy file is 40 pages; here, two sections' } },
  whole: {
    tables: [chunkTable(() => 'whole doc', { danger: ['s2'] })],
    note: { text: 'one vector for 40 pages: the refund sentence is averaged away, and the LLM gets 40 pages', tone: 'danger' },
  },
  fixed: {
    tables: [
      {
        id: 'doc',
        title: 'fixed 12-word chunks',
        columns: ['chunk', 'text'],
        rows: [
          row('c1', ['1', '# Returns Items can be returned within 30 days. Refunds are issued']),
          row('c2', ['2', 'within 14 days of receiving the item. # Shipping Standard'], { state: 'danger' }),
          row('c3', ['3', 'shipping takes 3 to 5 days. Express orders ship the same day…']),
        ],
      },
    ],
    note: { text: 'fixed-size cuts split "Refunds are issued | within 14 days": neither chunk answers the question', tone: 'danger' },
  },
  overlap: {
    tables: [
      {
        id: 'doc',
        title: 'fixed chunks with overlap',
        columns: ['chunk', 'text'],
        rows: [
          row('c1', ['1', '# Returns Items can be returned within 30 days. Refunds are issued']),
          row('c2', ['2', 'Refunds are issued within 14 days of receiving the item. # Shipping'], { state: 'new', mark: { 1: 'new' } }),
          row('c3', ['3', '# Shipping Standard shipping takes 3 to 5 days. Express orders…']),
        ],
      },
    ],
    note: { text: 'overlapping the edges by 10–20% keeps boundary sentences whole in at least one chunk', tone: 'accent' },
  },
  structure: {
    tables: [chunkTable((k) => (k === 'h1' || k === 's1' || k === 's2' ? 'Returns' : 'Shipping'), { prefix: (k) => (k.startsWith('s') ? (k < 's3' ? '[Returns] ' : '[Shipping] ') : '') })],
    note: { text: 'split on headings and paragraphs, and prefix each chunk with its section title', tone: 'accent' },
  },
  size: {
    tables: [
      { id: 'sz', title: 'chunk size trade-off', columns: ['', 'small (~100 tokens)', 'large (~1,000 tokens)'], rows: [
        row('p', ['retrieval precision', 'high: one idea per vector', 'low: many ideas averaged'], { mark: { 1: 'new', 2: 'danger' } }),
        row('c', ['context for the answer', 'thin, may miss surroundings', 'rich'], { mark: { 1: 'danger', 2: 'new' } }),
        row('n', ['vectors to store', 'many', 'few']),
      ] },
    ],
    note: { text: 'common start: 300–800 tokens, 10–20% overlap, then tune with a retrieval eval' },
  },
}

const chunking: LessonModule = {
  id: 'ai-chunking',
  title: 'Chunking: size, overlap and structure-aware splits',
  summary: 'Split documents into pieces small enough to match one idea and big enough to answer with. Follow the document\'s structure and overlap the edges.',
  topicGroupId: 'ai',
  level: 'basics',
  prereqs: ['ai-embeddings'],
  eyebrow: 'AI engineering',
  durationMin: 4,
  accent: ACCENT,
  Visual: tableVisual(chunkFrames, 'A policy document split whole, by fixed size, with overlap and by headings'),
  metrics: [
    { id: 'chunks', label: 'Chunks' },
    { id: 'answer', label: 'Refund answer in one chunk?' },
  ],
  learn: [
    { text: 'Why not embed whole documents', stepId: 'whole' },
    { text: 'Fixed-size chunks and their failure', stepId: 'fixed' },
    { text: 'Overlap', stepId: 'overlap' },
    { text: 'Structure-aware splits with context', stepId: 'structure' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'doc',
      title: 'Before we start',
      body: 'This lesson builds on Embeddings. Answer from memory.',
      quiz: [
        {
          prompt: 'An embedding is one vector per…',
          choices: ['Word', 'Input text, whatever its length', 'Page of a PDF only'],
          answer: 1,
          explain: 'So the size of what you embed decides how much meaning gets squeezed into one vector.',
        },
      ],
      progress: 0.08,
    },
    {
      id: 'doc',
      short: 'Document',
      kind: 'concept',
      metrics: { chunks: 1, answer: null },
      callout: { kind: 'interview', text: '"Users ask: how long do refunds take? The answer is one sentence in a 40-page policy."' },
      title: 'Answers live in small parts of big documents',
      body: 'A help center policy has many sections. The question "how long do refunds take" is answered by one sentence in the Returns section.',
      progress: 0.2,
    },
    {
      id: 'whole',
      short: 'Whole doc',
      kind: 'pitfall',
      metrics: { chunks: 1, answer: 'diluted' },
      metricFocus: ['answer'],
      callout: { kind: 'pitfall', text: 'Embedding models also have input limits, often 512 to 8,000 tokens; longer text is truncated.' },
      title: 'One vector per document dilutes everything',
      body: 'The whole policy as one vector is an average of returns, shipping and everything else, so it matches nothing well. If retrieved, the LLM gets 40 pages to find one sentence.',
      progress: 0.32,
    },
    {
      id: 'fixed',
      short: 'Fixed size',
      kind: 'pitfall',
      metrics: { chunks: 3, answer: 'split' },
      metricFocus: ['chunks'],
      callout: { kind: 'pitfall', text: 'Cutting every N tokens ignores sentences, paragraphs and tables.' },
      title: 'Fixed-size chunks cut ideas in half',
      body: 'Every 12 words, cut. The refund sentence is split across chunks 1 and 2, so "within 14 days" lands with Shipping text and "Refunds are issued" with Returns.',
      progress: 0.46,
    },
    {
      id: 'overlap',
      short: 'Overlap',
      kind: 'technique',
      metrics: { chunks: 3, answer: 'yes' },
      metricFocus: ['answer'],
      callout: { kind: 'key', text: 'Overlap: each chunk repeats the end of the previous one, typically 10 to 20 percent.' },
      title: 'Overlap the edges',
      body: 'With overlap, chunk 2 starts a few words earlier and holds the full refund sentence. It costs some duplicate storage and can return near-duplicate chunks.',
      progress: 0.6,
    },
    {
      id: 'structure',
      short: 'By structure',
      kind: 'technique',
      metrics: { chunks: 2, answer: 'yes' },
      callout: {
        kind: 'notice',
        text: 'Newer: contextual retrieval prepends an LLM-written summary of where the chunk sits; late chunking embeds the whole doc first, then pools per chunk.',
      },
      title: 'Split on structure, add context',
      body: 'Split on headings and paragraphs, so each chunk is one section, and never break a table or code block. Prefix every chunk with its document and section title, so "14 days" still says it is about returns.',
      progress: 0.76,
    },
    {
      id: 'size',
      short: 'Size',
      kind: 'interview',
      metrics: { chunks: 2, answer: 'yes' },
      callout: { kind: 'interview', text: '"Recursive split on headings, then paragraphs, around 500 tokens with overlap. I tune size with recall@k on a labeled set."' },
      title: 'Tune size with an evaluation',
      body: 'Small chunks match precisely but carry little context; large ones carry context but blur matching. A common trick is to retrieve small chunks and pass their parent section to the LLM.',
      progress: 0.88,
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'fixed',
      metrics: { chunks: 3, answer: 'split' },
      callout: { kind: 'interview', text: '"Structure-aware chunks with overlap and section context, sized by eval."' },
      title: 'Check yourself',
      body: 'Two questions. Pick before you look.',
      quiz: [
        {
          prompt: 'Retrieval returns chunks that start mid-sentence. Cheapest fix?',
          choices: ['A bigger model', 'Split on sentence or paragraph boundaries, with overlap', 'More chunks per query'],
          answer: 1,
          explain: 'The chunks themselves are broken. Fix the splitter.',
        },
        {
          prompt: 'A chunk says "within 14 days" with no topic. What helps retrieval?',
          choices: ['Prefix it with its document and section title', 'Make it shorter'],
          answer: 0,
          explain: 'The heading gives the vector the context the sentence lacks.',
        },
      ],
      progress: 1,
    },
  ],
}

/* ------------------------------------------------------------------ */
/* RAG ingestion pipeline                                               */
/* ------------------------------------------------------------------ */

type Stage = 'parse' | 'chunk' | 'embed' | 'upsert'
const STAGES: Stage[] = ['parse', 'chunk', 'embed', 'upsert']
const strip = (done: number) => ({ tables: [], clauses: STAGES.map((s, i) => ({ label: s.toUpperCase(), state: i < done ? ('done' as const) : i === done ? ('active' as const) : ('todo' as const) })) })

const CH = [
  { id: 'policies#0', text: '[Returns] Items can be returned…', vec: '[0.12, −0.40, …]', hash: 'a1f…' },
  { id: 'policies#1', text: '[Returns] Refunds are issued within 14 days…', vec: '[0.09, −0.37, …]', hash: '7c2…' },
  { id: 'policies#2', text: '[Shipping] Standard shipping takes…', vec: '[−0.51, 0.22, …]', hash: '0be…' },
]

const chunkRows = (withVec: boolean, state?: TableRow['state']): SceneTable => ({
  id: 'chunks',
  title: withVec ? 'chunks + vectors' : 'chunks',
  columns: withVec ? ['chunk_id', 'text', 'embedding'] : ['chunk_id', 'text'],
  rows: CH.map((c) => row(c.id, withVec ? [c.id, c.text, c.vec] : [c.id, c.text], { state })),
  newCols: withVec ? [2] : undefined,
})

const store = (opts: { changed?: boolean } = {}): SceneTable => ({
  id: 'store',
  title: 'vector store',
  columns: ['id', 'doc_version', 'content_hash', 'embedding'],
  rows: [
    ...CH.map((c, i) =>
      row(c.id, [c.id, opts.changed && i > 0 ? (i === 1 ? 'v2' : 'v1') : 'v1', opts.changed && i === 1 ? 'e9d…' : c.hash, opts.changed && i === 1 ? '[0.10, −0.35, …]' : c.vec], {
        state: opts.changed ? (i === 1 ? 'new' : 'dim') : 'new',
        tag: opts.changed ? (i === 1 ? 're-embedded' : 'unchanged') : undefined,
      }),
    ),
    ...(opts.changed ? [row('policies#3', ['policies#3', 'v1', '44a…', '[…]'], { state: 'danger', tag: 'section deleted' })] : []),
  ],
})

const ragFrames: Record<string, TableFrame> = {
  parse: {
    ...strip(0),
    tables: [
      { id: 'parsed', title: 'parsed document', columns: ['field', 'value'], rows: [
        row('src', ['source', 'help/policies.pdf']),
        row('txt', ['text', '# Returns\\nItems can be returned…'], { state: 'new' }),
        row('meta', ['metadata', 'title, url, updated_at, access group'], { state: 'new' }),
      ] },
    ],
    note: { text: 'parse PDFs, HTML and docs into clean text plus metadata; tables and headings survive', tone: 'accent' },
  },
  chunk: { ...strip(1), tables: [chunkRows(false, 'new')], note: { text: 'split by structure, each chunk gets a stable id: doc id + position', tone: 'accent' } },
  embed: { ...strip(2), tables: [chunkRows(true)], note: { text: 'batch the chunks through the embedding model; record the model name', tone: 'accent' } },
  upsert: { ...strip(3), tables: [store()], note: { text: 'upsert by chunk id with metadata, so reruns overwrite instead of duplicating', tone: 'accent' } },
  update: {
    ...strip(4),
    tables: [store({ changed: true })],
    note: { text: 'on a doc update, re-embed only changed chunks and delete chunks that no longer exist', tone: 'danger' },
  },
}

const ragIngest: LessonModule = {
  id: 'ai-rag-ingest',
  title: 'The RAG ingestion pipeline: parse, chunk, embed, upsert',
  summary: 'Getting documents into a vector store is a data pipeline: parse, chunk, embed, upsert by stable id, and keep it in sync when sources change.',
  topicGroupId: 'ai',
  level: 'mechanics',
  prereqs: ['ai-chunking', 'pipe-idempotency'],
  eyebrow: 'AI engineering',
  durationMin: 5,
  accent: ACCENT,
  Visual: tableVisual(ragFrames, 'A policy document parsed, chunked, embedded and upserted into a vector store, then updated'),
  metrics: [
    { id: 'chunks', label: 'Chunks in store' },
    { id: 'embedded', label: 'Embeddings computed' },
  ],
  learn: [
    { text: 'Parse to text and metadata', stepId: 'parse' },
    { text: 'Stable chunk ids', stepId: 'chunk' },
    { text: 'Idempotent upserts', stepId: 'upsert' },
    { text: 'Incremental updates and deletes', stepId: 'update' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'parse',
      title: 'Before we start',
      body: 'This lesson builds on Chunking and Idempotency. Answer from memory.',
      quiz: [
        {
          prompt: 'A load job may be retried. What write keeps the target free of duplicates?',
          choices: ['Append', 'Upsert by a stable key'],
          answer: 1,
          explain: 'A vector store is just another sink. The same rule applies.',
        },
      ],
      progress: 0.08,
    },
    {
      id: 'parse',
      short: '1 PARSE',
      kind: 'concept',
      metrics: { chunks: 0, embedded: 0 },
      callout: { kind: 'key', text: 'Garbage in, garbage retrieved. Parsing quality (tables, headings, OCR) caps RAG quality.' },
      title: 'Parse to clean text plus metadata',
      body: 'Extract text from PDFs, HTML and slides, keeping headings and tables. Capture metadata you will filter on later: source URL, title, updated_at, and who is allowed to see it.',
      progress: 0.2,
    },
    {
      id: 'chunk',
      short: '2 CHUNK',
      kind: 'technique',
      metrics: { chunks: 3, embedded: 0 },
      metricFocus: ['chunks'],
      callout: { kind: 'key', text: 'Give each chunk a deterministic id, like doc_id#position, and a hash of its content.' },
      title: 'Chunk with stable ids',
      body: 'Split by structure and prefix section titles. The id policies#1 is the same every run, which is what makes upserts and updates possible.',
      progress: 0.36,
    },
    {
      id: 'embed',
      short: '3 EMBED',
      kind: 'technique',
      metrics: { chunks: 3, embedded: 3 },
      metricFocus: ['embedded'],
      callout: { kind: 'notice', text: 'Embedding APIs are rate-limited and billed per token. Batch requests, retry with backoff, and cache by content hash.' },
      title: 'Embed in batches',
      body: 'Send chunks to the embedding model in batches. Store the model name and version with each vector, since queries must use the same model.',
      progress: 0.5,
    },
    {
      id: 'upsert',
      short: '4 UPSERT',
      kind: 'technique',
      metrics: { chunks: 3, embedded: 3 },
      callout: { kind: 'key', text: 'Upsert by chunk id with metadata. Rerunning the pipeline replaces rows instead of adding copies.' },
      title: 'Upsert into the vector store',
      body: 'Write id, text, embedding and metadata to pgvector, a lakehouse table with a vector index, or a vector database. Because ids are stable, a retried run overwrites the same rows.',
      progress: 0.64,
      code: { language: 'sql', title: 'pgvector upsert', source: `INSERT INTO chunks (id, doc_id, content_hash, embedding, metadata)
VALUES ($1, $2, $3, $4, $5)
ON CONFLICT (id) DO UPDATE
SET content_hash = EXCLUDED.content_hash,
    embedding    = EXCLUDED.embedding,
    metadata     = EXCLUDED.metadata;` , highlight: [3] },
    },
    {
      id: 'update',
      short: 'Updates',
      kind: 'pitfall',
      metrics: { chunks: 3, embedded: 1 },
      metricFocus: ['embedded'],
      callout: {
        kind: 'interview',
        text: '"Incremental: hash each chunk, re-embed only changed hashes, delete chunk ids missing from the new version. Otherwise stale chunks answer questions."',
      },
      title: 'Keep the index in sync with the source',
      body: 'The policy changes. Compare content hashes: only chunk 1 changed, so only it is re-embedded. A section was removed, so its chunk must be deleted, or the assistant keeps quoting a policy that no longer exists.',
      progress: 0.82,
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'update',
      metrics: { chunks: 3, embedded: 1 },
      callout: { kind: 'interview', text: '"It is an ELT pipeline with idempotent upserts, change detection by hash, and deletes."' },
      title: 'Check yourself',
      body: 'Two questions. Pick before you look.',
      quiz: [
        {
          prompt: 'The nightly ingest reruns and search shows each answer twice. Cause?',
          choices: ['The embedding model', 'Chunks were inserted with new random ids instead of upserted by a stable id', 'Too few chunks'],
          answer: 1,
          explain: 'Deterministic ids plus upsert make reruns safe.',
        },
        {
          prompt: 'How do you avoid re-embedding 2 million unchanged chunks each night?',
          choices: ['Compare content hashes and embed only changed chunks', 'Use a smaller model'],
          answer: 0,
          explain: 'Change detection turns a full rebuild into an incremental load.',
        },
      ],
      progress: 1,
    },
  ],
}

/* ------------------------------------------------------------------ */
/* Vector indexes                                                       */
/* ------------------------------------------------------------------ */

const VSPACE: BoxDef = { id: 'vs', label: 'Vectors', sub: '1 million, shown as 9', x: 2, y: 4, w: 96, h: 44 }
const CELLS = [0, 1, 2].map((i): BoxDef => ({ id: `c${i}`, label: `cell ${i + 1}`, x: 4 + i * 31.5, y: 9, w: 29.5, h: 37 }))
const PTS: [string, number, number][] = [
  ['p1', 10, 18], ['p2', 22, 30], ['p3', 14, 40],
  ['p4', 42, 16], ['p5', 50, 38], ['p6', 58, 22],
  ['p7', 70, 33], ['p8', 82, 16], ['p9', 90, 40],
]
const Q: [number, number] = [62, 31]
const viTokens: Record<string, TokenDef> = {
  ...Object.fromEntries(PTS.map(([k]) => [k, { label: k, shape: 'outline', hue: 'neutral', w: 6 } satisfies TokenDef])),
  q: { label: 'q', shape: 'filled', hue: 'b', w: 6 },
}
const pts = (hue: (k: string) => 'a' | 'neutral' | 'danger' | 'c' = () => 'neutral', dim: (k: string) => boolean = () => false, tag?: Record<string, string>): FrameSpec['tokens'] => ({
  ...Object.fromEntries(PTS.map(([k, x, y]) => [k, { x, y, hue: hue(k), dim: dim(k), tag: tag?.[k] }])),
  q: { x: Q[0], y: Q[1] },
})
const toQ = (k: string): [number, number] => {
  const p = PTS.find((p) => p[0] === k)!
  return [p[1], p[2]]
}

const viSpecs: Record<string, FrameSpec> = {
  exact: {
    boxes: { vs: { tone: 'accent' } },
    tokens: pts((k) => (k === 'p7' ? 'a' : 'neutral'), () => false, { p7: 'nearest' }),
    links: PTS.map(([k]) => ({ id: `l${k}`, from: Q, to: toQ(k), style: 'dashed' as const })),
    notes: [{ id: 'n', x: 50, y: 52.5, text: 'exact (flat) search: compare q with every vector. Perfect recall, O(n) time' }],
  },
  ivf: {
    boxes: { vs: {}, c0: { tone: 'muted' }, c1: { tone: 'accent' }, c2: { tone: 'muted' } },
    tokens: pts((k) => (['p4', 'p5', 'p6'].includes(k) ? 'a' : 'neutral'), (k) => !['p4', 'p5', 'p6'].includes(k)),
    notes: [{ id: 'n', x: 50, y: 52.5, text: 'IVF: cluster vectors into cells; search only the cell nearest to q', tone: 'accent' }],
  },
  miss: {
    boxes: { vs: {}, c0: { tone: 'muted' }, c1: { tone: 'accent' }, c2: { tone: 'danger' } },
    tokens: pts((k) => (k === 'p7' ? 'danger' : ['p4', 'p5', 'p6'].includes(k) ? 'a' : 'neutral'), (k) => !['p4', 'p5', 'p6', 'p7'].includes(k), { p7: 'missed', p6: 'returned' }),
    notes: [{ id: 'n', x: 50, y: 52.5, text: 'the true nearest, p7, sits just over the border: probe more cells (nprobe)', tone: 'danger' }],
  },
  hnsw: {
    boxes: { vs: { tone: 'accent', sub: 'graph of neighbours' } },
    tokens: pts((k) => (['p1', 'p4', 'p6', 'p7'].includes(k) ? 'a' : 'neutral'), () => false, { p1: 'entry', p7: 'nearest' }),
    links: [
      ...[['p1', 'p2'], ['p2', 'p3'], ['p2', 'p5'], ['p4', 'p6'], ['p5', 'p7'], ['p6', 'p8'], ['p8', 'p9'], ['p7', 'p9']].map(([a, b]) => ({ id: `g${a}${b}`, from: toQ(a), to: toQ(b), style: 'dashed' as const })),
      ...[['p1', 'p4'], ['p4', 'p6'], ['p6', 'p7']].map(([a, b]) => ({ id: `w${a}${b}`, from: toQ(a), to: toQ(b), style: 'flow' as const })),
    ],
    notes: [{ id: 'n', x: 50, y: 52.5, text: 'HNSW: greedy walk along neighbour links toward q: few hops, few comparisons', tone: 'accent' }],
  },
  tradeoff: {
    boxes: { vs: { tone: 'muted', sub: 'at 10 million vectors, illustrative' } },
    tokens: Object.fromEntries(Object.entries(pts(() => 'neutral', () => true)).filter(([k]) => k !== 'q')),
    notes: [
      { id: 'f', x: 50, y: 16, text: 'flat: 100% recall, about 1 s per query', tone: 'danger' },
      { id: 'i', x: 50, y: 25, text: 'IVF: about 95% recall, about 10 ms, compact', tone: 'accent' },
      { id: 'h', x: 50, y: 34, text: 'HNSW: about 98% recall, about 2 ms, most memory', tone: 'accent' },
      { id: 'n', x: 50, y: 52.5, text: 'approximate indexes trade a little recall for orders of magnitude in speed' },
    ],
  },
}

const viLegend: SceneFrame['legend'] = [
  { hue: 'b', shape: 'filled', label: 'query' },
  { hue: 'a', shape: 'outline', label: 'compared / returned' },
  { hue: 'danger', shape: 'outline', label: 'missed' },
]

const vectorIndex: LessonModule = {
  id: 'ai-vector-index',
  title: 'Vector indexes: exact, HNSW, IVF',
  summary: 'Comparing a query with every vector is exact but slow. IVF searches a few clusters, HNSW walks a neighbour graph; both trade a little recall for speed.',
  topicGroupId: 'ai',
  level: 'mechanics',
  prereqs: ['ai-similarity'],
  eyebrow: 'AI engineering',
  durationMin: 5,
  accent: ACCENT,
  Visual: flatVisual([VSPACE, ...CELLS], viTokens, viSpecs, 'Nine vectors searched exactly, by IVF cells and by an HNSW graph walk', viLegend),
  metrics: [
    { id: 'compared', label: 'Vectors compared' },
    { id: 'recall', label: 'Found the true nearest?' },
  ],
  learn: [
    { text: 'Exact search and its cost', stepId: 'exact' },
    { text: 'IVF: search a few clusters', stepId: 'ivf' },
    { text: 'Recall loss and nprobe', stepId: 'miss' },
    { text: 'HNSW: walk a graph', stepId: 'hnsw' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'exact',
      title: 'Before we start',
      body: 'This lesson builds on Similarity. Answer from memory.',
      quiz: [
        {
          prompt: 'To find the most similar vector to q, you compute…',
          choices: ['A similarity score between q and candidate vectors', 'The average of all vectors', 'A SQL LIKE'],
          answer: 0,
          explain: 'The question here is how many candidates you can afford to score.',
        },
      ],
      progress: 0.08,
    },
    {
      id: 'exact',
      short: 'Exact',
      kind: 'concept',
      metrics: { compared: 9, recall: 'yes' },
      callout: { kind: 'key', text: 'Flat / exact / brute-force kNN: score every vector. 100% recall; cost grows linearly with data.' },
      title: 'Exact search compares everything',
      body: 'Score q against all nine vectors and keep the best: p7. Perfect, and fine for tens of thousands of vectors. At 100 million vectors of 1,024 floats, every query touches 400 GB.',
      progress: 0.2,
    },
    {
      id: 'ivf',
      short: 'IVF',
      kind: 'technique',
      metrics: { compared: 3, recall: '?' },
      metricFocus: ['compared'],
      callout: { kind: 'key', text: 'IVF (inverted file): k-means clusters the vectors at build time; a query scans only the nearest nprobe clusters.' },
      title: 'IVF searches only nearby clusters',
      body: 'At build time vectors are grouped into cells around centroids. q is closest to cell 2\'s centre, so only p4, p5 and p6 are scored. A third of the work.',
      progress: 0.36,
    },
    {
      id: 'miss',
      short: 'Recall',
      kind: 'pitfall',
      metrics: { compared: 3, recall: 'no' },
      metricFocus: ['recall'],
      callout: { kind: 'pitfall', text: 'Approximate search can miss the true neighbour. Recall@k measures how often.' },
      title: 'Borders cost recall',
      body: 'The true nearest, p7, is just inside cell 3, so IVF returns p6. Probing the 2 nearest cells (nprobe = 2) would find it, at twice the cost. The knob trades recall for speed.',
      progress: 0.52,
    },
    {
      id: 'hnsw',
      short: 'HNSW',
      kind: 'technique',
      metrics: { compared: 4, recall: 'yes' },
      metricFocus: ['recall'],
      callout: { kind: 'key', text: 'HNSW: a layered graph linking each vector to near neighbours. Search greedily hops toward the query. ef_search sets how wide it looks.' },
      title: 'HNSW walks a graph of neighbours',
      body: 'Each vector links to a few close ones. Starting at an entry point, the search hops to whichever neighbour is closer to q: p1, p4, p6, p7. Four comparisons, true nearest found. Upper layers with long links make the first hops cover big distances.',
      progress: 0.68,
    },
    {
      id: 'tradeoff',
      short: 'Trade-offs',
      kind: 'interview',
      metrics: { compared: 4, recall: '~98%' },
      callout: {
        kind: 'interview',
        text: '"HNSW for low latency and high recall if it fits in memory; IVF, often with quantization, for very large or disk-based indexes; exact for small sets and for measuring recall."',
      },
      title: 'Pick by size, latency and memory',
      body: 'HNSW gives the best recall per millisecond but uses a lot of memory and is slow to build. IVF builds fast and pairs well with product quantization to shrink vectors. pgvector offers both; most vector databases default to HNSW.',
      progress: 0.86,
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'miss',
      metrics: { compared: 3, recall: 'no' },
      callout: { kind: 'interview', text: '"ANN indexes trade recall for speed; tune nprobe or ef_search against a recall target measured with exact search."' },
      title: 'Check yourself',
      body: 'Two questions. Pick before you look.',
      quiz: [
        {
          prompt: 'IVF recall is too low. Which knob raises it?',
          choices: ['Increase nprobe', 'Use fewer dimensions', 'Lower the batch size'],
          answer: 0,
          explain: 'Scanning more cells finds neighbours just over the border, at more cost.',
        },
        {
          prompt: 'How do you measure an ANN index\'s recall?',
          choices: ['Compare its results with exact search on sample queries', 'Count the vectors'],
          answer: 0,
          explain: 'Exact search is the ground truth. Recall@k is the share of true top-k the index returns.',
        },
      ],
      progress: 1,
    },
  ],
}

/* ------------------------------------------------------------------ */
/* Hybrid search                                                        */
/* ------------------------------------------------------------------ */

const DOCS: Record<string, string> = {
  D1: 'Error E1234: card declined codes',
  D2: 'Payment fails at checkout',
  D3: 'Checkout troubleshooting guide',
  D4: 'Error handling in the cart',
}
const ranked = (title: string, list: [string, string][], opts: { hl?: string; danger?: string; sub?: string } = {}): SceneTable => ({
  id: title,
  title,
  sub: opts.sub,
  columns: ['rank', 'doc', 'score'],
  rows: list.map(([d, score], i) => row(`${title}-${d}`, [i + 1, DOCS[d], score], { state: d === opts.hl ? 'hl' : d === opts.danger ? 'danger' : undefined })),
})
const VEC: [string, string][] = [['D2', '0.82'], ['D3', '0.79'], ['D1', '0.61']]
const KW: [string, string][] = [['D1', '14.2'], ['D4', '6.1'], ['D3', '5.8']]

const hybridFrames: Record<string, TableFrame> = {
  vector: {
    tables: [ranked('vector search', VEC, { danger: 'D1', sub: 'cosine' })],
    note: { text: 'query "E1234 at checkout": vectors get the meaning but rank the exact code third', tone: 'danger' },
  },
  bm25: {
    tables: [ranked('keyword search', KW, { hl: 'D1', sub: 'BM25' }), ranked('vector search', VEC, { hl: 'D2', sub: 'cosine' })],
    arrows: ['versus'],
    note: { text: 'BM25 nails the rare token E1234 but misses "payment fails", which has no shared words', tone: 'accent' },
  },
  scales: {
    tables: [
      { id: 'raw', title: 'add the raw scores?', columns: ['doc', 'BM25', 'cosine', 'sum'], rows: [
        row('d1', ['D1', 14.2, 0.61, 14.81], { state: 'danger' }),
        row('d2', ['D2', 0, 0.82, 0.82]),
        row('d3', ['D3', 5.8, 0.79, 6.59]),
      ] },
    ],
    note: { text: 'scores live on different scales: BM25 swamps cosine, so the sum is just BM25', tone: 'danger' },
  },
  fuse: {
    tables: [
      ranked('keyword search', KW, { sub: 'BM25' }),
      ranked('vector search', VEC, { sub: 'cosine' }),
      { id: 'rrf', title: 'fused: Σ 1 / (60 + rank)', columns: ['rank', 'doc', 'RRF × 1000'], rows: [
        row('f1', [1, DOCS.D1, 32.3], { state: 'new' }),
        row('f3', [2, DOCS.D3, 32.0], { state: 'new' }),
        row('f2', [3, DOCS.D2, 16.4], { state: 'new' }),
        row('f4', [4, DOCS.D4, 16.1], { state: 'new' }),
      ] },
    ],
    arrows: ['', 'rank fusion'],
    note: { text: 'reciprocal rank fusion uses only ranks: docs high in both lists rise to the top', tone: 'accent' },
  },
  rerank: {
    tables: [
      { id: 'rr', title: 'rerank the fused top 20', sub: 'cross-encoder', columns: ['rank', 'doc', 'relevance'], rows: [
        row('r1', [1, DOCS.D1, 0.94], { state: 'hl' }),
        row('r2', [2, DOCS.D2, 0.88], { state: 'hl' }),
        row('r3', [3, DOCS.D3, 0.41]),
      ] },
    ],
    note: { text: 'a reranker reads query and document together: slower, so only on the top candidates' },
  },
}

const hybrid: LessonModule = {
  id: 'ai-hybrid-search',
  title: 'Hybrid search: BM25 plus vectors with rank fusion',
  summary: 'Vectors catch meaning, keywords catch exact terms like codes and names. Run both and merge by rank with reciprocal rank fusion.',
  topicGroupId: 'ai',
  level: 'new',
  prereqs: ['ai-vector-index'],
  eyebrow: 'AI engineering',
  durationMin: 5,
  accent: ACCENT,
  Visual: tableVisual(hybridFrames, 'Keyword and vector results for one query, fused by reciprocal rank fusion and reranked'),
  metrics: [
    { id: 'top', label: 'Top result' },
    { id: 'both', label: 'Both relevant docs in top 2?' },
  ],
  learn: [
    { text: 'Where vector search fails', stepId: 'vector' },
    { text: 'What BM25 adds', stepId: 'bm25' },
    { text: 'Why raw scores do not mix', stepId: 'scales' },
    { text: 'Reciprocal rank fusion', stepId: 'fuse' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'vector',
      title: 'Before we start',
      body: 'This lesson builds on Embeddings and Vector indexes. Answer from memory.',
      quiz: [
        {
          prompt: 'Embeddings are strongest at…',
          choices: ['Exact rare tokens like order ids', 'Paraphrases and meaning'],
          answer: 1,
          explain: 'Their weak spot, exact rare tokens, is what this lesson fixes.',
        },
      ],
      progress: 0.08,
    },
    {
      id: 'vector',
      short: 'Vector only',
      kind: 'problem',
      metrics: { top: 'D2', both: 'no' },
      callout: { kind: 'pitfall', text: 'Embeddings blur rare tokens: error codes, SKUs, names, acronyms.' },
      title: 'Vectors miss exact terms',
      body: 'The user searches "E1234 at checkout". Vector search finds checkout pages about failing payments, but the page that documents code E1234 ranks third: the model does not treat E1234 as special.',
      progress: 0.2,
    },
    {
      id: 'bm25',
      short: 'Keyword',
      kind: 'concept',
      metrics: { top: 'D1', both: 'no' },
      callout: { kind: 'key', text: 'BM25: classic keyword ranking. Rewards rare query terms that appear in a document, adjusted for length.' },
      title: 'BM25 finds exact terms',
      body: 'Keyword search ranks the E1234 page first, because E1234 is rare and appears there. But it misses "Payment fails at checkout" for lack of shared words. Each method finds what the other misses.',
      progress: 0.36,
    },
    {
      id: 'scales',
      short: 'Scores',
      kind: 'pitfall',
      metrics: { top: 'D1', both: 'no' },
      callout: { kind: 'pitfall', text: 'BM25 scores are unbounded; cosine is −1 to 1. Adding them lets one dominate.' },
      title: 'Raw scores cannot be added',
      body: 'BM25 gave 14.2, cosine 0.61. Summing them just reproduces the BM25 ranking. Normalizing scores helps but is fragile, since score distributions change per query.',
      progress: 0.52,
    },
    {
      id: 'fuse',
      short: 'RRF',
      kind: 'technique',
      metrics: { top: 'D1', both: 'yes' },
      metricFocus: ['both'],
      callout: { kind: 'key', text: 'Reciprocal rank fusion: score = Σ 1 / (k + rank) over each list, with k ≈ 60. Uses ranks, not scores.' },
      title: 'Merge by rank with RRF',
      body: 'D1 is 1st in keywords and 3rd in vectors: 1/61 + 1/63. D3 is in both lists too. D2 appears only once. Documents that rank well in both lists rise, and no tuning of score scales is needed.',
      progress: 0.68,
      code: { language: 'python', title: 'Reciprocal rank fusion', source: `def rrf(*rankings, k=60):
    scores = {}
    for ranking in rankings:
        for rank, doc in enumerate(ranking, start=1):
            scores[doc] = scores.get(doc, 0) + 1 / (k + rank)
    return sorted(scores, key=scores.get, reverse=True)` , highlight: [5] },
    },
    {
      id: 'rerank',
      short: 'Rerank',
      kind: 'technique',
      metrics: { top: 'D1', both: 'yes' },
      callout: {
        kind: 'interview',
        text: '"Hybrid retrieval, BM25 plus dense, fused with RRF, top 50 reranked by a cross-encoder, top 5 to the LLM." Elasticsearch, OpenSearch, Weaviate and Postgres can all do it.',
      },
      title: 'Optionally rerank the fused list',
      body: 'A cross-encoder reranker scores each query and document pair together, which is more accurate than comparing separate vectors but too slow for millions. Run it on the top 20 to 50 fused results.',
      progress: 0.84,
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'fuse',
      metrics: { top: 'D1', both: 'yes' },
      callout: { kind: 'interview', text: '"BM25 for exact terms, vectors for meaning, RRF to combine by rank."' },
      title: 'Check yourself',
      body: 'Two questions. Pick before you look.',
      quiz: [
        {
          prompt: 'Users search for part numbers like "AX-4410" and get nothing useful. Add…',
          choices: ['A bigger embedding model', 'Keyword (BM25) search, fused with the vector results'],
          answer: 1,
          explain: 'Exact rare tokens are BM25\'s strength.',
        },
        {
          prompt: 'Why does RRF use ranks instead of scores?',
          choices: ['Ranks are faster to sort', 'Scores from different retrievers are on incomparable scales'],
          answer: 1,
          explain: 'Ranks are comparable across any retrievers without calibration.',
        },
      ],
      progress: 1,
    },
  ],
}

/* ------------------------------------------------------------------ */
/* Evaluating retrieval                                                 */
/* ------------------------------------------------------------------ */

const QS = [
  { k: 'q1', q: 'How long do refunds take?', gold: 'policies#1', got: ['policies#1', 'faq#4', 'policies#0'], rank: 1 },
  { k: 'q2', q: 'Can I ship to Canada?', gold: 'shipping#7', got: ['shipping#2', 'faq#9', 'shipping#7'], rank: 3 },
  { k: 'q3', q: 'What does error E1234 mean?', gold: 'errors#12', got: ['checkout#3', 'faq#1', 'cart#2'], rank: 0 },
]
const evalTable = (cols: ('gold' | 'got' | 'hit' | 'rr')[], focus?: number): SceneTable => {
  const name = { gold: 'expected chunk', got: 'retrieved top 3', hit: 'hit@3', rr: '1 / rank' }
  return {
    id: 'eval',
    title: 'golden set',
    columns: ['question', ...cols.map((c) => name[c])],
    rows: QS.map((x) =>
      row(x.k, [x.q, ...cols.map((c) => (c === 'gold' ? x.gold : c === 'got' ? x.got.join(', ') : c === 'hit' ? (x.rank ? 'yes' : 'no') : x.rank ? (1 / x.rank).toFixed(2) : '0'))], {
        state: cols.includes('hit') || cols.includes('rr') ? (x.rank ? (x.rank === 1 || !cols.includes('rr') ? 'new' : 'hl') : 'danger') : undefined,
      }),
    ),
    newCols: focus !== undefined ? [focus] : undefined,
  }
}
const score = (rows: [string, string][]): SceneTable => ({ id: 'score', title: 'scores', columns: ['metric', 'value'], rows: rows.map(([m, v]) => row(m, [m, v], { state: 'new' })) })

const evalFrames: Record<string, TableFrame> = {
  set: { tables: [evalTable(['gold'])], note: { text: 'a golden set: real questions, each with the chunk that answers it' } },
  run: { tables: [evalTable(['gold', 'got'], 2)], note: { text: 'run every question through retrieval and keep the ranked results', tone: 'accent' } },
  recall: { tables: [evalTable(['got', 'hit'], 2), score([['recall@3', '2 / 3 = 0.67']])], arrows: [''], note: { text: 'recall@k: did the right chunk appear in the top k at all?', tone: 'accent' } },
  mrr: {
    tables: [evalTable(['got', 'rr'], 2), score([['recall@3', '0.67'], ['MRR', '(1 + 0.33 + 0) / 3 = 0.44']])],
    arrows: [''],
    note: { text: 'MRR also rewards ranking it first: a hit at rank 3 counts a third', tone: 'accent' },
  },
  judge: {
    tables: [
      { id: 'j', title: 'no labels? judge the retrieved context', columns: ['question', 'chunk', 'LLM judge: relevant?'], rows: [
        row('a', ['How long do refunds take?', 'faq#4: "Refund times vary…"'], { state: 'hl' }),
        row('b', ['Can I ship to Canada?', 'shipping#2: "We ship to the US…"'], { state: 'danger' }),
      ].map((r, i) => ({ ...r, cells: [...r.cells, i === 0 ? 'partly' : 'no'] })) },
    ],
    note: { text: 'context relevance / precision: an LLM grades each retrieved chunk against the question' },
  },
  gate: {
    tables: [
      { id: 'cmp', title: 'compare configurations on the same set', columns: ['config', 'recall@5', 'MRR', 'p95 latency'], rows: [
        row('a', ['vector, 800-token chunks', 0.71, 0.52, '120 ms']),
        row('b', ['vector, 400-token chunks', 0.78, 0.58, '130 ms'], { state: 'hl' }),
        row('c', ['hybrid + RRF, 400 tokens', 0.89, 0.71, '160 ms'], { state: 'new' }),
      ] },
    ],
    note: { text: 'run the eval in CI: a change that lowers recall does not ship', tone: 'accent' },
  },
}

const retrievalEval: LessonModule = {
  id: 'ai-retrieval-eval',
  title: 'Evaluating retrieval: recall@k, MRR, context relevance',
  summary: 'Measure retrieval on a golden set of questions before tuning anything. recall@k asks if the answer was found, MRR asks how high it ranked.',
  topicGroupId: 'ai',
  level: 'new',
  prereqs: ['ai-hybrid-search'],
  eyebrow: 'AI engineering',
  durationMin: 5,
  accent: ACCENT,
  Visual: tableVisual(evalFrames, 'Three golden questions scored for recall at 3 and mean reciprocal rank, then configurations compared'),
  metrics: [
    { id: 'recall', label: 'recall@3' },
    { id: 'mrr', label: 'MRR' },
  ],
  learn: [
    { text: 'Building a golden set', stepId: 'set' },
    { text: 'recall@k', stepId: 'recall' },
    { text: 'Mean reciprocal rank', stepId: 'mrr' },
    { text: 'LLM-judged relevance and CI gates', stepId: 'gate' },
  ],
  steps: [
    {
      id: 'recall-q',
      short: 'Warm up',
      kind: 'recall',
      scene: 'set',
      title: 'Before we start',
      body: 'This lesson builds on Hybrid search. Answer from memory.',
      quiz: [
        {
          prompt: 'You switched to hybrid search. How do you know it is better?',
          choices: ['It feels better on two queries', 'Measure it against the old setup on a fixed set of labeled questions'],
          answer: 1,
          explain: 'Without a measurement, every change is a guess. This lesson builds that measurement.',
        },
      ],
      progress: 0.08,
    },
    {
      id: 'set',
      short: 'Golden set',
      kind: 'concept',
      metrics: { recall: null, mrr: null },
      callout: { kind: 'key', text: 'Golden set: 50 to 500 real user questions, each labeled with the chunk(s) that answer it.' },
      title: 'Start with a golden set',
      body: 'Collect real questions from logs or support tickets and label the chunk that answers each. LLMs can draft question and answer pairs from your docs, but have people review them.',
      progress: 0.2,
    },
    {
      id: 'run',
      short: 'Run',
      kind: 'concept',
      metrics: { recall: null, mrr: null },
      callout: { kind: 'notice', text: 'Evaluate retrieval separately from generation. A wrong answer from the right context is a different bug.' },
      title: 'Run retrieval on every question',
      body: 'Send each question through the real retrieval path and keep the ranked chunk ids. q1 finds its chunk first, q2 third, q3 not at all.',
      progress: 0.34,
    },
    {
      id: 'recall',
      short: 'recall@k',
      kind: 'technique',
      metrics: { recall: 0.67, mrr: null },
      metricFocus: ['recall'],
      callout: { kind: 'key', text: 'recall@k = share of questions whose relevant chunk is in the top k. It caps what the LLM can possibly answer.' },
      title: 'recall@k: was it found?',
      body: 'Two of three questions have their chunk in the top 3, so recall@3 = 0.67. If retrieval misses, no prompt engineering can save the answer.',
      progress: 0.48,
    },
    {
      id: 'mrr',
      short: 'MRR',
      kind: 'technique',
      metrics: { recall: 0.67, mrr: 0.44 },
      metricFocus: ['mrr'],
      callout: { kind: 'key', text: 'MRR = mean of 1 / rank of the first relevant result (0 if missing). Rewards putting it first.' },
      title: 'MRR: how high was it?',
      body: 'q1 scores 1, q2 scores 1/3, q3 scores 0. The mean is 0.44. Two systems with the same recall can differ a lot in MRR, and the top result matters most when context is short. nDCG generalizes this to graded relevance.',
      progress: 0.62,
    },
    {
      id: 'judge',
      short: 'LLM judge',
      kind: 'technique',
      metrics: { recall: 0.67, mrr: 0.44 },
      callout: { kind: 'notice', text: 'Tools like Ragas and DeepEval compute context precision and relevance with an LLM judge. Spot-check the judge against human labels.' },
      title: 'Without labels, judge relevance',
      body: 'When there is no labeled chunk, an LLM can grade whether each retrieved chunk is relevant to the question. It scales to production traffic samples, but the judge itself must be validated.',
      progress: 0.76,
    },
    {
      id: 'gate',
      short: 'Compare',
      kind: 'interview',
      metrics: { recall: 0.89, mrr: 0.71 },
      metricFocus: ['recall', 'mrr'],
      callout: {
        kind: 'interview',
        text: '"Golden set, recall@k and MRR per change, tracked in CI, plus LLM-judged relevance on sampled production queries."',
      },
      title: 'Compare changes and gate releases',
      body: 'Chunk size, hybrid search and reranking each move the numbers. Run the same set on every change and block releases that lower recall. Watch latency, since each improvement can cost milliseconds.',
      progress: 0.88,
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'mrr',
      metrics: { recall: 0.67, mrr: 0.44 },
      callout: { kind: 'interview', text: '"recall@k says if it was found, MRR says how high; both on a golden set."' },
      title: 'Check yourself',
      body: 'Two questions. Pick before you look.',
      quiz: [
        {
          prompt: 'The right chunk is at rank 2 for every question. recall@5 and MRR?',
          choices: ['1.0 and 0.5', '0.5 and 1.0', '1.0 and 1.0'],
          answer: 0,
          explain: 'Always found within 5, so recall@5 = 1. Always at rank 2, so MRR = 1/2.',
        },
        {
          prompt: 'Answers are wrong, but recall@5 is 0.95. Where is the problem likely?',
          choices: ['Retrieval', 'Generation: the prompt or model is not using the context well'],
          answer: 1,
          explain: 'The context is there. Evaluate faithfulness of the answer next.',
        },
      ],
      progress: 1,
    },
  ],
}

export const aiLessons: LessonModule[] = [embeddings, similarity, chunking, ragIngest, vectorIndex, hybrid, retrievalEval]
