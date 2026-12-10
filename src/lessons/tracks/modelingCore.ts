import { row } from '../../components/table/build'
import { tableVisual } from '../../components/table/tableVisual'
import type { SceneTable, TableFrame } from '../../components/table/types'
import type { LessonModule } from '../types'

/* ------------------------------------------------------------------ */
/* OLTP versus OLAP                                                     */
/* ------------------------------------------------------------------ */

const oltpTables = (opts: { write?: boolean; path?: boolean } = {}): SceneTable[] => [
  {
    id: 'orders',
    title: 'orders',
    columns: ['order_id', 'customer_id', 'status', 'amount'],
    rows: [
      row('o7', [7, 1, opts.write ? 'shipped' : 'paid', 40], { state: opts.write ? 'hl' : undefined, mark: opts.write ? { 2: 'new' } : undefined }),
      row('o8', [8, 2, 'paid', 25], { state: opts.write ? 'dim' : undefined }),
      row('o9', [9, 1, 'paid', 60], { state: opts.write ? 'dim' : undefined }),
    ],
    focusCols: opts.path ? [1, 3] : undefined,
  },
  {
    id: 'customers',
    title: 'customers',
    columns: ['customer_id', 'name', 'city_id'],
    rows: [row('c1', [1, 'Maya', 10], { state: opts.write ? 'dim' : undefined }), row('c2', [2, 'Leo', 20], { state: opts.write ? 'dim' : undefined })],
    focusCols: opts.path ? [0, 2] : undefined,
  },
  {
    id: 'cities',
    title: 'cities',
    columns: ['city_id', 'city', 'country'],
    rows: [row('t10', [10, 'Lyon', 'FR'], { state: opts.write ? 'dim' : undefined }), row('t20', [20, 'Austin', 'US'], { state: opts.write ? 'dim' : undefined })],
    focusCols: opts.path ? [0, 2] : undefined,
  },
]

const oltpFrames: Record<string, TableFrame> = {
  oltp: {
    tables: oltpTables(),
    arrows: ['customer_id', 'city_id'],
    note: { text: 'normalized: each fact is stored in exactly one place' },
  },
  write: {
    tables: oltpTables({ write: true }),
    arrows: ['customer_id', 'city_id'],
    note: { text: 'UPDATE orders SET status = … WHERE order_id = 7: one row, by key, in milliseconds', tone: 'accent' },
  },
  question: {
    tables: oltpTables({ path: true }),
    arrows: ['join', 'join'],
    note: { text: 'revenue by country: two joins, and a scan of every order', tone: 'danger' },
  },
  olap: {
    tables: [
      {
        id: 'fact',
        title: 'fact_orders',
        sub: 'one row per order',
        columns: ['date_key', 'customer_key', 'amount'],
        rows: [row('o7', [20250301, 1, 40], { state: 'new' }), row('o8', [20250301, 2, 25], { state: 'new' }), row('o9', [20250302, 1, 60], { state: 'new' })],
        focusCols: [2],
      },
      {
        id: 'dim',
        title: 'dim_customer',
        sub: 'city folded in',
        columns: ['customer_key', 'name', 'city', 'country'],
        rows: [row('c1', [1, 'Maya', 'Lyon', 'FR'], { state: 'new' }), row('c2', [2, 'Leo', 'Austin', 'US'], { state: 'new' })],
        focusCols: [3],
      },
      {
        id: 'out',
        title: 'revenue by country',
        columns: ['country', 'revenue'],
        rows: [row('fr', ['FR', 100], { state: 'hl' }), row('us', ['US', 25], { state: 'hl' })],
      },
    ],
    arrows: ['customer_key', 'one join'],
    note: { text: 'dimensional: numbers on the fact, descriptions one join away', tone: 'accent' },
  },
  compare: {
    tables: [
      {
        id: 'cmp',
        title: 'two workloads',
        columns: ['', 'OLTP', 'OLAP'],
        rows: [
          row('q', ['typical query', 'one order by id', 'all orders, grouped']),
          row('rows', ['rows touched', 'a few', 'millions'], { mark: { 2: 'hl' } }),
          row('w', ['writes', 'many small, concurrent', 'bulk loads']),
          row('m', ['model', '3NF, normalized', 'star, denormalized']),
          row('s', ['storage', 'row store + indexes', 'columnar + pruning'], { mark: { 2: 'hl' } }),
          row('e', ['examples', 'Postgres, MySQL', 'Snowflake, BigQuery, Databricks']),
        ],
      },
    ],
    note: { text: 'the model follows the workload' },
  },
}

const oltpOlap: LessonModule = {
  id: 'model-oltp-olap',
  title: 'OLTP versus OLAP: normalized versus dimensional',
  summary: 'An app database is split up so each write touches one row. An analytics model is flattened so each question needs few joins.',
  topicGroupId: 'modeling',
  level: 'basics',
  eyebrow: 'Modeling',
  durationMin: 4,
  accent: 'var(--teal-mid)',
  Visual: tableVisual(oltpFrames, 'The same orders stored normalized for an app, then dimensional for analytics'),
  metrics: [
    { id: 'tables', label: 'Tables to answer it' },
    { id: 'joins', label: 'Joins' },
  ],
  learn: [
    { text: 'Why app databases are normalized', stepId: 'oltp' },
    { text: 'Why analytics questions hurt on that model', stepId: 'question' },
    { text: 'What a dimensional model changes', stepId: 'olap' },
    { text: 'How to compare the two in one table', stepId: 'compare' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'oltp',
      title: 'Before we start',
      body: 'Three tables from a shop app. Answer from what you already know.',
      quiz: [
        {
          prompt: 'Maya moves from Lyon to Paris. How many rows must the app change here?',
          choices: ['One row in customers', 'Every order Maya placed', 'Every customer in Lyon'],
          answer: 0,
          explain: 'Her city is stored once, on her customer row. Change city_id there and every order sees it.',
        },
      ],
      progress: 0.08,
    },
    {
      id: 'oltp',
      short: 'Normalized',
      kind: 'concept',
      metrics: { tables: 3, joins: 2 },
      callout: { kind: 'key', text: 'Normalized (3NF): every fact lives in one place, so an update cannot leave two copies that disagree.' },
      title: 'App databases are normalized',
      body: 'Orders point at customers, customers point at cities. Nothing is copied. This is what OLTP, online transaction processing, wants: correct, fast writes.',
      progress: 0.22,
    },
    {
      id: 'write',
      short: 'Small writes',
      kind: 'concept',
      metrics: { tables: 1, joins: 0 },
      metricFocus: ['tables'],
      callout: { kind: 'notice', text: 'OLTP traffic is many tiny reads and writes by key, thousands per second, each touching a handful of rows.' },
      title: 'Each transaction touches a few rows',
      body: 'Order 7 ships. The app updates one row, found by its primary key through an index. A row store keeps that whole row together on disk, so this is cheap.',
      progress: 0.36,
      code: { language: 'sql', title: 'A typical OLTP write', source: `UPDATE orders
SET status = 'shipped'
WHERE order_id = 7;` },
    },
    {
      id: 'question',
      short: 'An analytic question',
      kind: 'problem',
      metrics: { tables: 3, joins: 2 },
      metricFocus: ['joins'],
      callout: { kind: 'interview', text: '"Revenue by country last month" reads every order and walks two joins to find the country.' },
      title: 'An analytic question touches every row',
      body: 'Analysts ask about all orders at once, grouped by something descriptive. On a real app schema the country might be five joins away, and the scan competes with live traffic.',
      progress: 0.5,
      code: { language: 'sql', title: 'On the app schema', source: `SELECT ci.country, SUM(o.amount) AS revenue
FROM orders o
JOIN customers c ON c.customer_id = o.customer_id
JOIN cities ci   ON ci.city_id    = c.city_id
GROUP BY ci.country;`, highlight: [3, 4] },
    },
    {
      id: 'olap',
      short: 'Dimensional',
      kind: 'technique',
      metrics: { tables: 2, joins: 1 },
      metricFocus: ['joins'],
      callout: { kind: 'key', text: 'OLAP models are denormalized on purpose: copy city and country onto the customer so a question needs one join.' },
      title: 'A dimensional model flattens the descriptions',
      body: 'The warehouse copies the data out of the app. Numbers go on a fact table, descriptions on wide dimensions. Repeating "FR" is fine: the warehouse is loaded in batches, not updated row by row.',
      progress: 0.68,
      code: { language: 'sql', title: 'On the dimensional model', source: `SELECT d.country, SUM(f.amount) AS revenue
FROM fact_orders f
JOIN dim_customer d ON d.customer_key = f.customer_key
GROUP BY d.country;`, highlight: [3] },
    },
    {
      id: 'compare',
      short: 'Side by side',
      kind: 'interview',
      metrics: { tables: 2, joins: 1 },
      callout: {
        kind: 'notice',
        text: 'Newer: HTAP and zero-ETL features (AlloyDB, Aurora to Redshift, Lakebase) blur the line, but the two access patterns still differ.',
      },
      title: 'The model follows the workload',
      body: 'OLTP: few rows, many writers, row storage, normalized. OLAP: many rows, few writers, columnar storage, dimensional. A column store reads only the columns a query names, which is why wide fact tables are cheap.',
      progress: 0.84,
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'compare',
      metrics: { tables: 2, joins: 1 },
      callout: { kind: 'interview', text: '"The app stays in 3NF for safe writes. I copy it into a star schema in the warehouse for reads."' },
      title: 'Check yourself',
      body: 'Two questions. Pick before you look.',
      quiz: [
        {
          prompt: 'Why is denormalizing safe in the warehouse but risky in the app?',
          choices: [
            'The warehouse is rebuilt from the source in batches, so copies cannot drift',
            'Warehouses do not support foreign keys',
            'Analysts never update data',
          ],
          answer: 0,
          explain: 'Copies drift when two writers update them separately. A batch load rewrites every copy from one source.',
        },
        {
          prompt: 'Which storage layout suits "SUM(amount) over 2 billion rows"?',
          choices: ['Row store with a B-tree index', 'Columnar store'],
          answer: 1,
          explain: 'A column store reads only the amount column, compressed, and skips the rest of each row.',
        },
      ],
      progress: 1,
    },
  ],
}

/* ------------------------------------------------------------------ */
/* Star versus snowflake                                                */
/* ------------------------------------------------------------------ */

const salesFact: SceneTable = {
  id: 'fact',
  title: 'fact_sales',
  columns: ['product_key', 'amount'],
  rows: [row('s1', [1, 30]), row('s2', [2, 20]), row('s3', [3, 50])],
}

const flatProduct = (opts: { renamed?: boolean; focus?: boolean } = {}): SceneTable => ({
  id: 'dp',
  title: 'dim_product',
  sub: 'star: one wide table',
  columns: ['product_key', 'name', 'subcategory', 'category'],
  rows: [
    row('p1', [1, 'Trail shoe', 'Shoes', opts.renamed ? 'Footwear' : 'Apparel'], { state: opts.renamed ? 'hl' : undefined, mark: opts.renamed ? { 3: 'new' } : undefined }),
    row('p2', [2, 'Rain jacket', 'Jackets', 'Apparel']),
    row('p3', [3, 'Road shoe', 'Shoes', opts.renamed ? 'Footwear' : 'Apparel'], { state: opts.renamed ? 'hl' : undefined, mark: opts.renamed ? { 3: 'new' } : undefined }),
  ],
  focusCols: opts.focus ? [3] : undefined,
})

const snowTables = (opts: { renamed?: boolean } = {}): SceneTable[] => [
  {
    id: 'dp',
    title: 'dim_product',
    columns: ['product_key', 'name', 'subcat_key'],
    rows: [row('p1', [1, 'Trail shoe', 10]), row('p2', [2, 'Rain jacket', 20]), row('p3', [3, 'Road shoe', 10])],
  },
  {
    id: 'ds',
    title: 'dim_subcategory',
    columns: ['subcat_key', 'subcategory', 'cat_key'],
    rows: [row('s10', [10, 'Shoes', 100], { state: opts.renamed ? 'hl' : undefined, mark: opts.renamed ? { 2: 'new' } : undefined }), row('s20', [20, 'Jackets', 100])],
  },
  {
    id: 'dc',
    title: 'dim_category',
    columns: ['cat_key', 'category'],
    rows: opts.renamed
      ? [row('c100', [100, 'Apparel']), row('c200', [200, 'Footwear'], { state: 'new' })]
      : [row('c100', [100, 'Apparel'])],
  },
]

const snowFrames: Record<string, TableFrame> = {
  star: {
    tables: [salesFact, flatProduct()],
    arrows: ['product_key'],
    note: { text: 'star: every dimension is one join from the fact' },
  },
  snowflake: {
    tables: snowTables(),
    arrows: ['subcat_key', 'cat_key'],
    note: { text: 'snowflake: the hierarchy is normalized into its own tables', tone: 'accent' },
  },
  query: {
    tables: [
      salesFact,
      flatProduct({ focus: true }),
      { id: 'out', title: 'revenue by category', columns: ['category', 'revenue'], rows: [row('a', ['Apparel', 100], { state: 'new' })] },
    ],
    arrows: ['1 join', 'GROUP BY'],
    note: { text: 'star: 1 join. The snowflake needs 3 joins for the same answer', tone: 'accent' },
  },
  change: {
    tables: [flatProduct({ renamed: true }), ...snowTables({ renamed: true }).slice(1)],
    arrows: ['versus', 'cat_key'],
    note: { text: 'shoes move to Footwear: 2 rows rewritten in the star, 1 key changed in the snowflake' },
  },
  storage: {
    tables: [
      { id: 'col', title: 'category column on disk', sub: 'columnar', columns: ['row', 'stored as'], rows: [row('1', [1, 0]), row('2', [2, 0]), row('3', [3, 0])], focusCols: [1] },
      { id: 'dict', title: 'dictionary', columns: ['code', 'value'], rows: [row('d0', [0, 'Apparel'], { state: 'new' })] },
    ],
    arrows: ['decodes to'],
    note: { text: 'the repeated text is stored once per file, so the star costs almost nothing extra', tone: 'accent' },
  },
}

const starSnowflake: LessonModule = {
  id: 'model-star-snowflake',
  title: 'Star versus snowflake schema',
  summary: 'A snowflake normalizes dimension hierarchies into more tables. Columnar warehouses make the star the usual answer.',
  topicGroupId: 'modeling',
  level: 'basics',
  prereqs: ['model-star'],
  eyebrow: 'Modeling',
  durationMin: 4,
  accent: 'var(--teal-mid)',
  Visual: tableVisual(snowFrames, 'A product dimension stored as one wide table, then split into a category hierarchy'),
  metrics: [
    { id: 'joins', label: 'Joins to category' },
    { id: 'writes', label: 'Rows rewritten on rename' },
  ],
  learn: [
    { text: 'What a snowflake schema normalizes', stepId: 'snowflake' },
    { text: 'Join cost for a typical query', stepId: 'query' },
    { text: 'Update cost when a hierarchy changes', stepId: 'change' },
    { text: 'Why columnar storage favors the star', stepId: 'storage' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'star',
      title: 'Before we start',
      body: 'This lesson builds on Facts and dimensions. Answer from memory.',
      quiz: [
        {
          prompt: 'Where does the product category belong?',
          choices: ['On the fact, next to amount', 'On the product dimension', 'In its own fact table'],
          answer: 1,
          explain: 'Category describes the product. Facts keep numbers and keys; descriptions live on dimensions.',
        },
      ],
      progress: 0.08,
    },
    {
      id: 'star-shape',
      short: 'Star',
      kind: 'concept',
      scene: 'star',
      metrics: { joins: 1, writes: null },
      callout: { kind: 'key', text: 'Star: one fact in the middle, each dimension one wide table around it.' },
      title: 'The star keeps the hierarchy on one row',
      body: 'Name, subcategory and category all sit on dim_product. "Shoes" and "Apparel" repeat on every product that has them. Any slice is one join from the fact.',
      progress: 0.2,
    },
    {
      id: 'snowflake',
      short: 'Snowflake',
      kind: 'concept',
      metrics: { joins: 3, writes: null },
      metricFocus: ['joins'],
      callout: { kind: 'notice', text: 'Not the Snowflake product: a snowflake schema is a shape, and it works in any warehouse.' },
      title: 'A snowflake splits each level into a table',
      body: 'Products point at subcategories, subcategories at categories. Each name is stored once. It is the dimension normalized, the way an app database would store it.',
      progress: 0.36,
    },
    {
      id: 'query',
      short: 'Joins',
      kind: 'technique',
      metrics: { joins: 1, writes: null },
      metricFocus: ['joins'],
      callout: { kind: 'key', text: 'More joins means more for the analyst to write and more for the planner to get right.' },
      title: 'Count the joins for one question',
      body: 'Revenue by category is one join on the star. On the snowflake it is fact to product to subcategory to category. BI tools and analysts both prefer the star.',
      progress: 0.52,
      code: { language: 'sql', title: 'The same question on the snowflake', source: `SELECT c.category, SUM(f.amount)
FROM fact_sales f
JOIN dim_product p     ON p.product_key = f.product_key
JOIN dim_subcategory s ON s.subcat_key  = p.subcat_key
JOIN dim_category c    ON c.cat_key     = s.cat_key
GROUP BY c.category;`, highlight: [3, 4, 5] },
    },
    {
      id: 'change',
      short: 'Updates',
      kind: 'technique',
      metrics: { joins: 1, writes: 2 },
      metricFocus: ['writes'],
      callout: { kind: 'notice', text: 'The snowflake wins on updates and on storage of huge, deep hierarchies. That is its real argument.' },
      title: 'The snowflake wins when a hierarchy changes',
      body: 'Move Shoes under a new Footwear category. The star rewrites every shoe product. The snowflake adds one category row and changes one key. With 2 products it does not matter; with 50 million it might.',
      progress: 0.68,
    },
    {
      id: 'storage',
      short: 'Columnar',
      kind: 'technique',
      metrics: { joins: 1, writes: 2 },
      callout: {
        kind: 'interview',
        text: '"Default to a star. I would snowflake only a very large dimension, or a hierarchy shared by several dimensions."',
      },
      title: 'Columnar storage removes the star\'s cost',
      body: 'Columnar files dictionary-encode repeated text, so "Apparel" on a million rows is stored once plus small codes. The star\'s extra storage is close to zero, and the warehouse rebuilds dimensions in batch anyway.',
      progress: 0.84,
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'change',
      metrics: { joins: 1, writes: 2 },
      callout: { kind: 'interview', text: '"Star for query simplicity. Snowflake trades joins for fewer rewrites."' },
      title: 'Check yourself',
      body: 'Two questions. Pick before you look.',
      quiz: [
        {
          prompt: 'What does a snowflake schema normalize?',
          choices: ['The fact table', 'Dimension hierarchies', 'Date keys'],
          answer: 1,
          explain: 'Facts look the same in both. Only the dimensions are split into levels.',
        },
        {
          prompt: 'Why is the star usually fine on a columnar warehouse?',
          choices: ['Repeated values compress to almost nothing', 'Columnar warehouses cannot join', 'Stars use less compute to load'],
          answer: 0,
          explain: 'Dictionary and run-length encoding make repeated category names nearly free.',
        },
      ],
      progress: 1,
    },
  ],
}

/* ------------------------------------------------------------------ */
/* Fact types                                                           */
/* ------------------------------------------------------------------ */

const txn: SceneTable = {
  id: 'txn',
  title: 'fact_inventory_moves',
  sub: 'one row per movement',
  columns: ['day', 'sku', 'qty_change'],
  rows: [
    row('m1', ['03-01', 'A', '+10']),
    row('m2', ['03-01', 'A', '-3']),
    row('m3', ['03-02', 'A', '-2']),
    row('m4', ['03-02', 'A', '+5']),
  ],
  focusCols: [2],
}

const snap = (opts: { sum?: boolean } = {}): SceneTable => ({
  id: 'snap',
  title: 'fact_inventory_daily',
  sub: 'one row per sku per day',
  columns: ['day', 'sku', 'on_hand'],
  rows: [
    row('d1', ['03-01', 'A', 7], { state: opts.sum ? 'danger' : 'new' }),
    row('d2', ['03-02', 'A', 10], { state: opts.sum ? 'danger' : 'new' }),
    row('d3', ['03-03', 'A', 10], { state: opts.sum ? 'danger' : 'new' }),
  ],
  focusCols: [2],
})

const accum = (stage: 0 | 1): SceneTable => ({
  id: 'acc',
  title: 'fact_order_pipeline',
  sub: 'one row per order, updated',
  columns: ['order_id', 'placed', 'paid', 'shipped', 'delivered', 'days_to_ship'],
  rows: [
    row('o7', [7, '03-01', '03-01', stage ? '03-03' : null, stage ? '03-05' : null, stage ? 2 : null], {
      state: stage ? 'hl' : undefined,
      mark: stage ? { 3: 'new', 4: 'new', 5: 'new' } : undefined,
    }),
    row('o8', [8, '03-02', stage ? '03-02' : null, null, null, null], { state: stage ? 'hl' : undefined, mark: stage ? { 2: 'new' } : undefined }),
  ],
})

const factFrames: Record<string, TableFrame> = {
  txn: { tables: [txn], note: { text: 'each event is a row; SUM(qty_change) is correct over any slice' } },
  snapshot: {
    tables: [txn, snap()],
    arrows: ['end of day'],
    note: { text: 'a snapshot records the level at a regular interval, even on days with no events', tone: 'accent' },
  },
  semiadd: {
    tables: [
      snap({ sum: true }),
      { id: 'agg', title: 'stock for March 1 to 3', columns: ['measure', 'value'], rows: [
        row('s', ['SUM(on_hand)', 27], { state: 'danger' }),
        row('l', ['last day', 10], { state: 'new' }),
        row('a', ['AVG(on_hand)', 9], { state: 'new' }),
      ] },
    ],
    arrows: ['across days'],
    note: { text: 'on_hand is semi-additive: sum it across skus, never across days', tone: 'danger' },
  },
  accum: { tables: [accum(0)], note: { text: 'one row per order with a date column per milestone' } },
  milestone: { tables: [accum(1)], note: { text: 'the same rows are updated as milestones arrive', tone: 'accent' } },
}

const factTypes: LessonModule = {
  id: 'model-fact-types',
  title: 'Fact types: transaction, periodic snapshot, accumulating snapshot',
  summary: 'Three fact tables answer three kinds of question: what happened, what was the level, and how far along is each thing.',
  topicGroupId: 'modeling',
  level: 'mechanics',
  prereqs: ['model-grain', 'model-star'],
  eyebrow: 'Modeling',
  durationMin: 5,
  accent: 'var(--teal-mid)',
  Visual: tableVisual(factFrames, 'Inventory movements, a daily balance snapshot and an order milestone table'),
  metrics: [
    { id: 'grain', label: 'Grain' },
    { id: 'add', label: 'Additive?' },
  ],
  learn: [
    { text: 'Transaction facts', stepId: 'txn' },
    { text: 'Periodic snapshots', stepId: 'snapshot' },
    { text: 'Semi-additive measures', stepId: 'semiadd' },
    { text: 'Accumulating snapshots', stepId: 'accum' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'txn',
      title: 'Before we start',
      body: 'This lesson builds on Grain in one sentence. Answer from memory.',
      quiz: [
        {
          prompt: 'What is the first thing to state when you design a fact table?',
          choices: ['Its primary key', 'Its grain: what one row means', 'Its partition column'],
          answer: 1,
          explain: 'Grain comes first. The three fact types are three different grains.',
        },
      ],
      progress: 0.08,
    },
    {
      id: 'txn',
      short: 'Transaction',
      kind: 'concept',
      metrics: { grain: 'event', add: 'yes' },
      callout: { kind: 'key', text: 'Transaction fact: one row per event. Inserted once, never updated. Fully additive.' },
      title: 'Transaction facts record each event',
      body: 'Every stock movement is a row: +10 received, -3 sold. Sum qty_change over any set of days or skus and the answer is right. Most fact tables are this kind.',
      progress: 0.22,
    },
    {
      id: 'snapshot',
      short: 'Periodic snapshot',
      kind: 'concept',
      metrics: { grain: 'sku per day', add: 'partly' },
      metricFocus: ['grain'],
      callout: { kind: 'key', text: 'Periodic snapshot: one row per thing per period, a row even when nothing happened.' },
      title: 'Periodic snapshots record a level',
      body: '"How much stock did we hold on March 3?" means replaying every movement since the start. A daily snapshot stores the answer: 7, then 10, then 10 on a day with no moves. Account balances and daily active subscribers work the same way.',
      progress: 0.38,
    },
    {
      id: 'semiadd',
      short: 'Semi-additive',
      kind: 'pitfall',
      metrics: { grain: 'sku per day', add: 'not over time' },
      metricFocus: ['add'],
      callout: { kind: 'pitfall', text: 'SUM of a balance over days is meaningless. Use the last value in the period, or the average.' },
      title: 'Never sum a level over time',
      body: 'Summing on_hand over three days gives 27 units, but the warehouse never held more than 10. Levels add across skus or stores, not across days. Interviewers love this one.',
      progress: 0.54,
      code: { language: 'sql', title: 'Stock at month end', source: `SELECT sku, on_hand
FROM fact_inventory_daily
WHERE day = DATE '2025-03-31';` },
    },
    {
      id: 'accum',
      short: 'Accumulating',
      kind: 'concept',
      metrics: { grain: 'order', add: 'yes' },
      metricFocus: ['grain'],
      callout: { kind: 'key', text: 'Accumulating snapshot: one row per process instance, a date column per milestone.' },
      title: 'Accumulating snapshots track a process',
      body: 'For a pipeline with known steps, such as placed, paid, shipped, delivered, keep one row per order. Empty dates are milestones not reached yet.',
      progress: 0.7,
    },
    {
      id: 'milestone',
      short: 'Updated rows',
      kind: 'technique',
      metrics: { grain: 'order', add: 'yes' },
      callout: {
        kind: 'notice',
        text: 'This is the only fact type that updates rows, usually with MERGE. Lag columns like days_to_ship make funnel questions one query.',
      },
      title: 'Each milestone updates the same row',
      body: 'Order 7 ships and is delivered, so its row gets two dates and days_to_ship = 2. Order 8 is paid. "Average days to ship last month" is now a simple AVG.',
      progress: 0.84,
      code: { language: 'sql', title: 'Apply milestones', source: `MERGE INTO fact_order_pipeline t
USING todays_events s ON t.order_id = s.order_id
WHEN MATCHED THEN UPDATE SET
  shipped   = COALESCE(s.shipped, t.shipped),
  delivered = COALESCE(s.delivered, t.delivered)
WHEN NOT MATCHED THEN INSERT (order_id, placed) VALUES (s.order_id, s.placed);` },
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'semiadd',
      metrics: { grain: 'sku per day', add: 'not over time' },
      callout: { kind: 'interview', text: '"Movements are a transaction fact, balances a daily snapshot, and the order lifecycle an accumulating snapshot."' },
      title: 'Check yourself',
      body: 'Two questions. Pick before you look.',
      quiz: [
        {
          prompt: 'Daily account balances, summed over a month, give…',
          choices: ['The month-end balance', 'A meaningless number', 'Total deposits'],
          answer: 1,
          explain: 'A balance is semi-additive. Take the last day, or average it, across time.',
        },
        {
          prompt: '"How long does each insurance claim spend in review?" fits which fact type?',
          choices: ['Transaction', 'Periodic snapshot', 'Accumulating snapshot'],
          answer: 2,
          explain: 'A claim moves through fixed milestones, so one row per claim with milestone dates answers it directly.',
        },
      ],
      progress: 1,
    },
  ],
}

/* ------------------------------------------------------------------ */
/* Surrogate versus natural keys                                        */
/* ------------------------------------------------------------------ */

const keyFrames: Record<string, TableFrame> = {
  natural: {
    tables: [
      { id: 'crm', title: 'CRM customers', columns: ['crm_id', 'name'], rows: [row('a', ['C-9', 'Maya']), row('b', ['C-12', 'Leo'])], focusCols: [0] },
      { id: 'shop', title: 'shop customers', columns: ['shop_id', 'name'], rows: [row('x', [9001, 'Maya']), row('y', [12, 'Ana'], { state: 'danger', tag: '12 again?' })], focusCols: [0] },
    ],
    arrows: ['same person?'],
    note: { text: 'two sources, two key formats, and 12 means a different person in each', tone: 'danger' },
  },
  surrogate: {
    tables: [
      {
        id: 'dim',
        title: 'dim_customer',
        columns: ['customer_sk', 'source', 'source_id', 'name'],
        rows: [
          row('1', [1, 'crm', 'C-9', 'Maya'], { state: 'new' }),
          row('2', [2, 'crm', 'C-12', 'Leo'], { state: 'new' }),
          row('3', [3, 'shop', '12', 'Ana'], { state: 'new' }),
        ],
        newCols: [0],
        focusCols: [0],
      },
    ],
    note: { text: 'the warehouse owns its key; the natural key stays as a column', tone: 'accent' },
  },
  versions: {
    tables: [
      {
        id: 'dim',
        title: 'dim_customer',
        columns: ['customer_sk', 'source', 'source_id', 'plan'],
        rows: [
          row('1', [1, 'crm', 'C-9', 'basic'], { state: 'dim', tag: 'old' }),
          row('4', [4, 'crm', 'C-9', 'pro'], { state: 'new', tag: 'current' }),
          row('2', [2, 'crm', 'C-12', 'basic']),
        ],
        focusCols: [0, 2],
      },
    ],
    note: { text: 'C-9 now has two versions, so the natural key is no longer unique', tone: 'accent' },
  },
  unknown: {
    tables: [
      {
        id: 'fact',
        title: 'fact_orders',
        columns: ['order_id', 'customer_sk', 'amount'],
        rows: [row('o1', [101, 4, 40]), row('o2', [102, -1, 25], { state: 'hl', mark: { 1: 'hl' } })],
      },
      {
        id: 'dim',
        title: 'dim_customer',
        columns: ['customer_sk', 'name'],
        rows: [row('-1', [-1, 'Unknown'], { state: 'new' }), row('4', [4, 'Maya'])],
      },
    ],
    arrows: ['customer_sk'],
    note: { text: 'a guest checkout points at -1 instead of NULL, so inner joins keep the 25', tone: 'accent' },
  },
  hash: {
    tables: [
      {
        id: 'dim',
        title: 'dim_customer',
        columns: ['customer_sk', 'source', 'source_id'],
        rows: [row('a', ['7f3a…', 'crm', 'C-9'], { state: 'new' }), row('b', ['c01e…', 'shop', '12'], { state: 'new' })],
        focusCols: [0],
      },
    ],
    note: { text: 'md5(source || source_id): the same input gives the same key on every run and every worker', tone: 'accent' },
  },
}

const surrogateKeys: LessonModule = {
  id: 'model-surrogate-keys',
  title: 'Surrogate versus natural keys',
  summary: 'Give dimensions a key the warehouse owns. It survives source changes, merges sources, and lets one customer have many versions.',
  topicGroupId: 'modeling',
  level: 'mechanics',
  prereqs: ['model-star'],
  eyebrow: 'Modeling',
  durationMin: 4,
  accent: 'var(--teal-mid)',
  Visual: tableVisual(keyFrames, 'Customers from two sources given warehouse keys, versions and an unknown member'),
  metrics: [
    { id: 'rows', label: 'Rows in dim_customer' },
    { id: 'unique', label: 'Natural key unique?' },
  ],
  learn: [
    { text: 'What goes wrong with natural keys', stepId: 'natural' },
    { text: 'What a surrogate key is', stepId: 'surrogate' },
    { text: 'The unknown member', stepId: 'unknown' },
    { text: 'Sequences versus hash keys', stepId: 'hash' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'natural',
      title: 'Before we start',
      body: 'This lesson builds on Facts and dimensions. Answer from memory.',
      quiz: [
        {
          prompt: 'How does a fact row find its customer?',
          choices: ['By the customer name', 'By a key column that matches the dimension', 'By row position'],
          answer: 1,
          explain: 'The fact carries a key. This lesson is about which key that should be.',
        },
      ],
      progress: 0.08,
    },
    {
      id: 'natural',
      short: 'Natural keys',
      kind: 'problem',
      metrics: { rows: 4, unique: 'no' },
      metricFocus: ['unique'],
      callout: { kind: 'pitfall', text: 'Natural keys change (emails), get reused, differ in type across sources, and collide.' },
      title: 'Source keys do not line up',
      body: 'A natural key comes from the business or the source system: an email, an account number, an app id. The CRM says C-9, the shop says 9001, and id 12 is a different person in each system.',
      progress: 0.22,
    },
    {
      id: 'surrogate',
      short: 'Surrogate',
      kind: 'concept',
      metrics: { rows: 3, unique: 'with source' },
      metricFocus: ['rows'],
      callout: { kind: 'key', text: 'A surrogate key is a meaningless integer or hash the warehouse assigns. Facts join on it.' },
      title: 'The warehouse assigns its own key',
      body: 'customer_sk is 1, 2, 3. It has no business meaning, so it never needs to change. The source and source_id stay as columns, so you can still look people up and trace them back.',
      progress: 0.38,
    },
    {
      id: 'versions',
      short: 'Versions',
      kind: 'concept',
      metrics: { rows: 4, unique: 'no' },
      metricFocus: ['unique'],
      callout: { kind: 'notice', text: 'This is what makes Type 2 history possible. The SCD lesson builds on it.' },
      title: 'One customer, several versions',
      body: 'When Maya moves from basic to pro and you keep history, she gets a second row. Her natural key appears twice, but each version has its own surrogate key, and each fact points at the version that was true then.',
      progress: 0.54,
    },
    {
      id: 'unknown',
      short: 'Unknown member',
      kind: 'technique',
      metrics: { rows: 5, unique: 'no' },
      callout: { kind: 'key', text: 'Reserve -1 for "unknown" (and sometimes -2 for "not applicable") so foreign keys are never NULL.' },
      title: 'Point missing references at an unknown row',
      body: 'A guest order has no customer. A NULL key would vanish from every inner join and from revenue totals. A real row named Unknown keeps the order in every report and makes the gap visible.',
      progress: 0.7,
    },
    {
      id: 'hash',
      short: 'Hash keys',
      kind: 'technique',
      metrics: { rows: 5, unique: 'no' },
      callout: {
        kind: 'interview',
        text: '"In dbt I use generate_surrogate_key on the natural key columns, so keys are deterministic and loads can run in parallel."',
      },
      title: 'Sequences versus hash keys',
      body: 'A sequence or IDENTITY gives small integers but needs one counter, and rebuilding the table reassigns them. A hash of the natural key is the same on every run, so facts can compute it without looking up the dimension first. The cost is wider keys.',
      progress: 0.86,
      code: { language: 'sql', title: 'A deterministic key in dbt', source: `SELECT
  {{ dbt_utils.generate_surrogate_key(['source', 'source_id']) }} AS customer_sk,
  source, source_id, name
FROM {{ ref('stg_customers') }}` , highlight: [2] },
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'unknown',
      metrics: { rows: 5, unique: 'no' },
      callout: { kind: 'interview', text: '"Facts join on surrogate keys; natural keys stay on the dimension for lookups and lineage."' },
      title: 'Check yourself',
      body: 'Two questions. Pick before you look.',
      quiz: [
        {
          prompt: 'Why can a Type 2 dimension not use customer_id as its primary key?',
          choices: ['It is too long', 'One customer has several version rows', 'It is a string'],
          answer: 1,
          explain: 'Each version needs its own key. The surrogate key is unique per version.',
        },
        {
          prompt: 'A fact arrives with no customer. What key should it carry?',
          choices: ['NULL', 'The unknown member, such as -1', 'Drop the fact'],
          answer: 1,
          explain: 'NULL keys disappear in inner joins. An unknown row keeps the amount in every total.',
        },
      ],
      progress: 1,
    },
  ],
}

/* ------------------------------------------------------------------ */
/* Point-in-time join to a Type 2 dimension                             */
/* ------------------------------------------------------------------ */

type Dim = { sk: number; id: number; plan: string; from: string; to: string | null }
const DIM: Dim[] = [
  { sk: 101, id: 9, plan: 'basic', from: '01-01', to: '03-12' },
  { sk: 102, id: 9, plan: 'pro', from: '03-12', to: null },
  { sk: 55, id: 4, plan: 'basic', from: '01-01', to: null },
]

const dimTable = (focus?: number[]): SceneTable => ({
  id: 'dim',
  title: 'dim_customer (Type 2)',
  columns: ['sk', 'customer_id', 'plan', 'valid_from', 'valid_to'],
  rows: DIM.map((d) => row(String(d.sk), [d.sk, d.id, d.plan, d.from, d.to], { group: String(d.id) })),
  groups: { '9': 'customer 9', '4': 'customer 4' },
  focusCols: focus,
})

const ORDERS = [
  { id: 1, cust: 9, day: '02-10', amt: 40 },
  { id: 2, cust: 9, day: '03-20', amt: 60 },
  { id: 3, cust: 4, day: '03-01', amt: 30 },
]

const ordersTable = (opts: { stamped?: boolean; boundary?: boolean } = {}): SceneTable => ({
  id: 'orders',
  title: 'fact_orders',
  columns: opts.stamped ? ['order_id', 'customer_id', 'order_date', 'amount', 'customer_sk'] : ['order_id', 'customer_id', 'order_date', 'amount'],
  rows: [
    ...ORDERS.map((o) => {
      const sk = o.cust === 4 ? 55 : o.day < '03-12' ? 101 : 102
      return row(`o${o.id}`, opts.stamped ? [o.id, o.cust, o.day, o.amt, sk] : [o.id, o.cust, o.day, o.amt])
    }),
    ...(opts.boundary ? [row('o4', [4, 9, '03-12', 20], { state: 'hl' })] : []),
  ],
  newCols: opts.stamped ? [4] : undefined,
  focusCols: opts.stamped ? undefined : [1, 2],
})

const pitFrames: Record<string, TableFrame> = {
  dim: { tables: [ordersTable(), dimTable([3, 4])], arrows: ['which version?'], note: { text: 'customer 9 was basic until March 12, pro after' } },
  naive: {
    tables: [
      ordersTable(),
      {
        id: 'out',
        title: 'JOIN ON customer_id',
        columns: ['order_id', 'plan', 'amount'],
        rows: [
          row('1a', [1, 'basic', 40], { state: 'danger', tag: 'dup' }),
          row('1b', [1, 'pro', 40], { state: 'danger', tag: 'dup' }),
          row('2a', [2, 'basic', 60], { state: 'danger', tag: 'dup' }),
          row('2b', [2, 'pro', 60], { state: 'danger', tag: 'dup' }),
          row('3', [3, 'basic', 30]),
        ],
      },
    ],
    arrows: ['fans out'],
    note: { text: '5 rows from 3 orders: revenue 230 instead of 130', tone: 'danger' },
  },
  current: {
    tables: [
      ordersTable(),
      {
        id: 'out',
        title: 'JOIN … AND is_current',
        columns: ['order_id', 'plan', 'amount'],
        rows: [row('1', [1, 'pro', 40], { state: 'danger', mark: { 1: 'danger' } }), row('2', [2, 'pro', 60]), row('3', [3, 'basic', 30])],
      },
    ],
    arrows: ['current only'],
    note: { text: 'the count is right, but the February order now says pro', tone: 'danger' },
  },
  range: {
    tables: [
      ordersTable(),
      {
        id: 'out',
        title: 'JOIN on the valid range',
        columns: ['order_id', 'plan', 'amount'],
        rows: [row('1', [1, 'basic', 40], { state: 'new', mark: { 1: 'new' } }), row('2', [2, 'pro', 60], { state: 'new' }), row('3', [3, 'basic', 30], { state: 'new' })],
      },
    ],
    arrows: ['from ≤ date < to'],
    note: { text: 'each order meets exactly one version: the one valid on its date', tone: 'accent' },
  },
  boundary: {
    tables: [
      ordersTable({ boundary: true }),
      {
        id: 'out',
        title: 'BETWEEN from AND to',
        columns: ['order_id', 'plan', 'amount'],
        rows: [row('4a', [4, 'basic', 20], { state: 'danger', tag: 'dup' }), row('4b', [4, 'pro', 20], { state: 'danger', tag: 'dup' })],
      },
    ],
    arrows: ['inclusive both ends'],
    note: { text: 'an order on March 12 matches both versions. Use >= from AND < to', tone: 'danger' },
  },
  stamped: {
    tables: [ordersTable({ stamped: true }), dimTable([0])],
    arrows: ['customer_sk ='],
    note: { text: 'resolve the version once at load time; every later query is a plain equi-join', tone: 'accent' },
  },
}

const pitQuery = `SELECT f.order_id, d.plan, f.amount
FROM fact_orders f
JOIN dim_customer d
  ON  d.customer_id = f.customer_id
  AND f.order_date >= d.valid_from
  AND f.order_date <  COALESCE(d.valid_to, DATE '9999-12-31');`

const pointInTime: LessonModule = {
  id: 'model-point-in-time',
  title: 'Point-in-time join to a Type 2 dimension',
  summary: 'Match each fact to the dimension version that was true on its date, without fan-out or boundary double matches.',
  topicGroupId: 'modeling',
  level: 'optimize',
  prereqs: ['model-scd-types', 'model-surrogate-keys'],
  eyebrow: 'Modeling',
  durationMin: 5,
  accent: 'var(--teal)',
  Visual: tableVisual(pitFrames, 'Orders joined to a versioned customer dimension three ways'),
  metrics: [
    { id: 'rows', label: 'Rows out' },
    { id: 'rev', label: 'Revenue', unit: '' },
  ],
  learn: [
    { text: 'Why joining on the natural key fans out', stepId: 'naive' },
    { text: 'Why is_current rewrites history', stepId: 'current' },
    { text: 'The half-open range join', stepId: 'range' },
    { text: 'Stamping the surrogate key at load time', stepId: 'stamped' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'dim',
      title: 'Before we start',
      body: 'This lesson builds on SCD Type 1 versus Type 2. Answer from memory.',
      quiz: [
        {
          prompt: 'In a Type 2 dimension, a change to the plan…',
          choices: ['Overwrites the row', 'Closes the old version and inserts a new one', 'Deletes the customer'],
          answer: 1,
          explain: 'Each version has valid_from and valid_to. This lesson is about joining to the right one.',
        },
      ],
      progress: 0.08,
    },
    {
      id: 'dim',
      short: 'Versions',
      kind: 'problem',
      metrics: { rows: 3, rev: 130 },
      callout: { kind: 'interview', text: '"Revenue by plan, as the plan was when each order was placed."' },
      title: 'Which version does each order belong to?',
      body: 'Customer 9 has two versions: basic until March 12, pro after. Order 1 was in February, order 2 in late March. The join must pick one version per order, by date.',
      progress: 0.18,
    },
    {
      id: 'naive',
      short: 'Fan-out',
      kind: 'pitfall',
      metrics: { rows: 5, rev: 230 },
      metricFocus: ['rows', 'rev'],
      callout: { kind: 'pitfall', text: 'customer_id is not unique in a Type 2 dimension. Joining on it alone multiplies facts.' },
      title: 'Joining on customer_id fans out',
      body: 'Each order for customer 9 matches both of their versions. Three orders become five rows and revenue jumps from 130 to 230. This is the double count from earlier, caused by history.',
      progress: 0.32,
    },
    {
      id: 'current',
      short: 'is_current',
      kind: 'pitfall',
      metrics: { rows: 3, rev: 130 },
      metricFocus: ['rows'],
      callout: { kind: 'pitfall', text: 'Filtering to the current version gives Type 1 answers from a Type 2 table.' },
      title: 'Filtering to is_current rewrites history',
      body: 'Adding is_current fixes the row count, but order 1 now reports pro. You kept history in the dimension and then threw it away in the query.',
      progress: 0.46,
    },
    {
      id: 'range',
      short: 'Range join',
      kind: 'technique',
      metrics: { rows: 3, rev: 130 },
      callout: { kind: 'key', text: 'Join on the natural key AND valid_from ≤ order_date < valid_to. Treat an open valid_to as far future.' },
      title: 'Join on the key and the valid range',
      body: 'Order 1 falls in basic\'s range, order 2 in pro\'s. Each fact meets exactly one version, so rows and revenue are both right.',
      progress: 0.6,
      code: { language: 'sql', title: 'Point-in-time join', source: pitQuery, highlight: [5, 6] },
    },
    {
      id: 'boundary',
      short: 'Boundaries',
      kind: 'pitfall',
      metrics: { rows: 5, rev: 170 },
      metricFocus: ['rows'],
      callout: { kind: 'pitfall', text: 'BETWEEN is inclusive at both ends. When valid_to equals the next valid_from, a boundary date matches twice.' },
      title: 'BETWEEN double-matches the change date',
      body: 'Version 101 ends on March 12 and 102 starts on March 12. An order on that date is inside both closed ranges. Half-open ranges, >= from and < to, never overlap.',
      progress: 0.74,
    },
    {
      id: 'stamped',
      short: 'Stamp the key',
      kind: 'technique',
      metrics: { rows: 3, rev: 130 },
      callout: {
        kind: 'notice',
        text: 'Newer engines also have ASOF JOIN (DuckDB, Snowflake, ClickHouse): "the latest version at or before this time" in one clause.',
      },
      title: 'Resolve the version once, at load time',
      body: 'Do the range join when facts are loaded and store customer_sk on the fact. Every report afterwards is a fast equi-join on customer_sk, and nobody has to remember the range logic.',
      progress: 0.88,
      code: { language: 'sql', title: 'ASOF JOIN in DuckDB', source: `SELECT f.order_id, d.plan
FROM fact_orders f
ASOF JOIN dim_customer d
  ON  d.customer_id = f.customer_id
  AND f.order_date >= d.valid_from;`, highlight: [3, 5] },
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'range',
      metrics: { rows: 3, rev: 130 },
      callout: { kind: 'interview', text: '"Half-open range join at load time, store the surrogate key on the fact, and test that each fact matched exactly one version."' },
      title: 'Check yourself',
      body: 'Two questions. Pick before you look.',
      quiz: [
        {
          prompt: 'Revenue doubles after joining to a Type 2 dimension. Most likely cause?',
          choices: ['Joining on the natural key only', 'Using a LEFT JOIN', 'Too many partitions'],
          answer: 0,
          explain: 'Every version matches. Add the date range, or join on the stored surrogate key.',
        },
        {
          prompt: 'Which condition avoids double matches on change dates?',
          choices: ['date BETWEEN valid_from AND valid_to', 'date >= valid_from AND date < valid_to'],
          answer: 1,
          explain: 'Half-open ranges tile time with no overlap when one version\'s valid_to is the next one\'s valid_from.',
        },
      ],
      progress: 1,
    },
  ],
}

export const modelingCoreLessons = { oltpOlap, starSnowflake, factTypes, surrogateKeys, pointInTime }
