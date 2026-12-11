import { clauses, row } from '../../components/table/build'
import { tableVisual } from '../../components/table/tableVisual'
import type { SceneTable, TableFrame } from '../../components/table/types'
import type { LessonModule } from '../types'

/* ------------------------------------------------------------------ */
/* How a query runs                                                     */
/* ------------------------------------------------------------------ */

const ORDER = ['FROM', 'WHERE', 'GROUP BY', 'HAVING', 'SELECT', 'ORDER BY', 'LIMIT']
const WRITTEN = ['SELECT', 'FROM', 'WHERE', 'GROUP BY', 'HAVING', 'ORDER BY', 'LIMIT']
const ORDERS_COLS = ['id', 'region', 'amount']

const ordersAll = (drop = false): SceneTable => ({
  id: 'orders',
  title: 'orders',
  columns: ORDERS_COLS,
  rows: [
    row('1', [1, 'West', 40]),
    row('2', [2, 'West', 25]),
    row('3', [3, 'East', 70]),
    row('4', [4, 'West', 10], drop ? { state: 'drop', tag: '≤ 20' } : {}),
    row('5', [5, 'East', 30]),
    row('6', [6, 'North', 120]),
    row('7', [7, 'North', 15], drop ? { state: 'drop', tag: '≤ 20' } : {}),
  ],
  focusCols: drop ? [2] : undefined,
})

const grouped = (having: boolean): SceneTable => ({
  id: 'groups',
  title: 'groups',
  sub: 'one row per region',
  columns: ['region', 'SUM(amount)'],
  rows: [
    row('w', ['West', 65], having ? { state: 'drop', tag: '≤ 70' } : { state: 'new' }),
    row('e', ['East', 100], { state: 'new' }),
    row('n', ['North', 120], { state: 'new' }),
  ],
  focusCols: having ? [1] : [0],
})

const result = (rows: [string, number][], opts: { cut?: boolean; sorted?: boolean } = {}): SceneTable => ({
  id: 'result',
  title: 'result',
  sub: opts.sorted ? 'ORDER BY total DESC' : undefined,
  columns: ['region', 'total'],
  rows: rows.map(([region, total], i) =>
    row(region, [region, total], opts.cut && i > 0 ? { state: 'drop', tag: 'LIMIT 1' } : opts.sorted ? { state: 'hl' } : { state: 'new' }),
  ),
  newCols: [1],
  focusCols: opts.sorted ? [1] : undefined,
})

const QUERY = `SELECT region, SUM(amount) AS total
FROM orders
WHERE amount > 20
GROUP BY region
HAVING SUM(amount) > 70
ORDER BY total DESC
LIMIT 1;`

const queryOrderFrames: Record<string, TableFrame> = {
  written: {
    clauses: WRITTEN.map((label) => ({ label, state: 'todo' as const })),
    tables: [ordersAll()],
    note: { text: 'this is the order you write it in' },
  },
  from: { clauses: clauses(ORDER, 0), tables: [ordersAll()], note: { text: 'run order: FROM comes first', tone: 'accent' } },
  where: { clauses: clauses(ORDER, 1), tables: [ordersAll(true)], note: { text: 'WHERE tests single rows', tone: 'accent' } },
  group: { clauses: clauses(ORDER, 2), tables: [ordersAll(true), grouped(false)], arrows: ['GROUP BY region'] },
  having: {
    clauses: clauses(ORDER, 3),
    tables: [ordersAll(true), grouped(true)],
    arrows: ['GROUP BY region'],
    note: { text: 'HAVING tests groups', tone: 'accent' },
  },
  select: {
    clauses: clauses(ORDER, 4),
    tables: [grouped(true), result([['East', 100], ['North', 120]])],
    arrows: ['SELECT … AS total'],
  },
  order: {
    clauses: clauses(ORDER, 5),
    tables: [grouped(true), result([['North', 120], ['East', 100]], { sorted: true })],
    arrows: ['ORDER BY total DESC'],
    note: { text: 'ORDER BY can use the alias total', tone: 'accent' },
  },
  limit: {
    clauses: clauses(ORDER, 6),
    tables: [grouped(true), result([['North', 120], ['East', 100]], { cut: true })],
    arrows: ['LIMIT 1'],
  },
  alias: {
    clauses: clauses(ORDER, 1).map((c) => (c.label === 'WHERE' ? { ...c, label: 'WHERE total > 70 ✗' } : c)),
    tables: [{ ...ordersAll(), focusCols: [2] }],
    note: { text: 'WHERE runs before SELECT: "total" does not exist yet', tone: 'danger' },
  },
}

const queryOrder: LessonModule = {
  id: 'sql-query-order',
  title: 'How a query runs: the logical order',
  summary: 'You write SELECT first, but the database starts at FROM. Watch the rows shrink clause by clause.',
  topicGroupId: 'sql',
  level: 'basics',
  eyebrow: 'SQL',
  durationMin: 5,
  accent: 'var(--signal)',
  Visual: tableVisual(queryOrderFrames, 'Order rows filtered, grouped and sorted clause by clause'),
  metrics: [
    { id: 'rows', label: 'Rows in play' },
    { id: 'clause', label: 'Running clause' },
  ],
  learn: [
    { text: 'The order SQL clauses actually run in', stepId: 'from' },
    { text: 'Why WHERE sees rows and HAVING sees groups', stepId: 'having' },
    { text: 'Why an alias from SELECT fails in WHERE', stepId: 'deeper' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'written',
      metrics: { rows: 7, clause: null },
      title: 'Before we start',
      body: 'Here is an orders table, and the clauses in the order you would write them. Answer from what you already know.',
      quiz: [
        {
          prompt: 'The query starts with SELECT. Is SELECT the first clause the database evaluates?',
          choices: ['Yes, it is written first', 'No, FROM is evaluated first', 'It depends on the engine'],
          answer: 1,
          explain: 'The logical order starts at FROM. SELECT is fifth, after rows are filtered and grouped.',
        },
      ],
      progress: 0.06,
      code: { language: 'sql', title: 'The query', source: QUERY },
    },
    {
      id: 'from',
      short: '1 FROM',
      kind: 'concept',
      metrics: { rows: 7, clause: 'FROM' },
      callout: { kind: 'key', text: 'Run order: FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT. Joins are part of FROM.' },
      title: 'FROM picks the starting rows',
      body: 'The strip now shows the run order. The engine may physically reorder work, but the result always matches this logical order. FROM, with any joins, gives all seven orders.',
      progress: 0.16,
      code: { language: 'sql', title: 'The query', source: QUERY, highlight: [2] },
    },
    {
      id: 'where',
      short: '2 WHERE',
      kind: 'concept',
      metrics: { rows: 5, clause: 'WHERE' },
      metricFocus: ['rows'],
      title: 'WHERE filters single rows',
      body: 'Orders 4 and 7 are 20 or less, so they are gone before any grouping. WHERE can only look at one row at a time.',
      progress: 0.27,
      code: { language: 'sql', title: 'The query', source: QUERY, highlight: [3] },
    },
    {
      id: 'group',
      short: '3 GROUP BY',
      kind: 'concept',
      metrics: { rows: 3, clause: 'GROUP BY' },
      metricFocus: ['rows'],
      title: 'GROUP BY folds rows into groups',
      body: 'Five rows become three groups. West is 40 + 25 = 65, East is 70 + 30 = 100, North is 120.',
      progress: 0.38,
      code: { language: 'sql', title: 'The query', source: QUERY, highlight: [4] },
    },
    {
      id: 'having',
      short: '4 HAVING',
      kind: 'concept',
      metrics: { rows: 2, clause: 'HAVING' },
      metricFocus: ['rows'],
      callout: { kind: 'notice', text: 'Window functions run after HAVING and before ORDER BY. That is why filtering on one needs QUALIFY.' },
      title: 'HAVING filters whole groups',
      body: 'Grouping is done, so HAVING can test SUM(amount). West, at 65, is dropped. East and North stay.',
      progress: 0.49,
      code: { language: 'sql', title: 'The query', source: QUERY, highlight: [5] },
    },
    {
      id: 'select',
      short: '5 SELECT',
      kind: 'concept',
      metrics: { rows: 2, clause: 'SELECT' },
      title: 'SELECT computes the output columns',
      body: 'Only now are the output columns built, and only now does the alias total exist.',
      progress: 0.6,
      code: { language: 'sql', title: 'The query', source: QUERY, highlight: [1] },
    },
    {
      id: 'order',
      short: '6 ORDER BY',
      kind: 'concept',
      metrics: { rows: 2, clause: 'ORDER BY' },
      title: 'ORDER BY sorts, and can use the alias',
      body: 'ORDER BY runs after SELECT, so total is available. North, at 120, moves above East.',
      progress: 0.7,
      code: { language: 'sql', title: 'The query', source: QUERY, highlight: [6] },
    },
    {
      id: 'limit',
      short: '7 LIMIT',
      kind: 'result',
      metrics: { rows: 1, clause: 'LIMIT' },
      metricFocus: ['rows'],
      title: 'LIMIT cuts last',
      body: 'LIMIT keeps the first sorted row: North, 120. Because it runs last, LIMIT without ORDER BY returns an arbitrary row.',
      progress: 0.8,
      code: { language: 'sql', title: 'The query', source: QUERY, highlight: [7] },
    },
    {
      id: 'deeper',
      short: 'Aliases',
      kind: 'pitfall',
      scene: 'alias',
      metrics: { rows: 7, clause: 'WHERE' },
      callout: {
        kind: 'pitfall',
        text: 'Some engines, such as Snowflake and DuckDB, let you reuse a SELECT alias in WHERE. Do not rely on it in an interview; it fails in Postgres and SQL Server.',
      },
      title: 'Why WHERE total > 70 fails',
      body: 'Back at step 2: WHERE runs before SELECT, so total does not exist yet. Repeat the expression, filter in HAVING, or compute it in a CTE and filter outside.',
      progress: 0.9,
      code: {
        language: 'sql',
        title: 'Filter on a computed column with a CTE',
        source: `WITH totals AS (
  SELECT region, SUM(amount) AS total
  FROM orders
  GROUP BY region
)
SELECT * FROM totals
WHERE total > 70;`,
        highlight: [7],
      },
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'limit',
      metrics: { rows: 1, clause: 'LIMIT' },
      callout: { kind: 'interview', text: '"FROM and joins, WHERE, GROUP BY, HAVING, SELECT, then windows, ORDER BY, LIMIT."' },
      title: 'Check yourself',
      body: 'Two questions. Pick before you look.',
      quiz: [
        {
          prompt: 'Can ORDER BY use an alias defined in SELECT?',
          choices: ['Yes, ORDER BY runs after SELECT', 'No, aliases only work in WHERE'],
          answer: 0,
          explain: 'ORDER BY is evaluated after SELECT, so the alias exists by then.',
        },
        {
          prompt: 'Which runs first: a window function or HAVING?',
          choices: ['The window function', 'HAVING'],
          answer: 1,
          explain: 'Windows are computed over the rows that survive WHERE, GROUP BY and HAVING.',
        },
      ],
      progress: 1,
    },
  ],
}

/* ------------------------------------------------------------------ */
/* WHERE versus HAVING                                                  */
/* ------------------------------------------------------------------ */

const whereHavingFrames: Record<string, TableFrame> = {
  rows: { clauses: clauses(ORDER.slice(0, 5), 0, false), tables: [ordersAll()] },
  where: { clauses: clauses(ORDER.slice(0, 5), 1), tables: [ordersAll(true)], note: { text: 'row test: amount > 20', tone: 'accent' } },
  having: {
    clauses: clauses(ORDER.slice(0, 5), 3),
    tables: [ordersAll(true), grouped(true)],
    arrows: ['GROUP BY region'],
    note: { text: 'group test: SUM(amount) > 70', tone: 'accent' },
  },
  early: {
    tables: [ordersAll(true), grouped(false)],
    arrows: ['5 rows, not 7'],
    note: { text: 'filter in WHERE: fewer rows reach GROUP BY and the shuffle', tone: 'accent' },
  },
  contrast: {
    tables: [
      {
        id: 'w',
        title: 'WHERE amount > 20',
        sub: 'then group',
        columns: ['region', 'total'],
        rows: [row('w', ['West', 65]), row('e', ['East', 100]), row('n', ['North', 120])],
      },
      {
        id: 'h',
        title: 'HAVING SUM(amount) > 20',
        sub: 'group first',
        columns: ['region', 'total'],
        rows: [row('w', ['West', 75], { mark: { 1: 'hl' } }), row('e', ['East', 100]), row('n', ['North', 135], { mark: { 1: 'hl' } })],
      },
    ],
    arrows: ['versus'],
    note: { text: 'West and North differ: orders 4 and 7 are only removed by WHERE', tone: 'danger' },
  },
}

const whereHaving: LessonModule = {
  id: 'sql-where-having',
  title: 'WHERE versus HAVING',
  summary: 'WHERE removes rows before grouping. HAVING removes groups after. The same number can mean different things.',
  topicGroupId: 'sql',
  level: 'basics',
  prereqs: ['sql-query-order'],
  eyebrow: 'SQL',
  durationMin: 3,
  accent: 'var(--signal)',
  Visual: tableVisual(whereHavingFrames, 'Rows filtered by WHERE, then groups filtered by HAVING'),
  metrics: [
    { id: 'rows', label: 'Rows after WHERE' },
    { id: 'groups', label: 'Groups after HAVING' },
  ],
  learn: [
    { text: 'What WHERE can test', stepId: 'where' },
    { text: 'What HAVING can test', stepId: 'having' },
    { text: 'When moving a condition changes the answer', stepId: 'contrast' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'rows',
      metrics: { rows: 7, groups: null },
      title: 'Before we start',
      body: 'This lesson builds on How a query runs. Answer from memory.',
      quiz: [
        {
          prompt: 'Put these in the order they run: HAVING, WHERE, GROUP BY.',
          choices: ['WHERE, GROUP BY, HAVING', 'GROUP BY, WHERE, HAVING', 'HAVING, WHERE, GROUP BY'],
          answer: 0,
          explain: 'WHERE filters rows, GROUP BY builds groups, HAVING filters the groups.',
        },
      ],
      progress: 0.1,
    },
    {
      id: 'where',
      short: 'WHERE',
      kind: 'concept',
      metrics: { rows: 5, groups: null },
      metricFocus: ['rows'],
      callout: { kind: 'key', text: 'WHERE tests one row at a time. It cannot use SUM, COUNT or any aggregate.' },
      title: 'WHERE tests each row',
      body: 'amount > 20 is checked against every order. Orders 4 and 7 fail and never reach a group.',
      progress: 0.3,
      code: { language: 'sql', title: 'A row filter', source: `SELECT region, SUM(amount)
FROM orders
WHERE amount > 20
GROUP BY region;`, highlight: [3] },
    },
    {
      id: 'having',
      short: 'HAVING',
      kind: 'concept',
      metrics: { rows: 5, groups: 2 },
      metricFocus: ['groups'],
      callout: { kind: 'key', text: 'HAVING tests each group. It can use aggregates and the GROUP BY columns.' },
      title: 'HAVING tests each group',
      body: 'After grouping, SUM(amount) exists. West totals 65 and fails > 70. East (100) and North (120) stay.',
      progress: 0.5,
      code: { language: 'sql', title: 'A group filter', source: `SELECT region, SUM(amount)
FROM orders
WHERE amount > 20
GROUP BY region
HAVING SUM(amount) > 70;`, highlight: [5] },
    },
    {
      id: 'contrast',
      short: 'Same number',
      kind: 'pitfall',
      metrics: { rows: null, groups: 3 },
      callout: { kind: 'pitfall', text: '"> 20" means "each order over 20" in WHERE and "region total over 20" in HAVING. Say which one the question asks.' },
      title: 'Move the condition and the answer changes',
      body: 'With WHERE, orders 4 and 7 are removed: West totals 65 and North 120. With HAVING SUM(amount) > 20, they are still counted: West totals 75 and North 135. Both queries run. Only one is what was asked.',
      progress: 0.7,
    },
    {
      id: 'deeper',
      short: 'Filter early',
      kind: 'technique',
      scene: 'early',
      metrics: { rows: 5, groups: null },
      callout: {
        kind: 'notice',
        text: 'Most optimizers move a HAVING condition on a GROUP BY column into WHERE for you, but writing it in WHERE says what you mean.',
      },
      title: 'Put row conditions in WHERE',
      body: 'A condition on a plain column, like region = \'West\', belongs in WHERE. Fewer rows reach the GROUP BY, so on a distributed engine fewer rows are shuffled.',
      progress: 0.85,
      code: { language: 'sql', title: 'Row condition in WHERE, group condition in HAVING', source: `SELECT customer_id, COUNT(*) AS orders
FROM orders
WHERE order_date >= DATE '2026-01-01'
GROUP BY customer_id
HAVING COUNT(*) >= 3;`, highlight: [3, 5] },
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'contrast',
      metrics: { rows: null, groups: 3 },
      callout: { kind: 'interview', text: '"WHERE filters rows before aggregation; HAVING filters groups after it, so it can use aggregates."' },
      title: 'Check yourself',
      body: 'Two questions. Pick before you look.',
      quiz: [
        {
          prompt: '"Customers with more than 5 orders in 2026." Where does the 2026 condition go?',
          choices: ['WHERE', 'HAVING'],
          answer: 0,
          explain: 'The year is a property of each order row. Filter rows in WHERE, then count, then HAVING COUNT(*) > 5.',
        },
        {
          prompt: 'WHERE COUNT(*) > 5 gives…',
          choices: ['The same as HAVING', 'An error: aggregates are not allowed in WHERE'],
          answer: 1,
          explain: 'COUNT does not exist yet when WHERE runs.',
        },
      ],
      progress: 1,
    },
  ],
}

/* ------------------------------------------------------------------ */
/* NULL logic                                                           */
/* ------------------------------------------------------------------ */

const coupons = (opts: { focus?: number[]; state?: Record<string, 'hl' | 'drop' | 'danger'>; tags?: Record<string, string> } = {}): SceneTable => ({
  id: 'orders',
  title: 'orders',
  columns: ['id', 'coupon'],
  rows: [
    row('1', [1, 'A'], { state: opts.state?.['1'], tag: opts.tags?.['1'] }),
    row('2', [2, null], { state: opts.state?.['2'], tag: opts.tags?.['2'] }),
    row('3', [3, 'B'], { state: opts.state?.['3'], tag: opts.tags?.['3'] }),
    row('4', [4, null], { state: opts.state?.['4'], tag: opts.tags?.['4'] }),
  ],
  focusCols: opts.focus,
})

const promos = (state?: 'drop' | 'hl'): SceneTable => ({
  id: 'promos',
  title: 'promos',
  columns: ['code'],
  rows: [
    row('A', ['A'], { state: 'dim' }),
    row('B', ['B'], { state: 'dim' }),
    row('C', ['C'], state ? { state, tag: state === 'drop' ? 'unknown' : 'unused' } : {}),
  ],
})

const nullFrames: Record<string, TableFrame> = {
  rows: { tables: [coupons()] },
  count: {
    tables: [
      coupons({ focus: [1], state: { '2': 'danger', '4': 'danger' } }),
      {
        id: 'counts',
        title: 'result',
        columns: ['COUNT(*)', 'COUNT(coupon)'],
        rows: [row('c', [4, 2], { state: 'new', mark: { 1: 'hl' } })],
      },
    ],
    arrows: ['count'],
    note: { text: 'COUNT(col) skips NULLs', tone: 'accent' },
  },
  equals: {
    tables: [coupons({ focus: [1], state: { '1': 'drop', '2': 'drop', '3': 'drop', '4': 'drop' } })],
    note: { text: 'coupon = NULL is UNKNOWN for every row: 0 rows back', tone: 'danger' },
  },
  isnull: {
    tables: [coupons({ focus: [1], state: { '1': 'drop', '2': 'hl', '3': 'drop', '4': 'hl' }, tags: { '2': 'is null', '4': 'is null' } })],
    note: { text: 'IS NULL is TRUE or FALSE, never UNKNOWN', tone: 'accent' },
  },
  notin: {
    tables: [coupons({ focus: [1] }), promos('drop')],
    arrows: ['NOT IN'],
    note: { text: "C <> NULL is UNKNOWN, so NOT IN returns nothing", tone: 'danger' },
  },
  notexists: {
    tables: [coupons({ focus: [1] }), promos('hl')],
    arrows: ['NOT EXISTS'],
    note: { text: 'NOT EXISTS ignores the NULLs and finds C', tone: 'accent' },
  },
}

const nullLogic: LessonModule = {
  id: 'sql-null-logic',
  title: 'NULL logic',
  summary: 'NULL means unknown, so comparisons with it are unknown too. See where that silently drops rows.',
  topicGroupId: 'sql',
  level: 'basics',
  prereqs: ['sql-where-having'],
  eyebrow: 'SQL',
  durationMin: 4,
  accent: 'var(--signal)',
  Visual: tableVisual(nullFrames, 'Order rows with NULL coupons under different filters'),
  metrics: [
    { id: 'rows', label: 'Rows returned' },
    { id: 'nulls', label: 'NULL coupons' },
  ],
  learn: [
    { text: 'TRUE, FALSE and UNKNOWN', stepId: 'refresh' },
    { text: 'COUNT(*) versus COUNT(column)', stepId: 'count' },
    { text: 'Why = NULL never matches', stepId: 'equals' },
    { text: 'The NOT IN trap and the fix', stepId: 'notin' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'rows',
      metrics: { rows: 4, nulls: 2 },
      title: 'Before we start',
      body: 'This lesson builds on WHERE versus HAVING. Answer from memory.',
      quiz: [
        {
          prompt: 'WHERE keeps a row when its condition is…',
          choices: ['TRUE', 'TRUE or NULL', 'Anything but FALSE'],
          answer: 0,
          explain: 'WHERE (and HAVING, and a JOIN ON) keep a row only when the condition is TRUE. That detail is the whole lesson.',
        },
      ],
      progress: 0.08,
    },
    {
      id: 'refresh',
      short: 'Unknown',
      kind: 'concept',
      scene: 'rows',
      metrics: { rows: 4, nulls: 2 },
      callout: { kind: 'key', text: 'Any comparison with NULL is UNKNOWN, not FALSE. WHERE drops UNKNOWN just like FALSE.' },
      title: 'NULL means "unknown"',
      body: 'Orders 2 and 4 have no coupon. Is NULL equal to A? Unknown. Is NULL equal to NULL? Also unknown. SQL has three truth values: TRUE, FALSE and UNKNOWN.',
      progress: 0.2,
    },
    {
      id: 'count',
      short: 'COUNT',
      kind: 'concept',
      metrics: { rows: 1, nulls: 2 },
      metricFocus: ['rows'],
      callout: { kind: 'notice', text: 'SUM, AVG, MIN and MAX skip NULLs too. AVG(coupon_value) averages only the rows that have a value.' },
      title: 'COUNT(*) counts rows, COUNT(col) counts values',
      body: 'COUNT(*) is 4. COUNT(coupon) is 2, because aggregates skip NULLs. "Share of orders with a coupon" is COUNT(coupon) / COUNT(*).',
      progress: 0.34,
      code: { language: 'sql', title: 'Two different counts', source: `SELECT COUNT(*)      AS orders,
       COUNT(coupon) AS with_coupon
FROM orders;` },
    },
    {
      id: 'equals',
      short: '= NULL',
      kind: 'pitfall',
      metrics: { rows: 0, nulls: 2 },
      metricFocus: ['rows'],
      title: '= NULL matches nothing',
      body: 'WHERE coupon = NULL is UNKNOWN for every row, even the NULL ones. No error, zero rows. The same goes for coupon <> \'A\': the NULL rows are not returned.',
      progress: 0.48,
      code: { language: 'sql', title: 'Returns no rows', source: `SELECT * FROM orders
WHERE coupon = NULL;`, highlight: [2] },
    },
    {
      id: 'isnull',
      short: 'IS NULL',
      kind: 'technique',
      metrics: { rows: 2, nulls: 2 },
      metricFocus: ['rows'],
      title: 'Test for missing with IS NULL',
      body: 'IS NULL and IS NOT NULL always answer TRUE or FALSE. To compare two columns that may both be NULL, use IS NOT DISTINCT FROM.',
      progress: 0.6,
      code: { language: 'sql', title: 'The two NULL-safe tests', source: `SELECT * FROM orders
WHERE coupon IS NULL;

-- equal, treating NULL = NULL as true
a.coupon IS NOT DISTINCT FROM b.coupon` },
    },
    {
      id: 'notin',
      short: 'NOT IN',
      kind: 'pitfall',
      metrics: { rows: 0, nulls: 2 },
      metricFocus: ['rows'],
      callout: { kind: 'pitfall', text: 'One NULL in a NOT IN subquery makes the whole result empty. This is a favourite interview trap.' },
      title: 'One NULL empties a NOT IN',
      body: 'Which promo codes were never used? C looks like the answer. But C NOT IN (A, NULL, B) means C <> A AND C <> NULL AND C <> B, and the middle test is UNKNOWN. So no rows come back.',
      progress: 0.74,
      code: { language: 'sql', title: 'Returns nothing', source: `SELECT code FROM promos
WHERE code NOT IN (SELECT coupon FROM orders);`, highlight: [2] },
    },
    {
      id: 'notexists',
      short: 'NOT EXISTS',
      kind: 'technique',
      metrics: { rows: 1, nulls: 2 },
      metricFocus: ['rows'],
      title: 'NOT EXISTS gives the right answer',
      body: 'NOT EXISTS asks "is there a matching row?", which is TRUE or FALSE. C has no match, so it comes back. A LEFT JOIN with IS NULL on the right side works too.',
      progress: 0.88,
      code: { language: 'sql', title: 'Safe anti-join', source: `SELECT p.code
FROM promos p
WHERE NOT EXISTS (
  SELECT 1 FROM orders o
  WHERE o.coupon = p.code
);` },
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'notexists',
      metrics: { rows: 1, nulls: 2 },
      callout: { kind: 'interview', text: '"Comparisons with NULL are unknown and WHERE drops unknown. I use IS NULL, COALESCE, and NOT EXISTS instead of NOT IN."' },
      title: 'Check yourself',
      body: 'Two questions. Pick before you look.',
      quiz: [
        {
          prompt: 'AVG(rating) over ratings 4, NULL, 2 is…',
          choices: ['2', '3', 'NULL'],
          answer: 1,
          explain: 'AVG skips NULLs: (4 + 2) / 2 = 3. If NULL should count as 0, use AVG(COALESCE(rating, 0)).',
        },
        {
          prompt: 'WHERE status <> \'cancelled\' on rows where status is NULL…',
          choices: ['Keeps them', 'Drops them'],
          answer: 1,
          explain: 'NULL <> \'cancelled\' is UNKNOWN, so those rows are dropped. Add OR status IS NULL if you want them.',
        },
      ],
      progress: 1,
    },
  ],
}

/* ------------------------------------------------------------------ */
/* Join types                                                           */
/* ------------------------------------------------------------------ */

type JoinRow = [string, string | null, number | null]

const customersT = (states: Record<string, 'hl' | 'dim' | 'drop'> = {}): SceneTable => ({
  id: 'customers',
  title: 'customers',
  columns: ['name'],
  rows: ['ana', 'ben', 'dee'].map((n) => row(n, [n], states[n] ? { state: states[n] } : {})),
})

const ordersT = (states: Record<string, 'hl' | 'dim' | 'drop'> = {}): SceneTable => ({
  id: 'orders',
  title: 'orders',
  columns: ['id', 'name'],
  rows: [
    row('1', [1, 'ana'], states['1'] ? { state: states['1'] } : {}),
    row('3', [3, 'ben'], states['3'] ? { state: states['3'] } : {}),
    row('6', [6, 'zed'], states['6'] ? { state: states['6'] } : {}),
  ],
})

const joinResult = (title: string, rows: JoinRow[], extra: Record<string, string> = {}): SceneTable => ({
  id: 'result',
  title,
  columns: ['c.name', 'o.name', 'o.id'],
  rows: rows.map(([k, n, id]) =>
    row(k, [k === 'zed' ? null : k, n, id], { state: 'new', tag: extra[k], mark: n === null ? { 1: 'hl', 2: 'hl' } : k === 'zed' ? { 0: 'hl' } : undefined }),
  ),
})

const joinFrames: Record<string, TableFrame> = {
  inputs: { tables: [customersT(), ordersT()], arrows: ['ON c.name = o.name'] },
  inner: {
    tables: [customersT({ dee: 'dim' }), ordersT({ '6': 'dim' }), joinResult('INNER JOIN', [['ana', 'ana', 1], ['ben', 'ben', 3]])],
    arrows: ['', 'matches only'],
  },
  left: {
    tables: [customersT(), ordersT({ '6': 'dim' }), joinResult('LEFT JOIN', [['ana', 'ana', 1], ['ben', 'ben', 3], ['dee', null, null]], { dee: 'no match' })],
    arrows: ['', 'all customers'],
  },
  full: {
    tables: [
      customersT(),
      ordersT(),
      joinResult('FULL JOIN', [['ana', 'ana', 1], ['ben', 'ben', 3], ['dee', null, null], ['zed', 'zed', 6]], { dee: 'no order', zed: 'no customer' }),
    ],
    arrows: ['', 'both sides'],
  },
  semi: {
    tables: [
      customersT({ dee: 'dim' }),
      ordersT(),
      { id: 'result', title: 'semi join (EXISTS)', columns: ['name'], rows: [row('ana', ['ana'], { state: 'new' }), row('ben', ['ben'], { state: 'new' })] },
    ],
    arrows: ['', 'has an order'],
    note: { text: 'customer columns only, never duplicated', tone: 'accent' },
  },
  anti: {
    tables: [
      customersT({ ana: 'dim', ben: 'dim' }),
      ordersT(),
      { id: 'result', title: 'anti join (NOT EXISTS)', columns: ['name'], rows: [row('dee', ['dee'], { state: 'new' })] },
    ],
    arrows: ['', 'no order'],
  },
  'left-where': {
    tables: [
      customersT(),
      ordersT({ '6': 'dim' }),
      {
        id: 'result',
        title: 'LEFT JOIN … WHERE o.id > 0',
        columns: ['c.name', 'o.name', 'o.id'],
        rows: [
          row('ana', ['ana', 'ana', 1]),
          row('ben', ['ben', 'ben', 3]),
          row('dee', ['dee', null, null], { state: 'drop', tag: 'NULL > 0 is unknown' }),
        ],
      },
    ],
    arrows: ['', 'then WHERE'],
    note: { text: 'the WHERE on the right table turned it into an inner join', tone: 'danger' },
  },
}

const joinTypes: LessonModule = {
  id: 'sql-join-types',
  title: 'Join types: inner, left, full, semi, anti',
  summary: 'Same two tables, five joins. Watch which rows survive and where NULLs appear.',
  topicGroupId: 'sql',
  level: 'basics',
  prereqs: ['sql-null-logic'],
  eyebrow: 'SQL',
  durationMin: 5,
  accent: 'var(--signal)',
  Visual: tableVisual(joinFrames, 'Customers and orders combined by different join types'),
  metrics: [
    { id: 'out', label: 'Rows out' },
    { id: 'nulls', label: 'NULL-filled rows' },
  ],
  learn: [
    { text: 'Inner, left and full joins', stepId: 'full' },
    { text: 'Semi and anti joins: filter by a match', stepId: 'anti' },
    { text: 'How a WHERE turns a left join into an inner join', stepId: 'left-where' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'inputs',
      metrics: { out: null, nulls: null },
      title: 'Before we start',
      body: 'This lesson builds on NULL logic. Answer from memory.',
      quiz: [
        {
          prompt: 'A join keeps a pair of rows when the ON condition is…',
          choices: ['TRUE', 'Not FALSE', 'TRUE or NULL'],
          answer: 0,
          explain: 'Like WHERE, ON keeps only TRUE. So a NULL join key never matches anything, not even another NULL.',
        },
      ],
      progress: 0.08,
    },
    {
      id: 'refresh',
      short: 'Two tables',
      kind: 'concept',
      scene: 'inputs',
      metrics: { out: null, nulls: null },
      callout: { kind: 'key', text: 'Every join starts from the pairs where ON is TRUE. Outer joins then add back rows that found no partner.' },
      title: 'Three customers, three orders, two matches',
      body: 'ana and ben each have an order. dee has none. Order 6 belongs to zed, who is not in customers. Those two unmatched rows are where the join types differ.',
      progress: 0.16,
    },
    {
      id: 'inner',
      short: 'INNER',
      kind: 'concept',
      metrics: { out: 2, nulls: 0 },
      metricFocus: ['out'],
      title: 'INNER JOIN keeps matches only',
      body: 'ana with order 1, ben with order 3. dee and zed disappear because neither found a partner.',
      progress: 0.28,
      code: { language: 'sql', title: 'Inner join', source: `SELECT c.name, o.name, o.id
FROM customers c
JOIN orders o ON c.name = o.name;` },
    },
    {
      id: 'left',
      short: 'LEFT',
      kind: 'concept',
      metrics: { out: 3, nulls: 1 },
      metricFocus: ['out', 'nulls'],
      title: 'LEFT JOIN keeps every left row',
      body: 'All three customers come back. dee has no order, so the order columns are filled with NULL. zed is still gone, because orders is the right side.',
      progress: 0.4,
      code: { language: 'sql', title: 'Left join', source: `SELECT c.name, o.name, o.id
FROM customers c
LEFT JOIN orders o ON c.name = o.name;`, highlight: [3] },
    },
    {
      id: 'full',
      short: 'FULL',
      kind: 'concept',
      metrics: { out: 4, nulls: 2 },
      metricFocus: ['out'],
      callout: { kind: 'notice', text: 'FULL JOIN is how you reconcile two sources: rows only on the left, only on the right, and in both.' },
      title: 'FULL JOIN keeps both sides',
      body: 'Matches, plus dee with NULL order columns, plus zed\'s order with a NULL customer.',
      progress: 0.52,
    },
    {
      id: 'semi',
      short: 'SEMI',
      kind: 'technique',
      metrics: { out: 2, nulls: 0 },
      title: 'A semi join filters by "has a match"',
      body: 'Customers who placed an order. The result has only customer columns, and a customer with ten orders still appears once. Write it with EXISTS or IN.',
      progress: 0.64,
      code: { language: 'sql', title: 'Semi join', source: `SELECT c.name
FROM customers c
WHERE EXISTS (
  SELECT 1 FROM orders o WHERE o.name = c.name
);` },
    },
    {
      id: 'anti',
      short: 'ANTI',
      kind: 'technique',
      metrics: { out: 1, nulls: 0 },
      title: 'An anti join filters by "has no match"',
      body: 'Customers who never ordered: dee. Use NOT EXISTS, or a LEFT JOIN and keep rows where the right key IS NULL.',
      progress: 0.74,
      code: { language: 'sql', title: 'Anti join, two ways', source: `SELECT c.name FROM customers c
WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.name = c.name);

SELECT c.name FROM customers c
LEFT JOIN orders o ON o.name = c.name
WHERE o.name IS NULL;` },
    },
    {
      id: 'left-where',
      short: 'The trap',
      kind: 'pitfall',
      metrics: { out: 2, nulls: 0 },
      metricFocus: ['out'],
      callout: { kind: 'pitfall', text: 'Filters on the right table of a LEFT JOIN belong in ON, not WHERE, unless you mean to drop the unmatched rows.' },
      title: 'A WHERE on the right side undoes the LEFT',
      body: 'dee\'s o.id is NULL, so o.id > 0 is unknown and WHERE drops her. The left join quietly became an inner join. Move the condition into ON to keep dee.',
      progress: 0.88,
      code: { language: 'sql', title: 'Keep the filter in ON', source: `SELECT c.name, o.id
FROM customers c
LEFT JOIN orders o
  ON o.name = c.name
 AND o.id > 0;`, highlight: [5] },
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'full',
      metrics: { out: 4, nulls: 2 },
      callout: { kind: 'interview', text: '"Inner keeps matches, left keeps the left side, full keeps both, semi and anti filter by whether a match exists."' },
      title: 'Check yourself',
      body: 'Two questions. Pick before you look.',
      quiz: [
        {
          prompt: '"Products that have never been sold." Which join?',
          choices: ['Inner', 'Semi', 'Anti'],
          answer: 2,
          explain: 'Keep products with no matching sale: NOT EXISTS, or LEFT JOIN where the sale key IS NULL.',
        },
        {
          prompt: 'customers (3 rows) LEFT JOIN orders. The result can have…',
          choices: ['At most 3 rows', 'At least 3 rows', 'Exactly 3 rows'],
          answer: 1,
          explain: 'Every customer appears at least once. A customer with several orders appears several times. That is the next lesson.',
        },
      ],
      progress: 1,
    },
  ],
}

/* ------------------------------------------------------------------ */
/* Fan-out                                                              */
/* ------------------------------------------------------------------ */

const fanOrders: SceneTable = {
  id: 'orders',
  title: 'orders',
  sub: 'one row per order',
  columns: ['order_id', 'total'],
  rows: [row('1', [1, 40]), row('2', [2, 70])],
}

const fanItems: SceneTable = {
  id: 'items',
  title: 'order_items',
  sub: 'one row per item',
  columns: ['order_id', 'sku'],
  rows: [row('a', [1, 'pen']), row('b', [1, 'ink']), row('c', [2, 'cap']), row('d', [2, 'mug']), row('e', [2, 'tea'])],
}

const fanJoined = (danger: boolean): SceneTable => ({
  id: 'joined',
  title: 'orders JOIN order_items',
  columns: ['order_id', 'sku', 'total'],
  rows: [
    row('a', [1, 'pen', 40], { state: 'new', group: '1' }),
    row('b', [1, 'ink', 40], { state: danger ? 'danger' : 'new', group: '1', tag: danger ? 'copy' : undefined }),
    row('c', [2, 'cap', 70], { state: 'new', group: '2' }),
    row('d', [2, 'mug', 70], { state: danger ? 'danger' : 'new', group: '2', tag: danger ? 'copy' : undefined }),
    row('e', [2, 'tea', 70], { state: danger ? 'danger' : 'new', group: '2', tag: danger ? 'copy' : undefined }),
  ],
  focusCols: [2],
  groups: { '1': 'order 1', '2': 'order 2' },
})

const fanFrames: Record<string, TableFrame> = {
  inputs: { tables: [fanOrders, fanItems], arrows: ['1 → many'] },
  joined: { tables: [fanOrders, fanJoined(false)], arrows: ['JOIN'], note: { text: '2 orders in, 5 rows out' } },
  wrong: {
    tables: [
      fanJoined(true),
      { id: 'sum', title: 'SUM(total)', columns: ['revenue'], rows: [row('s', [290], { state: 'danger', mark: { 0: 'danger' } })] },
    ],
    arrows: ['SUM'],
    note: { text: 'real revenue is 110', tone: 'danger' },
  },
  fix: {
    tables: [
      fanItems,
      {
        id: 'per-order',
        title: 'items per order',
        columns: ['order_id', 'items'],
        rows: [row('1', [1, 2], { state: 'new' }), row('2', [2, 3], { state: 'new' })],
      },
      {
        id: 'fixed',
        title: 'orders JOIN per-order',
        columns: ['order_id', 'total', 'items'],
        rows: [row('1', [1, 40, 2], { state: 'new' }), row('2', [2, 70, 3], { state: 'new' })],
      },
    ],
    arrows: ['GROUP BY first', 'then JOIN'],
    note: { text: 'one row per order again: revenue 110', tone: 'accent' },
  },
}

const fanOut: LessonModule = {
  id: 'sql-join-fanout',
  title: 'Joins and row counts: fan-out',
  summary: 'Joining one order to its many items copies the order total onto every item. Sum it and you overcount.',
  topicGroupId: 'sql',
  level: 'basics',
  prereqs: ['sql-join-types'],
  eyebrow: 'SQL',
  durationMin: 4,
  accent: 'var(--signal)',
  Visual: tableVisual(fanFrames, 'Orders joined to order items, multiplying the order total'),
  metrics: [
    { id: 'rows', label: 'Rows' },
    { id: 'rev', label: 'Reported revenue' },
  ],
  learn: [
    { text: 'Why a one-to-many join multiplies rows', stepId: 'joined' },
    { text: 'How that inflates a SUM', stepId: 'wrong' },
    { text: 'Aggregate before you join', stepId: 'fix' },
    { text: 'How to test a key before you trust a join', stepId: 'deeper' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'inputs',
      metrics: { rows: 2, rev: null },
      title: 'Before we start',
      body: 'This lesson builds on Join types. Answer from memory.',
      quiz: [
        {
          prompt: 'customers (3 rows) LEFT JOIN orders. How many rows can come back?',
          choices: ['Exactly 3', 'At least 3, more if a customer has several orders', 'At most 3'],
          answer: 1,
          explain: 'Each match becomes a row. A customer with two orders appears twice.',
        },
      ],
      progress: 0.1,
    },
    {
      id: 'refresh',
      short: 'One to many',
      kind: 'concept',
      scene: 'inputs',
      metrics: { rows: 2, rev: 110 },
      callout: { kind: 'key', text: 'Rows out = matching pairs. One order with three items is three pairs.' },
      title: 'One order, many items',
      body: 'orders has one row per order, with its total. order_items has one row per item. Order 1 has 2 items and order 2 has 3. True revenue is 40 + 70 = 110.',
      progress: 0.24,
    },
    {
      id: 'joined',
      short: 'The join',
      kind: 'concept',
      metrics: { rows: 5, rev: null },
      metricFocus: ['rows'],
      title: 'The join copies the order onto each item',
      body: 'Each item finds its order, so order 1 appears twice and order 2 three times. The grain is now one row per item, and total is repeated on every item row.',
      progress: 0.42,
      code: { language: 'sql', title: 'A one-to-many join', source: `SELECT o.order_id, i.sku, o.total
FROM orders o
JOIN order_items i USING (order_id);` },
    },
    {
      id: 'wrong',
      short: 'Inflated sum',
      kind: 'pitfall',
      metrics: { rows: 5, rev: 290 },
      metricFocus: ['rev'],
      callout: { kind: 'pitfall', text: 'Nothing errors. The query runs, the number is plausible, and it is 2.6× too high.' },
      title: 'SUM counts each copy',
      body: '40 × 2 + 70 × 3 = 290. Any order-level number summed after a join to a many-side is multiplied by its item count.',
      progress: 0.58,
      code: { language: 'sql', title: 'Revenue, wrong', source: `SELECT SUM(o.total) AS revenue
FROM orders o
JOIN order_items i USING (order_id);` },
    },
    {
      id: 'fix',
      short: 'Fix',
      kind: 'technique',
      metrics: { rows: 2, rev: 110 },
      metricFocus: ['rows', 'rev'],
      title: 'Aggregate the many side first',
      body: 'Count items per order in a CTE, so it has one row per order. Then join. The result is back at order grain and SUM(total) is 110.',
      progress: 0.74,
      code: { language: 'sql', title: 'Bring both sides to the same grain', source: `WITH per_order AS (
  SELECT order_id, COUNT(*) AS items
  FROM order_items
  GROUP BY order_id
)
SELECT SUM(o.total) AS revenue, SUM(p.items) AS items
FROM orders o
JOIN per_order p USING (order_id);`, highlight: [1, 2, 3, 4, 5] },
    },
    {
      id: 'deeper',
      short: 'Test the key',
      kind: 'technique',
      scene: 'joined',
      metrics: { rows: 5, rev: null },
      callout: {
        kind: 'notice',
        text: 'COUNT(DISTINCT order_id) hides fan-out for counts, but there is no SUM(DISTINCT) that is safe for money. Fix the grain instead.',
      },
      title: 'Check uniqueness before you join',
      body: 'Before joining to a table you think has one row per key, prove it. Then compare row counts before and after the join. In dbt, a unique test on the key does this on every run.',
      progress: 0.88,
      code: { language: 'sql', title: 'Is the key really unique?', source: `SELECT order_id, COUNT(*)
FROM orders
GROUP BY order_id
HAVING COUNT(*) > 1;   -- expect zero rows` },
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'fix',
      metrics: { rows: 2, rev: 110 },
      callout: { kind: 'interview', text: '"Before I join, I say the grain of each side. If one side is many, I aggregate it to the other side\'s grain first."' },
      title: 'Check yourself',
      body: 'Two questions. Pick before you look.',
      quiz: [
        {
          prompt: 'You join users to two tables, orders and page_views, then COUNT orders per user. The count is too high. Why?',
          choices: [
            'COUNT skips NULLs',
            'Each order is repeated once per page view: two one-to-many joins multiply',
            'The join is a LEFT JOIN',
          ],
          answer: 1,
          explain: 'Joining two independent many-sides gives orders × views rows per user. Aggregate each side first, then join.',
        },
        {
          prompt: 'A dimension join should never change the fact\'s row count. After the join the count grew. Most likely?',
          choices: ['A duplicate key in the dimension', 'A NULL in the fact', 'An index is missing'],
          answer: 0,
          explain: 'A key that appears twice in the dimension matches twice. Dedupe it or fix the source.',
        },
      ],
      progress: 1,
    },
  ],
}

export const sqlBasicLessons: LessonModule[] = [queryOrder, whereHaving, nullLogic, joinTypes, fanOut]
