import { row } from '../../components/table/build'
import { tableVisual } from '../../components/table/tableVisual'
import type { SceneTable, TableFrame } from '../../components/table/types'
import { SqlWindowsVisual } from '../sql-windows/SqlWindowsVisual'
import type { LessonModule } from '../types'
import { sqlBasicLessons } from './sqlBasics'
import { sqlPatternLessons as P } from './sqlPatterns'

const WIN_ROWS = [
  ['w1', 'West', 40, 150, '27%'],
  ['w2', 'West', 55, 150, '37%'],
  ['w3', 'West', 55, 150, '37%'],
  ['e1', 'East', 30, 100, '30%'],
  ['e2', 'East', 70, 100, '70%'],
] as const

const winOrders = (stage: 'rows' | 'banded' | 'total'): SceneTable => ({
  id: 'orders',
  title: 'orders',
  columns: stage === 'total' ? ['id', 'region', 'amount', 'region_total', 'share'] : ['id', 'region', 'amount'],
  rows: WIN_ROWS.map(([id, region, amount, total, share]) =>
    row(id, stage === 'total' ? [id, region, amount, total, share] : [id, region, amount], {
      group: stage === 'rows' ? undefined : region,
      mark: stage === 'total' ? { 3: 'new', 4: 'new' } : undefined,
    }),
  ),
  newCols: stage === 'total' ? [3, 4] : undefined,
  groups: stage === 'rows' ? undefined : { West: 'PARTITION West', East: 'PARTITION East' },
})

const windowFrames: Record<string, TableFrame> = {
  rows: { tables: [winOrders('rows')] },
  grouped: {
    tables: [
      winOrders('rows'),
      { id: 'g', title: 'GROUP BY region', columns: ['region', 'SUM(amount)'], rows: [row('w', ['West', 150], { state: 'new' }), row('e', ['East', 100], { state: 'new' })] },
    ],
    arrows: ['fold'],
    note: { text: '5 rows in, 2 rows out' },
  },
  partition: { tables: [winOrders('banded')], note: { text: 'PARTITION BY region: 5 rows in, 5 rows out', tone: 'accent' } },
  total: { tables: [winOrders('total')], note: { text: 'SUM(amount) OVER (PARTITION BY region) on every row', tone: 'accent' } },
}

const windowVsGroupBy: LessonModule = {
  id: 'sql-window-vs-groupby',
  title: 'GROUP BY versus a window',
  summary: 'GROUP BY folds rows into one per group. PARTITION BY groups them and keeps every row.',
  topicGroupId: 'sql',
  level: 'basics',
  prereqs: ['sql-join-fanout'],
  eyebrow: 'SQL',
  durationMin: 3,
  accent: 'var(--signal)',
  Visual: tableVisual(windowFrames, 'Orders folded by GROUP BY, then kept and banded by PARTITION BY'),
  metrics: [
    { id: 'in', label: 'Rows in' },
    { id: 'out', label: 'Rows out' },
    { id: 'parts', label: 'Groups' },
  ],
  learn: [
    { text: 'What GROUP BY does to the row count', stepId: 'refresh' },
    { text: 'How PARTITION BY groups without folding', stepId: 'partition' },
    { text: 'Putting a group total beside each row', stepId: 'deeper' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'rows',
      metrics: { in: 5, out: null, parts: null },
      title: 'Before we start',
      body: 'Five orders sit on the stage, three in West and two in East. Answer from memory before reading on.',
      quiz: [
        {
          prompt: 'SELECT region, SUM(amount) FROM orders GROUP BY region. How many rows come back?',
          choices: ['5, one per order', '2, one per region', '1, the grand total'],
          answer: 1,
          explain: 'GROUP BY returns one row per distinct region. The five order rows are folded into two.',
        },
      ],
      progress: 0.1,
    },
    {
      id: 'refresh',
      short: 'GROUP BY',
      kind: 'concept',
      scene: 'grouped',
      metrics: { in: 5, out: 2, parts: 2 },
      metricFocus: ['out'],
      callout: { kind: 'key', text: 'GROUP BY changes the grain of the result: one row per group. The order ids are gone.' },
      title: 'GROUP BY folds each group into one row',
      body: 'West becomes one row with its total and East becomes another. That is right for a report. It is wrong when you still need each order, for example to compare an order with its region total.',
      progress: 0.3,
      code: {
        language: 'sql',
        title: 'One row per region',
        source: `SELECT region, SUM(amount) AS region_total
FROM orders
GROUP BY region;`,
      },
    },
    {
      id: 'partition',
      short: 'PARTITION BY',
      kind: 'concept',
      metrics: { in: 5, out: 5, parts: 2 },
      metricFocus: ['out'],
      callout: { kind: 'key', text: 'A window function looks at a group of rows but returns one value per input row.' },
      title: 'PARTITION BY groups and keeps every row',
      body: 'The window draws one frame for West and one for East. All five rows stay. Every function you put over this window sees only the rows in its own frame.',
      progress: 0.55,
      code: {
        language: 'sql',
        title: 'The window: a frame per region',
        source: `OVER (
  PARTITION BY region
  ORDER BY amount DESC
)`,
      },
    },
    {
      id: 'deeper',
      short: 'Total per row',
      kind: 'technique',
      scene: 'total',
      metrics: { in: 5, out: 5, parts: 2 },
      callout: {
        kind: 'notice',
        text: 'QUALIFY filters on a window result the way HAVING filters on a GROUP BY. Snowflake, BigQuery, Databricks and DuckDB support it.',
      },
      title: 'Put the region total beside each order',
      body: 'SUM over the window returns the West total on all three West rows. Now each row can show its share of the region. No self-join and no subquery are needed.',
      progress: 0.78,
      code: {
        language: 'sql',
        title: 'Group total and share, five rows out',
        source: `SELECT
  id, region, amount,
  SUM(amount) OVER (PARTITION BY region) AS region_total,
  amount / SUM(amount) OVER (PARTITION BY region) AS share
FROM orders;`,
        highlight: [3, 4],
      },
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'total',
      metrics: { in: 5, out: 5, parts: 2 },
      callout: {
        kind: 'interview',
        text: '"GROUP BY returns one row per group. A window keeps every row and adds a value computed over its group."',
      },
      title: 'Check yourself',
      body: 'Two questions. Pick an answer before you look.',
      quiz: [
        {
          prompt: 'You need each order next to the average order in its region. Which do you reach for?',
          choices: ['GROUP BY region', 'AVG(amount) OVER (PARTITION BY region)', 'DISTINCT region'],
          answer: 1,
          explain: 'You need every order row kept, so it is a window. GROUP BY would fold the orders away.',
        },
        {
          prompt: 'Can you filter WHERE rn = 1 on a window column in the same SELECT?',
          choices: ['Yes', 'No: WHERE runs before windows. Use QUALIFY or a subquery.'],
          answer: 1,
          explain: 'Windows are computed after WHERE and GROUP BY. QUALIFY, or an outer query, filters on them.',
        },
      ],
      progress: 1,
    },
  ],
}

const rankingTies: LessonModule = {
  id: 'sql-ranking-ties',
  title: 'Ranking on a tie',
  summary: 'ROW_NUMBER, RANK and DENSE_RANK agree until two rows tie. Watch where they part.',
  topicGroupId: 'sql',
  level: 'mechanics',
  prereqs: ['sql-window-vs-groupby'],
  eyebrow: 'SQL',
  durationMin: 4,
  accent: 'var(--signal)',
  Visual: SqlWindowsVisual,
  metrics: [
    { id: 'partitions', label: 'Partitions' },
    { id: 'tied', label: 'Tied rows' },
    { id: 'filled', label: 'Columns filled' },
    { id: 'differ', label: 'Rows that differ from rn' },
  ],
  learn: [
    { text: 'Why ties are where ranking functions disagree', stepId: 'tie' },
    { text: 'ROW_NUMBER and why it needs a tie-breaker', stepId: 'row-number' },
    { text: 'RANK versus DENSE_RANK on the same tie', stepId: 'dense' },
    { text: 'Which one an interview question is asking for', stepId: 'check' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'partition',
      metrics: { partitions: 2, tied: null, filled: '0 / 3', differ: null },
      title: 'Before we start',
      body: 'This lesson builds on GROUP BY versus a window. Answer from memory.',
      quiz: [
        {
          prompt: 'PARTITION BY region over five orders. How many rows does the query return?',
          choices: ['2, one per region', '5, every order', 'It depends on ORDER BY'],
          answer: 1,
          explain: 'A window never removes rows. PARTITION BY only decides which rows each calculation can see.',
        },
      ],
      progress: 0.08,
    },
    {
      id: 'tie',
      short: 'The tie',
      kind: 'concept',
      scene: 'scan',
      metrics: { partitions: null, tied: 2, filled: '0 / 3', differ: null },
      metricFocus: ['tied'],
      callout: { kind: 'key', text: 'Ranking functions number rows in ORDER BY order. They only disagree when two rows sort equal.' },
      title: 'A tie is sitting in West',
      body: 'West has two amounts of 55. East has no tie. Keep your eye on those two rows, because they are the whole lesson.',
      progress: 0.22,
    },
    {
      id: 'row-number',
      short: 'ROW_NUMBER',
      kind: 'technique',
      metrics: { partitions: 2, tied: 2, filled: '1 / 3', differ: 0 },
      metricFocus: ['filled'],
      callout: { kind: 'pitfall', text: 'Without a tie-breaker like id, ROW_NUMBER can number the tie differently on each run.' },
      title: 'ROW_NUMBER makes the tie unique',
      body: 'This sort adds id, so w2 comes before w3. The two 55s become 1 and 2. East is 1 then 2, with nothing tied.',
      progress: 0.4,
      code: {
        language: 'sql',
        title: 'Break the tie so the number stays unique',
        source: `ROW_NUMBER() OVER (
  PARTITION BY region
  ORDER BY amount DESC, id
) AS rn`,
        highlight: [3],
      },
    },
    {
      id: 'rank',
      short: 'RANK',
      kind: 'technique',
      metrics: { partitions: 2, tied: 2, filled: '2 / 3', differ: 1 },
      metricFocus: ['differ'],
      callout: { kind: 'notice', text: 'After a two-way tie for 1st, RANK jumps to 3. There is no rank 2 in West.' },
      title: 'RANK shares the tie and skips',
      body: 'id is not in this ORDER BY. Both West 55s get 1, and the West 40 gets 3. East still matches rn, because East has no tie.',
      progress: 0.6,
      code: {
        language: 'sql',
        title: 'Ties share a rank, then the sequence skips',
        source: `RANK() OVER (
  PARTITION BY region
  ORDER BY amount DESC
) AS rnk`,
      },
    },
    {
      id: 'dense',
      short: 'DENSE_RANK',
      kind: 'result',
      metrics: { partitions: 2, tied: 2, filled: '3 / 3', differ: 2 },
      metricFocus: ['differ'],
      callout: { kind: 'key', text: 'Same tie, three answers: rn 1, 2, 3 · rank 1, 1, 3 · dense 1, 1, 2.' },
      title: 'DENSE_RANK shares the tie and does not skip',
      body: 'Both West 55s get 1, and the West 40 gets 2. The tie is the only place the three columns differ.',
      progress: 0.8,
      code: {
        language: 'sql',
        title: 'Ties share a rank and the next value does not skip',
        source: `DENSE_RANK() OVER (
  PARTITION BY region
  ORDER BY amount DESC
) AS dense_rnk`,
      },
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'dense',
      metrics: { partitions: 2, tied: 2, filled: '3 / 3', differ: 2 },
      callout: {
        kind: 'interview',
        text: 'Ask how ties should count before you write the query. ROW_NUMBER for exactly N rows, DENSE_RANK for the top N values.',
      },
      title: 'Check yourself',
      body: 'Two interview-style prompts. Pick before you look.',
      quiz: [
        {
          prompt: '"Keep exactly one latest row per user." Which function?',
          choices: ['ROW_NUMBER, with a tie-breaker', 'RANK', 'DENSE_RANK'],
          answer: 0,
          explain: 'Exactly one row means the number must be unique, so ROW_NUMBER with a deterministic ORDER BY.',
        },
        {
          prompt: '"Employees with the top 3 distinct salaries per department." Which function?',
          choices: ['ROW_NUMBER', 'RANK', 'DENSE_RANK'],
          answer: 2,
          explain: 'Top 3 values, ties included, with no gaps: DENSE_RANK <= 3. RANK would skip a value after a tie.',
        },
      ],
      progress: 1,
    },
  ],
}

/** Ladder order, matching the topic map. */
export const sqlLessons: LessonModule[] = [
  ...sqlBasicLessons,
  windowVsGroupBy,
  P.casePivot,
  rankingTies,
  P.topN,
  P.dedupe,
  P.lagLead,
  P.runningTotals,
  P.gapsIslands,
]
