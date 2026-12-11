import { row } from '../../components/table/build'
import { tableVisual } from '../../components/table/tableVisual'
import type { SceneTable, TableFrame } from '../../components/table/types'
import type { LessonModule } from '../types'

/* ------------------------------------------------------------------ */
/* Conditional aggregation                                              */
/* ------------------------------------------------------------------ */

const PAY = [
  ['1', 'West', 'paid', 40],
  ['2', 'West', 'refunded', 25],
  ['3', 'East', 'paid', 70],
  ['4', 'West', 'paid', 10],
  ['5', 'East', 'paid', 30],
] as const

const payRows = (withCase: boolean): SceneTable => ({
  id: 'orders',
  title: 'orders',
  columns: withCase ? ['region', 'status', 'amount', 'paid_amt', 'refund_amt'] : ['region', 'status', 'amount'],
  rows: PAY.map(([k, region, status, amount]) =>
    row(k, withCase ? [region, status, amount, status === 'paid' ? amount : 0, status === 'refunded' ? amount : 0] : [region, status, amount], {
      group: region,
      state: withCase ? 'new' : undefined,
      mark: withCase ? (status === 'paid' ? { 3: 'new' } : { 4: 'new' }) : undefined,
    }),
  ).sort((a, b) => String(a.group).localeCompare(String(b.group))),
  newCols: withCase ? [3, 4] : undefined,
  groups: { East: 'East', West: 'West' },
})

const caseFrames: Record<string, TableFrame> = {
  rows: { tables: [payRows(false)] },
  group: {
    tables: [
      payRows(false),
      { id: 'g', title: 'GROUP BY region, status', columns: ['region', 'status', 'total'], rows: [
        row('ep', ['East', 'paid', 100], { state: 'new' }),
        row('wp', ['West', 'paid', 50], { state: 'new' }),
        row('wr', ['West', 'refunded', 25], { state: 'new' }),
      ] },
    ],
    arrows: ['long'],
    note: { text: 'correct, but one row per status, not per region' },
  },
  case: { tables: [payRows(true)], note: { text: 'CASE routes each amount to one column', tone: 'accent' } },
  pivot: {
    tables: [
      payRows(true),
      { id: 'p', title: 'one row per region', columns: ['region', 'paid', 'refunded', 'refund_rate'], rows: [
        row('e', ['East', 100, 0, '0%'], { state: 'new' }),
        row('w', ['West', 50, 25, '33%'], { state: 'new', mark: { 3: 'hl' } }),
      ], newCols: [1, 2, 3] },
    ],
    arrows: ['SUM per column'],
  },
  filter: {
    tables: [
      payRows(false),
      { id: 'f', title: 'FILTER (WHERE …)', columns: ['region', 'paid', 'refunds'], rows: [
        row('e', ['East', 100, 0], { state: 'new' }),
        row('w', ['West', 50, 1], { state: 'new', mark: { 2: 'hl' } }),
      ], newCols: [1, 2] },
    ],
    arrows: ['same pass'],
    note: { text: 'refunds is a COUNT here, not a SUM', tone: 'accent' },
  },
}

const caseQuery = `SELECT
  region,
  SUM(CASE WHEN status = 'paid'     THEN amount ELSE 0 END) AS paid,
  SUM(CASE WHEN status = 'refunded' THEN amount ELSE 0 END) AS refunded,
  AVG(CASE WHEN status = 'refunded' THEN 1.0 ELSE 0 END)    AS refund_rate
FROM orders
GROUP BY region;`

const casePivot: LessonModule = {
  id: 'sql-case-pivot',
  title: 'Conditional aggregation and pivots with CASE',
  summary: 'Put a CASE inside SUM or AVG to count several things in one pass and turn rows into columns.',
  topicGroupId: 'sql',
  level: 'mechanics',
  prereqs: ['sql-window-vs-groupby'],
  eyebrow: 'SQL',
  durationMin: 4,
  accent: 'var(--signal)',
  Visual: tableVisual(caseFrames, 'Order rows routed into paid and refunded columns, then summed per region'),
  metrics: [
    { id: 'rows', label: 'Result rows' },
    { id: 'cols', label: 'Metric columns' },
  ],
  learn: [
    { text: 'Why GROUP BY on status gives a long result', stepId: 'group' },
    { text: 'CASE inside an aggregate', stepId: 'case' },
    { text: 'Rates with AVG of a 0/1 flag', stepId: 'pivot' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'rows',
      metrics: { rows: 5, cols: null },
      title: 'Before we start',
      body: 'This lesson builds on GROUP BY versus a window. Answer from memory.',
      quiz: [
        {
          prompt: 'GROUP BY region returns how many rows for 2 regions?',
          choices: ['2', 'One per order', 'One per status'],
          answer: 0,
          explain: 'One row per group. This lesson keeps it at one row per region while still splitting paid from refunded.',
        },
      ],
      progress: 0.1,
    },
    {
      id: 'group',
      short: 'Long shape',
      kind: 'problem',
      metrics: { rows: 3, cols: 1 },
      callout: { kind: 'interview', text: '"Show paid and refunded revenue per region, side by side." A plain GROUP BY gives you the wrong shape.' },
      title: 'Grouping by status gives one row per status',
      body: 'GROUP BY region, status is correct but long: three rows, and the report wants one row per region with a column for each status.',
      progress: 0.28,
    },
    {
      id: 'case',
      short: 'CASE',
      kind: 'concept',
      metrics: { rows: 5, cols: 2 },
      metricFocus: ['cols'],
      callout: { kind: 'key', text: 'A CASE inside an aggregate decides, row by row, whether that row counts toward that column.' },
      title: 'CASE sends each amount to one column',
      body: 'For each row, CASE puts the amount in paid_amt if it is paid and 0 otherwise. Same for refunds. Each row now carries one number per column.',
      progress: 0.48,
      code: { language: 'sql', title: 'One column per condition', source: caseQuery, highlight: [3, 4] },
    },
    {
      id: 'pivot',
      short: 'Pivot',
      kind: 'result',
      metrics: { rows: 2, cols: 3 },
      metricFocus: ['rows'],
      callout: { kind: 'notice', text: 'AVG of a 1/0 flag is a rate. West: 1 refund out of 3 orders = 33%.' },
      title: 'SUM each column, one row per region',
      body: 'GROUP BY region sums each CASE column separately. One pass over the table gives paid, refunded and a refund rate.',
      progress: 0.68,
      code: { language: 'sql', title: 'One row per region', source: caseQuery, highlight: [5] },
    },
    {
      id: 'deeper',
      short: 'Shortcuts',
      kind: 'technique',
      scene: 'filter',
      metrics: { rows: 2, cols: 3 },
      callout: {
        kind: 'pitfall',
        text: 'ELSE 0 versus ELSE NULL matters for AVG and COUNT. COUNT(CASE … THEN 1 END) counts matches only because the missing ELSE is NULL.',
      },
      title: 'FILTER and PIVOT say the same thing',
      body: 'Postgres and DuckDB support FILTER (WHERE …) on any aggregate. Snowflake, BigQuery and Databricks have a PIVOT clause. CASE works everywhere, so it is the safe interview answer.',
      progress: 0.85,
      code: { language: 'sql', title: 'The FILTER clause', source: `SELECT
  region,
  SUM(amount) FILTER (WHERE status = 'paid')     AS paid,
  COUNT(*)    FILTER (WHERE status = 'refunded') AS refunds
FROM orders
GROUP BY region;` },
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'pivot',
      metrics: { rows: 2, cols: 3 },
      callout: { kind: 'interview', text: '"I use SUM(CASE WHEN … THEN x ELSE 0 END) per column, and AVG of a 1/0 flag for rates, all in one pass."' },
      title: 'Check yourself',
      body: 'Two questions. Pick before you look.',
      quiz: [
        {
          prompt: 'Which expression counts mobile sessions?',
          choices: [
            "COUNT(CASE WHEN device = 'mobile' THEN 1 END)",
            "COUNT(CASE WHEN device = 'mobile' THEN 1 ELSE 0 END)",
          ],
          answer: 0,
          explain: 'COUNT counts non-NULL values. ELSE 0 is not NULL, so the second one counts every row.',
        },
        {
          prompt: 'Share of orders that were refunded, per region?',
          choices: [
            "AVG(CASE WHEN status = 'refunded' THEN 1.0 ELSE 0 END)",
            "SUM(CASE WHEN status = 'refunded' THEN 1 END)",
          ],
          answer: 0,
          explain: 'The average of a 1/0 flag is the fraction of rows where it is 1. Use 1.0 to avoid integer division.',
        },
      ],
      progress: 1,
    },
  ],
}

/* ------------------------------------------------------------------ */
/* Top N per group                                                      */
/* ------------------------------------------------------------------ */

const EMP = [
  ['a', 'Eng', 'ana', 180, 1],
  ['b', 'Eng', 'bo', 150, 2],
  ['c', 'Eng', 'cy', 150, 2],
  ['d', 'Eng', 'di', 120, 3],
  ['e', 'Ops', 'ed', 110, 1],
  ['f', 'Ops', 'fa', 90, 2],
  ['g', 'Ops', 'gu', 70, 3],
] as const

const empTable = (stage: 'rows' | 'ranked' | 'kept'): SceneTable => ({
  id: 'emp',
  title: 'employees',
  columns: stage === 'rows' ? ['dept', 'name', 'salary'] : ['dept', 'name', 'salary', 'rk'],
  rows: EMP.map(([k, dept, name, salary, rk]) =>
    row(k, stage === 'rows' ? [dept, name, salary] : [dept, name, salary, rk], {
      group: dept,
      state: stage === 'kept' ? (rk <= 2 ? 'hl' : 'drop') : undefined,
      tag: stage === 'kept' && rk <= 2 ? 'kept' : undefined,
      mark: stage === 'ranked' ? { 3: 'new' } : undefined,
    }),
  ),
  newCols: stage === 'ranked' ? [3] : undefined,
  groups: { Eng: 'Eng', Ops: 'Ops' },
})

const topFrames: Record<string, TableFrame> = {
  rows: { tables: [empTable('rows')] },
  max: {
    tables: [
      empTable('rows'),
      { id: 'm', title: 'GROUP BY dept', columns: ['dept', 'MAX(salary)'], rows: [row('e', ['Eng', 180], { state: 'new' }), row('o', ['Ops', 110], { state: 'new' })] },
    ],
    arrows: ['MAX'],
    note: { text: 'one number per dept, and the names are gone', tone: 'danger' },
  },
  ranked: { tables: [empTable('ranked')], note: { text: 'DENSE_RANK() OVER (PARTITION BY dept ORDER BY salary DESC)', tone: 'accent' } },
  kept: { tables: [empTable('kept')], note: { text: 'keep rk <= 2: bo and cy tie, both stay', tone: 'accent' } },
  cte: {
    tables: [
      { ...empTable('ranked'), title: 'ranked (CTE)', newCols: undefined },
      { id: 'out', title: 'WHERE rk <= 2', columns: ['dept', 'name', 'salary'], rows: EMP.filter((e) => e[4] <= 2).map(([k, dept, name, salary]) => row(k, [dept, name, salary], { state: 'new', group: dept })), groups: { Eng: 'Eng', Ops: 'Ops' } },
    ],
    arrows: ['outer query'],
    note: { text: 'no QUALIFY? rank in a CTE, filter outside' },
  },
}

const topN: LessonModule = {
  id: 'sql-top-n',
  title: 'Top N per group',
  summary: 'Rank inside each group, then keep the first N. Decide up front what a tie should do.',
  topicGroupId: 'sql',
  level: 'mechanics',
  prereqs: ['sql-ranking-ties'],
  eyebrow: 'SQL',
  durationMin: 3,
  accent: 'var(--signal)',
  Visual: tableVisual(topFrames, 'Employees ranked by salary inside each department, then filtered to the top two'),
  metrics: [
    { id: 'rows', label: 'Rows' },
    { id: 'kept', label: 'Kept' },
  ],
  learn: [
    { text: 'Why GROUP BY with MAX is not enough', stepId: 'max' },
    { text: 'Rank inside each group', stepId: 'ranked' },
    { text: 'Filter on the rank with QUALIFY', stepId: 'kept' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'rows',
      metrics: { rows: 7, kept: null },
      title: 'Before we start',
      body: 'This lesson builds on Ranking on a tie. Answer from memory.',
      quiz: [
        {
          prompt: 'Salaries 180, 150, 150, 120. What does DENSE_RANK give the 120?',
          choices: ['3', '4', '2'],
          answer: 0,
          explain: 'DENSE_RANK gives the tie 2 and 2, then continues at 3. RANK would give 4.',
        },
      ],
      progress: 0.1,
    },
    {
      id: 'max',
      short: 'MAX',
      kind: 'problem',
      metrics: { rows: 2, kept: null },
      callout: { kind: 'interview', text: '"Top 2 earners per department." One of the most asked SQL questions.' },
      title: 'GROUP BY gives a number, not the people',
      body: 'MAX(salary) per dept tells you 180 and 110, but not who, and not the second highest. You need to keep rows, so you need a window.',
      progress: 0.28,
    },
    {
      id: 'ranked',
      short: 'Rank',
      kind: 'concept',
      metrics: { rows: 7, kept: null },
      callout: { kind: 'key', text: 'PARTITION BY the group, ORDER BY what "top" means, then pick the ranking function by how ties should count.' },
      title: 'Rank inside each department',
      body: 'The ranking restarts for Ops. bo and cy tie at 150, so DENSE_RANK gives both 2.',
      progress: 0.48,
      code: { language: 'sql', title: 'A rank per department', source: `SELECT dept, name, salary,
  DENSE_RANK() OVER (
    PARTITION BY dept
    ORDER BY salary DESC
  ) AS rk
FROM employees;`, highlight: [2, 3, 4] },
    },
    {
      id: 'kept',
      short: 'Keep N',
      kind: 'result',
      metrics: { rows: 7, kept: 5 },
      metricFocus: ['kept'],
      title: 'Keep rank 2 or better',
      body: 'Eng keeps ana, bo and cy because of the tie. Ops keeps ed and fa. With ROW_NUMBER you would get exactly 2 per department, and one of bo or cy would be cut arbitrarily.',
      progress: 0.68,
      code: { language: 'sql', title: 'Filter on the window with QUALIFY', source: `SELECT dept, name, salary
FROM employees
QUALIFY DENSE_RANK() OVER (
  PARTITION BY dept ORDER BY salary DESC
) <= 2;` },
    },
    {
      id: 'deeper',
      short: 'Top 1',
      kind: 'technique',
      scene: 'cte',
      metrics: { rows: 7, kept: 5 },
      callout: {
        kind: 'notice',
        text: 'For top 1 only, MAX_BY / ARG_MAX (Databricks, DuckDB, Snowflake) returns the name of the max salary in one aggregate, with no window.',
      },
      title: 'Without QUALIFY, use a subquery',
      body: 'Postgres and SQL Server have no QUALIFY. Compute the rank in a CTE and filter outside. Every window needs a sort per partition, so on big data it costs a shuffle by dept.',
      progress: 0.85,
      code: { language: 'sql', title: 'Portable version', source: `WITH ranked AS (
  SELECT *, DENSE_RANK() OVER (
    PARTITION BY dept ORDER BY salary DESC) AS rk
  FROM employees
)
SELECT dept, name, salary
FROM ranked
WHERE rk <= 2;` },
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'kept',
      metrics: { rows: 7, kept: 5 },
      callout: { kind: 'interview', text: '"Rank with PARTITION BY the group, filter rank <= N, and I ask how ties count before choosing ROW_NUMBER or DENSE_RANK."' },
      title: 'Check yourself',
      body: 'Two questions. Pick before you look.',
      quiz: [
        {
          prompt: '"The 3 most recent orders per customer, exactly 3." Which function?',
          choices: ['ROW_NUMBER', 'RANK', 'DENSE_RANK'],
          answer: 0,
          explain: 'Exactly N rows means unique numbers. Add a tie-breaker like order_id to the ORDER BY.',
        },
        {
          prompt: 'Why can\'t you write WHERE rk <= 2 in the same SELECT that defines rk?',
          choices: ['rk is a reserved word', 'WHERE runs before window functions are computed'],
          answer: 1,
          explain: 'Windows run after WHERE. Use QUALIFY or filter in an outer query.',
        },
      ],
      progress: 1,
    },
  ],
}

/* ------------------------------------------------------------------ */
/* Latest row per key                                                   */
/* ------------------------------------------------------------------ */

const UPD = [
  ['1', 'u1', 'a@old', '03-01', 2],
  ['2', 'u1', 'a@new', '03-09', 1],
  ['3', 'u2', 'b@x', '03-04', 1],
  ['4', 'u3', 'c@one', '03-05', 1],
  ['5', 'u3', 'c@two', '03-05', 2],
] as const

const updTable = (stage: 'rows' | 'numbered' | 'kept' | 'tie'): SceneTable => ({
  id: 'u',
  title: 'user_updates',
  columns: stage === 'rows' ? ['user', 'email', 'updated'] : ['user', 'email', 'updated', 'rn'],
  rows: UPD.map(([k, user, email, at, rn]) =>
    row(k, stage === 'rows' ? [user, email, at] : [user, email, at, rn], {
      group: user,
      state:
        stage === 'kept' ? (rn === 1 ? 'hl' : 'drop') : stage === 'tie' && user === 'u3' ? 'danger' : undefined,
      tag: stage === 'kept' && rn === 1 ? 'latest' : stage === 'tie' && user === 'u3' ? 'same time' : undefined,
      mark: stage === 'numbered' ? { 3: 'new' } : undefined,
    }),
  ),
  focusCols: stage === 'tie' ? [2] : undefined,
  newCols: stage === 'numbered' ? [3] : undefined,
  groups: { u1: 'u1', u2: 'u2', u3: 'u3' },
})

const dedupeFrames: Record<string, TableFrame> = {
  rows: { tables: [updTable('rows')], note: { text: '5 rows, 3 users' } },
  numbered: { tables: [updTable('numbered')], note: { text: 'ROW_NUMBER() OVER (PARTITION BY user ORDER BY updated DESC)', tone: 'accent' } },
  kept: { tables: [updTable('kept')], note: { text: 'QUALIFY rn = 1: one row per user', tone: 'accent' } },
  tie: { tables: [updTable('tie')], note: { text: 'u3 has two rows at 03-05: which is latest?', tone: 'danger' } },
}

const dedupe: LessonModule = {
  id: 'sql-dedupe-latest',
  title: 'Latest row per key: dedupe with QUALIFY',
  summary: 'Number the rows of each key newest first and keep number 1. The pattern behind every dedupe and CDC merge.',
  topicGroupId: 'sql',
  level: 'mechanics',
  prereqs: ['sql-top-n'],
  eyebrow: 'SQL',
  durationMin: 3,
  accent: 'var(--signal)',
  Visual: tableVisual(dedupeFrames, 'User updates numbered newest first per user, keeping the latest'),
  metrics: [
    { id: 'rows', label: 'Rows' },
    { id: 'users', label: 'Users' },
  ],
  learn: [
    { text: 'Why DISTINCT and MAX do not dedupe whole rows', stepId: 'refresh' },
    { text: 'ROW_NUMBER newest first, keep 1', stepId: 'kept' },
    { text: 'Making it deterministic on ties', stepId: 'tie' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'rows',
      metrics: { rows: 5, users: 3 },
      title: 'Before we start',
      body: 'This lesson builds on Top N per group. Answer from memory.',
      quiz: [
        {
          prompt: '"Exactly one row per group" needs which ranking function?',
          choices: ['ROW_NUMBER', 'RANK', 'DENSE_RANK'],
          answer: 0,
          explain: 'Only ROW_NUMBER guarantees a single row numbered 1, as long as the ORDER BY has no ties.',
        },
      ],
      progress: 0.1,
    },
    {
      id: 'refresh',
      short: 'The problem',
      kind: 'problem',
      scene: 'rows',
      metrics: { rows: 5, users: 3 },
      callout: { kind: 'key', text: 'SELECT DISTINCT removes identical rows only. MAX(updated) gives the time but not the email that goes with it.' },
      title: 'Several versions of each user',
      body: 'A raw feed has one row per change. You want the current email per user. DISTINCT keeps both u1 rows because the emails differ. GROUP BY user with MAX(updated) loses the email.',
      progress: 0.28,
    },
    {
      id: 'numbered',
      short: 'Number',
      kind: 'concept',
      metrics: { rows: 5, users: 3 },
      title: 'Number each user\'s rows, newest first',
      body: 'PARTITION BY user restarts the count for each user. ORDER BY updated DESC puts the latest row at 1.',
      progress: 0.45,
      code: { language: 'sql', title: 'Newest first within each user', source: `ROW_NUMBER() OVER (
  PARTITION BY user_id
  ORDER BY updated_at DESC
) AS rn` },
    },
    {
      id: 'kept',
      short: 'Keep 1',
      kind: 'result',
      metrics: { rows: 3, users: 3 },
      metricFocus: ['rows'],
      title: 'Keep rn = 1',
      body: 'One row per user, with every column from that row. This is the same step that cleans a CDC batch before a MERGE.',
      progress: 0.62,
      code: { language: 'sql', title: 'Latest row per user', source: `SELECT *
FROM user_updates
QUALIFY ROW_NUMBER() OVER (
  PARTITION BY user_id
  ORDER BY updated_at DESC
) = 1;` },
    },
    {
      id: 'tie',
      short: 'Tie',
      kind: 'pitfall',
      metrics: { rows: 3, users: 3 },
      callout: { kind: 'pitfall', text: 'If two rows share the latest timestamp, ROW_NUMBER picks one arbitrarily, and a rerun can pick the other.' },
      title: 'Two rows at the same time',
      body: 'u3 has two updates at 03-05. Add a tie-breaker that is unique and increasing, such as a log sequence number or ingest id: ORDER BY updated_at DESC, lsn DESC.',
      progress: 0.78,
      code: { language: 'sql', title: 'Deterministic latest row', source: `QUALIFY ROW_NUMBER() OVER (
  PARTITION BY user_id
  ORDER BY updated_at DESC, lsn DESC
) = 1`, highlight: [3] },
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'kept',
      metrics: { rows: 3, users: 3 },
      callout: { kind: 'interview', text: '"ROW_NUMBER over the key, newest first with a unique tie-breaker, keep 1. It is my dedupe and my CDC pre-merge step."' },
      title: 'Check yourself',
      body: 'Two questions. Pick before you look.',
      quiz: [
        {
          prompt: 'Keep the first-ever signup per email instead. What changes?',
          choices: ['PARTITION BY signup_at', 'ORDER BY signup_at ASC', 'Use RANK'],
          answer: 1,
          explain: 'Same pattern, opposite order: the oldest row gets 1.',
        },
        {
          prompt: 'Why not SELECT DISTINCT user_id, email?',
          choices: ['It is slow', 'Rows with different emails are not duplicates, so both stay', 'DISTINCT ignores NULLs'],
          answer: 1,
          explain: 'DISTINCT only collapses rows that are identical in every selected column.',
        },
      ],
      progress: 1,
    },
  ],
}

/* ------------------------------------------------------------------ */
/* LAG and LEAD                                                         */
/* ------------------------------------------------------------------ */

const DAYS = [
  ['1', 'A', '03-01', 100, null, null],
  ['2', 'A', '03-02', 120, 100, 20],
  ['3', 'A', '03-03', 90, 120, -30],
  ['4', 'B', '03-01', 50, null, null],
  ['5', 'B', '03-02', 80, 50, 30],
] as const

const lagTable = (stage: 'rows' | 'lag' | 'delta'): SceneTable => ({
  id: 'rev',
  title: 'daily_revenue',
  columns:
    stage === 'rows' ? ['store', 'day', 'rev'] : stage === 'lag' ? ['store', 'day', 'rev', 'prev'] : ['store', 'day', 'rev', 'prev', 'change'],
  rows: DAYS.map(([k, store, day, rev, prev, change]) =>
    row(
      k,
      stage === 'rows' ? [store, day, rev] : stage === 'lag' ? [store, day, rev, prev] : [store, day, rev, prev, change],
      {
        group: store,
        mark: stage === 'lag' ? { 3: 'new' } : stage === 'delta' ? (change !== null && change < 0 ? { 4: 'danger' } : { 4: 'new' }) : undefined,
        state: stage !== 'rows' && prev === null ? 'hl' : undefined,
        tag: stage !== 'rows' && prev === null ? 'first day' : undefined,
      },
    ),
  ),
  newCols: stage === 'lag' ? [3] : stage === 'delta' ? [4] : undefined,
  groups: { A: 'store A', B: 'store B' },
})

const lagFrames: Record<string, TableFrame> = {
  rows: { tables: [lagTable('rows')] },
  lag: { tables: [lagTable('lag')], note: { text: 'LAG(rev) looks one row back inside the store', tone: 'accent' } },
  delta: { tables: [lagTable('delta')], note: { text: 'change = rev - prev', tone: 'accent' } },
  lead: {
    tables: [
      {
        id: 'ev',
        title: 'events (user 7)',
        columns: ['time', 'next_time', 'gap'],
        rows: [
          row('1', ['10:00', '10:05', '5 min'], { mark: { 1: 'new', 2: 'new' } }),
          row('2', ['10:05', '10:45', '40 min'], { mark: { 1: 'new', 2: 'hl' } }),
          row('3', ['10:45', '10:50', '5 min'], { mark: { 1: 'new', 2: 'new' } }),
          row('4', ['10:50', null, null], { state: 'hl', tag: 'last event' }),
        ],
        newCols: [1, 2],
      },
    ],
    note: { text: 'LEAD looks one row forward: the last row gets NULL', tone: 'accent' },
  },
  gaps: {
    tables: [
      {
        id: 'rev',
        title: 'daily_revenue (store A)',
        columns: ['day', 'rev', 'prev'],
        rows: [
          row('1', ['03-01', 100, null]),
          row('m', ['03-02', '—', '—'], { state: 'drop', tag: 'missing' }),
          row('3', ['03-03', 90, 100], { state: 'danger', tag: 'compares with 03-01', mark: { 2: 'danger' } }),
        ],
        newCols: [2],
      },
    ],
    note: { text: 'LAG = previous row, not previous day', tone: 'danger' },
  },
}

const lagLead: LessonModule = {
  id: 'sql-lag-lead',
  title: 'LAG and LEAD: change since the previous row',
  summary: 'Reach one row back or forward inside a partition, without a self-join.',
  topicGroupId: 'sql',
  level: 'mechanics',
  prereqs: ['sql-dedupe-latest'],
  eyebrow: 'SQL',
  durationMin: 3,
  accent: 'var(--signal)',
  Visual: tableVisual(lagFrames, 'Daily revenue per store with the previous day pulled alongside'),
  metrics: [
    { id: 'rows', label: 'Rows' },
    { id: 'nulls', label: 'NULL prev' },
  ],
  learn: [
    { text: 'What LAG returns, and the first-row NULL', stepId: 'lag' },
    { text: 'Day-over-day change', stepId: 'delta' },
    { text: 'LEAD and the gap to the next event', stepId: 'lead' },
    { text: 'Why missing days break LAG', stepId: 'gaps' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'rows',
      metrics: { rows: 5, nulls: null },
      title: 'Before we start',
      body: 'This lesson builds on Latest row per key. Answer from memory.',
      quiz: [
        {
          prompt: 'In ROW_NUMBER() OVER (PARTITION BY user ORDER BY t DESC), what does PARTITION BY do?',
          choices: ['Removes duplicate users', 'Restarts the calculation for each user', 'Sorts the output'],
          answer: 1,
          explain: 'The window restarts per partition. LAG uses the same idea: "previous row" means previous within the partition.',
        },
      ],
      progress: 0.1,
    },
    {
      id: 'refresh',
      short: 'The ask',
      kind: 'problem',
      scene: 'rows',
      metrics: { rows: 5, nulls: null },
      callout: { kind: 'key', text: 'Before windows, this took a self-join on store and day - 1. LAG does it in one pass and handles uneven dates.' },
      title: 'How did revenue change since yesterday?',
      body: 'Each row needs a value from the row before it. Rows in SQL do not know about each other, so you ask a window for it.',
      progress: 0.25,
    },
    {
      id: 'lag',
      short: 'LAG',
      kind: 'concept',
      metrics: { rows: 5, nulls: 2 },
      metricFocus: ['nulls'],
      callout: { kind: 'notice', text: 'The first row of each partition has no previous row, so LAG returns NULL there.' },
      title: 'LAG pulls the previous row\'s value',
      body: 'Inside store A, ordered by day, the 03-02 row gets 100 from 03-01. Store B starts over, so its first day gets NULL too.',
      progress: 0.45,
      code: { language: 'sql', title: 'Previous day\'s revenue', source: `SELECT store, day, rev,
  LAG(rev) OVER (
    PARTITION BY store
    ORDER BY day
  ) AS prev
FROM daily_revenue;`, highlight: [2, 3, 4] },
    },
    {
      id: 'delta',
      short: 'Change',
      kind: 'result',
      metrics: { rows: 5, nulls: 2 },
      title: 'Subtract to get the change',
      body: 'rev - prev gives +20, then -30 for store A. For a percent change, divide by prev, and guard against prev = 0 with NULLIF.',
      progress: 0.65,
      code: { language: 'sql', title: 'Change and percent change', source: `rev - LAG(rev) OVER w AS change,
(rev - LAG(rev) OVER w)
  / NULLIF(LAG(rev) OVER w, 0) AS pct_change
...
WINDOW w AS (PARTITION BY store ORDER BY day)` },
    },
    {
      id: 'lead',
      short: 'LEAD',
      kind: 'technique',
      metrics: { rows: 4, nulls: 1 },
      metricFocus: ['nulls'],
      callout: { kind: 'notice', text: 'LAG(x, 1, 0) returns 0 instead of NULL at the edge. LAG(x, 7) reaches seven rows back.' },
      title: 'LEAD looks one row forward',
      body: 'For each event, LEAD(time) is the next event\'s time. Subtract and you get the gap until the next event. The 40-minute gap stands out, and the last event has no next row, so it gets NULL.',
      progress: 0.78,
      code: { language: 'sql', title: 'Time until the next event', source: `SELECT user_id, event_time,
  LEAD(event_time) OVER (
    PARTITION BY user_id ORDER BY event_time
  ) AS next_time,
  LEAD(event_time) OVER (
    PARTITION BY user_id ORDER BY event_time
  ) - event_time AS gap
FROM events;`, highlight: [2, 5] },
    },
    {
      id: 'gaps',
      short: 'Missing days',
      kind: 'pitfall',
      metrics: { rows: 2, nulls: 1 },
      callout: {
        kind: 'pitfall',
        text: 'Join to a date spine (one row per calendar day) before LAG if days can be missing, or check that the previous row is really yesterday.',
      },
      title: 'LAG counts rows, not days',
      body: 'Store A has no row for 03-02. LAG on 03-03 returns 03-01\'s revenue, so the "day-over-day" change is really two days. Nothing errors.',
      progress: 0.9,
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'gaps',
      metrics: { rows: 5, nulls: 2 },
      callout: { kind: 'interview', text: '"LAG over the entity ordered by time gives the previous row; I check for missing dates, since LAG counts rows, not days."' },
      title: 'Check yourself',
      body: 'Two questions. Pick before you look.',
      quiz: [
        {
          prompt: 'Users whose order amount went down compared with their previous order. Key piece?',
          choices: [
            'LAG(amount) OVER (PARTITION BY user_id ORDER BY order_time)',
            'MAX(amount) GROUP BY user_id',
            'LEAD(amount) OVER (ORDER BY amount)',
          ],
          answer: 0,
          explain: 'Previous order per user: partition by user, order by time, then compare amount < prev.',
        },
        {
          prompt: 'Week-over-week growth from a daily table with no missing days?',
          choices: ['LAG(rev, 7)', 'LAG(rev, 1)', 'LEAD(rev, 7)'],
          answer: 0,
          explain: 'Seven rows back is seven days back only because every day is present.',
        },
      ],
      progress: 1,
    },
  ],
}

/* ------------------------------------------------------------------ */
/* Running totals and frames                                            */
/* ------------------------------------------------------------------ */

const SALES = [
  ['1', '03-01', 10, 10, 10, null],
  ['2', '03-02', 20, 30, 60, 15],
  ['3', '03-02', 30, 60, 60, 20],
  ['4', '03-03', 40, 100, 100, 30],
] as const

const salesTable = (stage: 'rows' | 'rows-frame' | 'range' | 'moving'): SceneTable => ({
  id: 's',
  title: 'sales',
  columns:
    stage === 'rows'
      ? ['day', 'amount']
      : stage === 'moving'
        ? ['day', 'amount', 'avg_3']
        : ['day', 'amount', stage === 'range' ? 'running (default)' : 'running'],
  rows: SALES.map(([k, day, amt, rowsTot, rangeTot]) =>
    row(
      k,
      stage === 'rows'
        ? [day, amt]
        : stage === 'moving'
          ? [day, amt, k === '1' ? 10 : k === '2' ? 15 : k === '3' ? 20 : 30]
          : [day, amt, stage === 'range' ? rangeTot : rowsTot],
      {
        state: stage === 'range' && day === '03-02' ? 'danger' : undefined,
        tag: stage === 'range' && day === '03-02' ? 'peers' : undefined,
        mark: stage === 'rows-frame' || stage === 'moving' ? { 2: 'new' } : undefined,
      },
    ),
  ),
  newCols: stage === 'rows' ? undefined : [2],
})

const runFrames: Record<string, TableFrame> = {
  rows: { tables: [salesTable('rows')], note: { text: 'two sales on 03-02' } },
  running: { tables: [salesTable('rows-frame')], note: { text: 'ROWS: each row adds itself to everything before it', tone: 'accent' } },
  range: { tables: [salesTable('range')], note: { text: 'default RANGE: both 03-02 rows see each other → 60, 60', tone: 'danger' } },
  moving: { tables: [salesTable('moving')], note: { text: 'ROWS BETWEEN 2 PRECEDING AND CURRENT ROW', tone: 'accent' } },
  calendar: {
    tables: [
      {
        id: 'c',
        title: 'sales (days missing)',
        columns: ['day', 'amount', 'ROWS 2 prec.', "RANGE '2 days'"],
        rows: [
          row('1', ['03-01', 10, 10, 10]),
          row('2', ['03-02', 20, 15, 15]),
          row('5', ['03-05', 30, 20, 30], { state: 'danger', mark: { 2: 'danger', 3: 'new' } }),
          row('6', ['03-06', 40, 30, 35], { state: 'danger', mark: { 2: 'danger', 3: 'new' } }),
        ],
        newCols: [2, 3],
      },
    ],
    note: { text: 'ROWS reaches back to 03-01 and 03-02; RANGE stays inside 3 days', tone: 'accent' },
  },
}

const runningTotals: LessonModule = {
  id: 'sql-running-totals',
  title: 'Running totals: ROWS versus RANGE',
  summary: 'A window frame decides which rows an aggregate sees. The default frame surprises people on ties.',
  topicGroupId: 'sql',
  level: 'mechanics',
  prereqs: ['sql-lag-lead'],
  eyebrow: 'SQL',
  durationMin: 4,
  accent: 'var(--signal)',
  Visual: tableVisual(runFrames, 'Sales with a running total and a moving average under different frames'),
  metrics: [
    { id: 'rows', label: 'Rows' },
    { id: 'total', label: 'Total at 2nd 03-02 row' },
  ],
  learn: [
    { text: 'What a window frame is', stepId: 'refresh' },
    { text: 'A running total with ROWS', stepId: 'running' },
    { text: 'Why the default frame doubles up on ties', stepId: 'range' },
    { text: 'Moving averages', stepId: 'moving' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'rows',
      metrics: { rows: 4, total: null },
      title: 'Before we start',
      body: 'This lesson builds on LAG and LEAD. Answer from memory.',
      quiz: [
        {
          prompt: 'LAG(rev) on the first row of a partition returns…',
          choices: ['0', 'NULL', 'The same row\'s rev'],
          answer: 1,
          explain: 'There is no previous row, so NULL, unless you pass a default as the third argument.',
        },
      ],
      progress: 0.08,
    },
    {
      id: 'refresh',
      short: 'Frames',
      kind: 'concept',
      scene: 'rows',
      metrics: { rows: 4, total: null },
      callout: { kind: 'key', text: 'PARTITION BY picks the group. ORDER BY sorts it. The frame picks which of those rows the aggregate adds up for the current row.' },
      title: 'An aggregate over a window sees a frame',
      body: 'SUM(amount) OVER (PARTITION BY region) sums the whole partition. Add ORDER BY and a frame, and each row sums only the rows up to itself: a running total.',
      progress: 0.2,
    },
    {
      id: 'running',
      short: 'ROWS',
      kind: 'concept',
      metrics: { rows: 4, total: 60 },
      title: 'ROWS: a running total row by row',
      body: 'Each row adds its amount to the total of every row before it: 10, 30, 60, 100. ROWS counts physical rows, so the two 03-02 sales get different totals.',
      progress: 0.38,
      code: { language: 'sql', title: 'Running total, explicit frame', source: `SUM(amount) OVER (
  ORDER BY day, id
  ROWS BETWEEN UNBOUNDED PRECEDING
       AND CURRENT ROW
) AS running`, highlight: [3, 4] },
    },
    {
      id: 'range',
      short: 'Default',
      kind: 'pitfall',
      metrics: { rows: 4, total: 60 },
      metricFocus: ['total'],
      callout: { kind: 'pitfall', text: 'With ORDER BY and no frame, the default is RANGE UNBOUNDED PRECEDING: rows tied on the ORDER BY value are included together.' },
      title: 'Leave out the frame and ties share a total',
      body: 'ORDER BY day alone uses RANGE. Both 03-02 rows are "peers", so both see 10 + 20 + 30 = 60. The running total jumps from 10 to 60 with no 30 in between.',
      progress: 0.55,
      code: { language: 'sql', title: 'Looks the same, behaves differently', source: `SUM(amount) OVER (
  ORDER BY day
) AS running   -- RANGE by default` },
    },
    {
      id: 'moving',
      short: 'Moving avg',
      kind: 'technique',
      metrics: { rows: 4, total: null },
      title: 'A moving average is a sliding frame',
      body: '2 PRECEDING AND CURRENT ROW averages up to three rows: 10, 15, 20, 30. The first rows average fewer values because there is less history.',
      progress: 0.72,
      code: { language: 'sql', title: '3-row moving average', source: `AVG(amount) OVER (
  ORDER BY day, id
  ROWS BETWEEN 2 PRECEDING AND CURRENT ROW
) AS avg_3`, highlight: [3] },
    },
    {
      id: 'deeper',
      short: 'By time',
      kind: 'technique',
      scene: 'calendar',
      metrics: { rows: 4, total: null },
      callout: {
        kind: 'notice',
        text: 'A "7-day average" written as ROWS 6 PRECEDING is 7 rows, not 7 days. Use a RANGE with an interval, or fill the days with a date spine.',
      },
      title: 'RANGE with an interval follows the calendar',
      body: 'Days 03-03 and 03-04 are missing. ROWS 2 PRECEDING still averages three rows, reaching back to 03-01. RANGE INTERVAL \'2 days\' PRECEDING keeps only rows within the last three calendar days: 30 and 35. Postgres, DuckDB and Snowflake support it.',
      progress: 0.86,
      code: { language: 'sql', title: 'A true 3-day window', source: `AVG(amount) OVER (
  ORDER BY day
  RANGE BETWEEN INTERVAL '2 days' PRECEDING
        AND CURRENT ROW
) AS avg_3d`, highlight: [3] },
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'running',
      metrics: { rows: 4, total: 60 },
      callout: { kind: 'interview', text: '"I always write the frame: ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW, with a unique ORDER BY."' },
      title: 'Check yourself',
      body: 'Two questions. Pick before you look.',
      quiz: [
        {
          prompt: 'SUM(x) OVER (ORDER BY day) with no frame uses…',
          choices: ['ROWS, unbounded preceding', 'RANGE, unbounded preceding to current row', 'The whole partition'],
          answer: 1,
          explain: 'With ORDER BY, the default is RANGE up to the current row, including its peers.',
        },
        {
          prompt: 'SUM(x) OVER (PARTITION BY region) with no ORDER BY gives…',
          choices: ['A running total', 'The region total on every row'],
          answer: 1,
          explain: 'With no ORDER BY, the frame is the whole partition.',
        },
      ],
      progress: 1,
    },
  ],
}

/* ------------------------------------------------------------------ */
/* Gaps and islands                                                     */
/* ------------------------------------------------------------------ */

const LOGINS = [
  ['1', 1, 1, 0],
  ['2', 2, 2, 0],
  ['3', 3, 3, 0],
  ['4', 5, 4, 1],
  ['5', 6, 5, 1],
  ['6', 9, 6, 3],
] as const

const loginTable = (stage: 'rows' | 'rn' | 'grp'): SceneTable => ({
  id: 'l',
  title: 'logins (user 7)',
  columns: stage === 'rows' ? ['day'] : stage === 'rn' ? ['day', 'rn'] : ['day', 'rn', 'day - rn'],
  rows: LOGINS.map(([k, day, rn, grp]) =>
    row(k, stage === 'rows' ? [day] : stage === 'rn' ? [day, rn] : [day, rn, grp], {
      group: stage === 'grp' ? String(grp) : undefined,
      mark: stage === 'rn' ? { 1: 'new' } : stage === 'grp' ? { 2: 'hl' } : undefined,
    }),
  ),
  newCols: stage === 'rn' ? [1] : stage === 'grp' ? [2] : undefined,
  groups: stage === 'grp' ? { '0': 'island 0', '1': 'island 1', '3': 'island 3' } : undefined,
})

const gapsFrames: Record<string, TableFrame> = {
  rows: { tables: [loginTable('rows')], note: { text: 'days 4, 7 and 8 are missing' } },
  rn: { tables: [loginTable('rn')], note: { text: 'ROW_NUMBER() OVER (ORDER BY day)', tone: 'accent' } },
  grp: { tables: [loginTable('grp')], note: { text: 'inside a streak, day and rn rise together, so day - rn stays put', tone: 'accent' } },
  islands: {
    tables: [
      loginTable('grp'),
      {
        id: 'out',
        title: 'streaks',
        columns: ['start', 'end', 'days'],
        rows: [row('0', [1, 3, 3], { state: 'new', tag: 'longest' }), row('1', [5, 6, 2], { state: 'new' }), row('3', [9, 9, 1], { state: 'new' })],
      },
    ],
    arrows: ['GROUP BY day - rn'],
  },
  flags: {
    tables: [
      {
        id: 'f',
        title: 'logins (user 7)',
        columns: ['day', 'prev', 'new_island', 'island_id'],
        rows: [
          row('1', [1, null, 1, 1], { group: '1', mark: { 2: 'hl', 3: 'new' } }),
          row('2', [2, 1, 0, 1], { group: '1', mark: { 3: 'new' } }),
          row('3', [3, 2, 0, 1], { group: '1', mark: { 3: 'new' } }),
          row('4', [5, 3, 1, 2], { group: '2', mark: { 2: 'hl', 3: 'new' } }),
          row('5', [6, 5, 0, 2], { group: '2', mark: { 3: 'new' } }),
          row('6', [9, 6, 1, 3], { group: '3', mark: { 2: 'hl', 3: 'new' } }),
        ],
        newCols: [1, 2, 3],
        groups: { '1': 'island 1', '2': 'island 2', '3': 'island 3' },
      },
    ],
    note: { text: 'flag a start when the gap > 1, then a running SUM numbers the islands', tone: 'accent' },
  },
}

const gapsIslands: LessonModule = {
  id: 'sql-gaps-islands',
  title: 'Gaps and islands: consecutive streaks',
  summary: 'Find runs of consecutive days with one trick: day minus row number is constant inside a streak.',
  topicGroupId: 'sql',
  level: 'mechanics',
  prereqs: ['sql-running-totals'],
  eyebrow: 'SQL',
  durationMin: 4,
  accent: 'var(--signal)',
  Visual: tableVisual(gapsFrames, 'Login days numbered, then grouped into streaks by day minus row number'),
  metrics: [
    { id: 'rows', label: 'Login days' },
    { id: 'islands', label: 'Streaks' },
    { id: 'longest', label: 'Longest streak' },
  ],
  learn: [
    { text: 'What islands and gaps are', stepId: 'refresh' },
    { text: 'The day minus row number trick', stepId: 'grp' },
    { text: 'The LAG and running-sum version', stepId: 'deeper' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'rows',
      metrics: { rows: 6, islands: null, longest: null },
      title: 'Before we start',
      body: 'This lesson builds on Running totals. Answer from memory.',
      quiz: [
        {
          prompt: 'SUM(flag) OVER (ORDER BY day ROWS UNBOUNDED PRECEDING) over flags 1, 0, 0, 1, 0 gives…',
          choices: ['1, 1, 1, 2, 2', '1, 0, 0, 1, 0', '2, 2, 2, 2, 2'],
          answer: 0,
          explain: 'A running sum of a "new streak starts here" flag numbers the streaks. Keep that in mind for the last step.',
        },
      ],
      progress: 0.08,
    },
    {
      id: 'refresh',
      short: 'Islands',
      kind: 'problem',
      scene: 'rows',
      metrics: { rows: 6, islands: null, longest: null },
      callout: { kind: 'interview', text: '"Find each user\'s longest login streak." A classic at product and data companies.' },
      title: 'Runs of consecutive values are islands',
      body: 'User 7 logged in on days 1, 2, 3, 5, 6 and 9. The runs 1–3, 5–6 and 9 are islands. The missing days are gaps. We need a value that is the same for every day in one run.',
      progress: 0.22,
    },
    {
      id: 'rn',
      short: 'Number',
      kind: 'concept',
      metrics: { rows: 6, islands: null, longest: null },
      title: 'Number the days in order',
      body: 'ROW_NUMBER gives 1 to 6 with no gaps. The days themselves do have gaps. Compare the two columns.',
      progress: 0.38,
      code: { language: 'sql', title: 'A gapless counter', source: `SELECT day,
  ROW_NUMBER() OVER (ORDER BY day) AS rn
FROM logins
WHERE user_id = 7;` },
    },
    {
      id: 'grp',
      short: 'day - rn',
      kind: 'concept',
      metrics: { rows: 6, islands: 3, longest: null },
      metricFocus: ['islands'],
      callout: { kind: 'key', text: 'Within a streak, day and rn both go up by 1, so their difference does not change. A gap bumps the difference.' },
      title: 'day minus rn labels each streak',
      body: 'Days 1, 2, 3 minus rn 1, 2, 3 give 0, 0, 0. Days 5, 6 minus 4, 5 give 1, 1. Day 9 minus 6 gives 3. Three labels, three streaks.',
      progress: 0.55,
    },
    {
      id: 'islands',
      short: 'Group',
      kind: 'result',
      metrics: { rows: 6, islands: 3, longest: 3 },
      metricFocus: ['longest'],
      title: 'Group by the label',
      body: 'MIN and MAX of day give each streak\'s start and end, and COUNT gives its length. For dates, subtract rn as days: day - rn * INTERVAL \'1 day\'.',
      progress: 0.7,
      code: { language: 'sql', title: 'Streaks per user', source: `WITH t AS (
  SELECT user_id, day,
    day - ROW_NUMBER() OVER (
      PARTITION BY user_id ORDER BY day) AS grp
  FROM logins
)
SELECT user_id, MIN(day) AS start_day,
       MAX(day) AS end_day, COUNT(*) AS days
FROM t
GROUP BY user_id, grp;`, highlight: [3, 4, 10] },
    },
    {
      id: 'deeper',
      short: 'LAG version',
      kind: 'technique',
      scene: 'flags',
      metrics: { rows: 6, islands: 3, longest: 3 },
      callout: {
        kind: 'pitfall',
        text: 'Duplicate days break the rn trick (two rows, one day). Dedupe to one row per user per day first.',
      },
      title: 'The general version: flag, then running sum',
      body: 'Flag a row 1 when it starts a new island (day - LAG(day) > 1, or the first row), then a running SUM of the flag is the island id. Change the rule to "more than 30 minutes since the last event" and the same query is sessionization.',
      progress: 0.86,
      code: { language: 'sql', title: 'Islands with LAG and a running sum', source: `WITH f AS (
  SELECT user_id, day,
    CASE WHEN day - LAG(day) OVER w = 1
         THEN 0 ELSE 1 END AS new_island
  FROM logins
  WINDOW w AS (PARTITION BY user_id ORDER BY day)
)
SELECT *, SUM(new_island) OVER (
  PARTITION BY user_id ORDER BY day
  ROWS UNBOUNDED PRECEDING) AS island_id
FROM f;` },
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'islands',
      metrics: { rows: 6, islands: 3, longest: 3 },
      callout: { kind: 'interview', text: '"day minus ROW_NUMBER is constant inside a streak, so I group by it. For time gaps I flag starts with LAG and number them with a running sum."' },
      title: 'Check yourself',
      body: 'Two questions. Pick before you look.',
      quiz: [
        {
          prompt: 'Days 10, 11, 13 with rn 1, 2, 3. What are the day - rn labels?',
          choices: ['9, 9, 10', '10, 10, 10', '9, 10, 11'],
          answer: 0,
          explain: '10-1 = 9, 11-2 = 9, 13-3 = 10. Two streaks: 10–11 and 13.',
        },
        {
          prompt: 'Split events into sessions with a 30-minute idle gap. Which version fits?',
          choices: ['day - ROW_NUMBER', 'LAG to flag a gap over 30 minutes, then a running SUM'],
          answer: 1,
          explain: 'The rn trick needs evenly spaced values. A gap threshold needs the flag-and-sum version.',
        },
      ],
      progress: 1,
    },
  ],
}

export const sqlPatternLessons = { casePivot, topN, dedupe, lagLead, runningTotals, gapsIslands }
