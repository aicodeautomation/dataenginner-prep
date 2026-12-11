import { CdcMergeVisual } from '../cdc-merge/CdcMergeVisual'
import { StarGrainVisual } from '../star-grain/Visual'
import type { LessonMetric, LessonModule } from '../types'
import { modelingCoreLessons as core } from './modelingCore'

const STAR_METRICS: LessonMetric[] = [
  { id: 'lines', label: 'Order lines' },
  { id: 'custrows', label: 'Customer text copies' },
  { id: 'revenue', label: 'Revenue growth / core' },
  { id: 'disc', label: 'Order 100 discount' },
]

const WIDE = { lines: 3, custrows: 3, revenue: null, disc: null }

const WIDE_DDL = `CREATE TABLE order_lines_wide (
  order_id       BIGINT,
  line_nbr       INT,
  customer_name  VARCHAR(64),
  segment        VARCHAR(32),
  sku            VARCHAR(32),
  quantity       INT,
  amount         NUMERIC(12, 2),
  order_discount NUMERIC(12, 2)
);`

const grain: LessonModule = {
  id: 'model-grain',
  title: 'Grain in one sentence',
  summary: 'Before keys or columns, say what one row means. Every column must be true at that grain.',
  topicGroupId: 'modeling',
  level: 'basics',
  eyebrow: 'Modeling',
  durationMin: 3,
  accent: 'var(--teal-mid)',
  Visual: StarGrainVisual,
  metrics: STAR_METRICS,
  learn: [
    { text: 'What grain means', stepId: 'refresh' },
    { text: 'How to state it in one sentence', stepId: 'grain' },
    { text: 'How a mixed grain sneaks in', stepId: 'deeper' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'wide',
      metrics: WIDE,
      title: 'Before we start',
      body: 'Here is an order extract with three rows. Answer from what you already know.',
      quiz: [
        {
          prompt: 'Order 100 has two lines. How many rows does it take in this extract?',
          choices: ['1', '2', '3'],
          answer: 1,
          explain: 'The extract stores one row per order line, so order 100 takes two rows and order 101 takes one.',
        },
      ],
      progress: 0.1,
    },
    {
      id: 'refresh',
      short: 'One row means',
      kind: 'concept',
      scene: 'wide',
      metrics: WIDE,
      metricFocus: ['custrows'],
      callout: { kind: 'key', text: 'Grain is what one row of a table represents. It is the first decision in any model.' },
      title: 'What does one row mean?',
      body: 'Maya and growth are copied onto both lines of order 100. So is the order discount of 5. Some of these columns describe the line, some the customer, and one the whole order.',
      progress: 0.3,
      code: { language: 'sql', title: 'The extract', source: WIDE_DDL },
    },
    {
      id: 'grain',
      short: 'Name the grain',
      kind: 'concept',
      metrics: { lines: 3, custrows: 3, revenue: null, disc: null },
      metricFocus: ['lines'],
      callout: { kind: 'key', text: '"One row per order line." Say it out loud before you choose keys.' },
      title: 'The grain is one order line',
      body: 'Order 100 line 1 and line 2 are two facts. quantity and amount are true for one line. customer_name is true for the customer. order_discount is true for the whole order, so it does not belong at this grain.',
      progress: 0.55,
    },
    {
      id: 'deeper',
      short: 'Mixed grain',
      kind: 'pitfall',
      scene: 'fact',
      metrics: { lines: 3, custrows: 3, revenue: null, disc: 5 },
      metricFocus: ['disc'],
      callout: { kind: 'pitfall', text: 'A table that mixes order-level and line-level numbers will give wrong sums. That is the double-count lesson.' },
      title: 'Choose the lowest grain you can get',
      body: 'Line grain can always be rolled up to order grain. Order grain cannot be split back into lines. Pick the most atomic grain the source gives you, and keep anything at a coarser grain out of the table.',
      progress: 0.8,
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'grain',
      metrics: { lines: 3, custrows: 3, revenue: null, disc: null },
      callout: { kind: 'interview', text: '"Design a model for orders." Start with: "The fact is one row per order line."' },
      title: 'Check yourself',
      body: 'Two questions. Pick before you look.',
      quiz: [
        {
          prompt: 'A table has one row per order line. Which column breaks the grain?',
          choices: ['quantity', 'amount', 'order_shipping_fee'],
          answer: 2,
          explain: 'Shipping is charged once per order. Copied to every line, it no longer means one line.',
        },
        {
          prompt: 'Why prefer the lowest grain available?',
          choices: ['It is smaller', 'You can always roll up, but you can never split down', 'BI tools require it'],
          answer: 1,
          explain: 'Atomic rows answer questions you have not thought of yet. Aggregated rows cannot.',
        },
      ],
      progress: 1,
    },
  ],
}

const star: LessonModule = {
  id: 'model-star',
  title: 'Facts and dimensions',
  summary: 'Descriptions move into dimensions, numbers stay on the fact, and keys tie them back together.',
  topicGroupId: 'modeling',
  level: 'basics',
  prereqs: ['model-grain'],
  eyebrow: 'Modeling',
  durationMin: 4,
  accent: 'var(--teal-mid)',
  Visual: StarGrainVisual,
  metrics: STAR_METRICS,
  learn: [
    { text: 'What goes in a dimension', stepId: 'peel' },
    { text: 'What stays on the fact', stepId: 'fact' },
    { text: 'Why a correct join never changes the row count', stepId: 'join' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'grain',
      metrics: WIDE,
      title: 'Before we start',
      body: 'This lesson builds on Grain in one sentence. Answer from memory.',
      quiz: [
        {
          prompt: 'What is the grain of this extract?',
          choices: ['One row per order', 'One row per order line', 'One row per customer'],
          answer: 1,
          explain: 'Each row is one line of an order. Order 100 has two lines and so two rows.',
        },
      ],
      progress: 0.1,
    },
    {
      id: 'refresh',
      short: 'Two kinds',
      kind: 'concept',
      scene: 'grain',
      metrics: WIDE,
      metricFocus: ['custrows'],
      callout: { kind: 'key', text: 'Fact: what happened, with numbers. Dimension: who, what, where, when, as descriptions.' },
      title: 'Two kinds of column',
      body: 'Some columns are measurements of the event: quantity, amount. Others describe the context: customer name, segment, product. A star schema puts each kind in its own table.',
      progress: 0.25,
    },
    {
      id: 'peel',
      short: 'Dimensions',
      kind: 'technique',
      metrics: { lines: 3, custrows: 2, revenue: null, disc: null },
      metricFocus: ['custrows'],
      callout: { kind: 'notice', text: 'Maya was stored twice. Now she is stored once, and the lines point at her by key.' },
      title: 'Descriptions collapse into dimensions',
      body: 'Name and segment leave the line and become one row per customer. The sku becomes one row per product. The line keeps a key instead of a copy of the text.',
      progress: 0.45,
      code: {
        language: 'sql',
        title: 'Customer dimension',
        source: `CREATE TABLE dim_customer (
  customer_sk BIGINT,
  customer_id VARCHAR(32),
  name        VARCHAR(64),
  segment     VARCHAR(32)
);`,
      },
    },
    {
      id: 'fact',
      short: 'The fact',
      kind: 'technique',
      metrics: { lines: 3, custrows: 2, revenue: null, disc: 5 },
      callout: { kind: 'key', text: 'The fact holds keys to each dimension plus the measures that are true at its grain.' },
      title: 'The fact keeps keys and numbers',
      body: 'Quantity and amount stay on the line, with a key to the customer and a key to the product. The order discount moves out to sit once per order.',
      progress: 0.65,
      code: {
        language: 'sql',
        title: 'Line-grain fact',
        source: `CREATE TABLE fact_order_line (
  order_line_sk BIGINT,
  order_id      BIGINT,
  customer_sk   BIGINT,
  product_sk    BIGINT,
  quantity      INT,
  amount        NUMERIC(12, 2)
);`,
        highlight: [4, 5, 6, 7],
      },
    },
    {
      id: 'join',
      short: 'Join + sum',
      kind: 'result',
      metrics: { lines: 3, custrows: 2, revenue: '35 / 40', disc: 5 },
      metricFocus: ['revenue'],
      callout: { kind: 'notice', text: 'Three lines in, three lines out. A dimension join adds columns, never rows.' },
      title: 'The join adds context, not rows',
      body: 'customer_sk 501 points at Maya. The join adds growth to each of her lines and does not add lines. That only holds if the dimension has one row per key.',
      progress: 0.82,
      code: {
        language: 'sql',
        title: 'Sum at the fact grain, slice by the dimension',
        source: `SELECT c.segment, SUM(f.amount) AS revenue
FROM fact_order_line AS f
JOIN dim_customer AS c
  ON f.customer_sk = c.customer_sk
GROUP BY c.segment;`,
      },
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'join',
      metrics: { lines: 3, custrows: 2, revenue: '35 / 40', disc: 5 },
      callout: { kind: 'interview', text: '"Facts hold measures at one grain plus foreign keys. Dimensions hold one row per thing, with its descriptions."' },
      title: 'Check yourself',
      body: 'Two questions. Pick before you look.',
      quiz: [
        {
          prompt: 'After joining the fact to dim_customer, the row count went up. What is wrong?',
          choices: ['Nothing', 'dim_customer has more than one row for some key', 'The fact is missing rows'],
          answer: 1,
          explain: 'A duplicate key on the dimension side fans the fact out. Test the dimension key for uniqueness.',
        },
        {
          prompt: 'Where does product_category belong?',
          choices: ['On the fact', 'On dim_product', 'In a separate fact'],
          answer: 1,
          explain: 'It describes the product, so it lives once per product in the product dimension.',
        },
      ],
      progress: 1,
    },
  ],
}

const doubleCount: LessonModule = {
  id: 'model-double-count',
  title: 'The double count',
  summary: 'Some numbers add up across every row and some do not. Watch an order-level number double on a line-level fact.',
  topicGroupId: 'modeling',
  level: 'mechanics',
  prereqs: ['model-star'],
  eyebrow: 'Modeling',
  durationMin: 3,
  accent: 'var(--teal-mid)',
  Visual: StarGrainVisual,
  metrics: STAR_METRICS,
  learn: [
    { text: 'Additive, semi-additive and non-additive measures', stepId: 'refresh' },
    { text: 'How a copied number double-counts', stepId: 'trap' },
    { text: 'Two ways to fix it', stepId: 'deeper' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'fact',
      metrics: { lines: 3, custrows: 2, revenue: null, disc: 5 },
      title: 'Before we start',
      body: 'This lesson builds on Facts and dimensions. Answer from memory.',
      quiz: [
        {
          prompt: 'Joining a fact to a correct dimension changes the fact’s row count by…',
          choices: ['Nothing', 'One row per dimension attribute', 'It doubles'],
          answer: 0,
          explain: 'One dimension row per key means each fact row finds exactly one match. Rows in equals rows out.',
        },
      ],
      progress: 0.1,
    },
    {
      id: 'refresh',
      short: 'Additive',
      kind: 'concept',
      scene: 'join',
      metrics: { lines: 3, custrows: 2, revenue: '35 / 40', disc: 5 },
      callout: {
        kind: 'key',
        text: 'Additive: sums across everything (amount). Semi-additive: not across time (account balance). Non-additive: never sums (ratios, distinct counts).',
      },
      title: 'Not every number can be summed',
      body: 'Revenue by segment is a plain SUM over lines, because amount belongs to one line. That is an additive measure at this grain.',
      progress: 0.3,
    },
    {
      id: 'trap',
      short: 'Double count',
      kind: 'pitfall',
      metrics: { lines: 3, custrows: 2, revenue: '35 / 40', disc: 10 },
      metricFocus: ['disc'],
      callout: { kind: 'pitfall', text: 'The real discount is 5. Summing a copied order-level value over two lines reports 10.' },
      title: 'A copied order number double-counts',
      body: "Put order_discount back on the line and both of order 100's rows carry 5. SUM gives 10. Nothing errors. The dashboard is just wrong.",
      progress: 0.55,
      code: {
        language: 'sql',
        title: 'This sum is not the order discount',
        source: `SELECT order_id, SUM(order_discount) AS discount
FROM fact_order_line
GROUP BY order_id;`,
      },
    },
    {
      id: 'deeper',
      short: 'Two fixes',
      kind: 'technique',
      scene: 'fact',
      metrics: { lines: 3, custrows: 2, revenue: '35 / 40', disc: 5 },
      metricFocus: ['disc'],
      callout: { kind: 'notice', text: 'The same trap appears in any join to a "many" side: join orders to lines, then SUM an order column, and it fans out.' },
      title: 'Give the number its own grain, or allocate it',
      body: 'Option one: a fact_order table at order grain holds the discount once. Option two: split the discount across lines in proportion to amount, so the line sum is exact.',
      progress: 0.8,
      code: {
        language: 'sql',
        title: 'Allocate an order discount to its lines',
        source: `SELECT
  l.order_id, l.line_nbr, l.amount,
  o.order_discount * l.amount
    / SUM(l.amount) OVER (PARTITION BY l.order_id) AS line_discount
FROM order_lines l
JOIN orders o USING (order_id);`,
        highlight: [3, 4],
      },
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'trap',
      metrics: { lines: 3, custrows: 2, revenue: '35 / 40', disc: 10 },
      callout: { kind: 'interview', text: '"Every measure must be additive at the fact grain. Order-level numbers get an order-grain fact or are allocated."' },
      title: 'Check yourself',
      body: 'Two questions. Pick before you look.',
      quiz: [
        {
          prompt: 'Daily account balance: can you SUM it across days?',
          choices: ['Yes', 'No, it is semi-additive: sum across accounts, not across time'],
          answer: 1,
          explain: 'Summing seven daily balances is not a balance. Use the last value or an average over time.',
        },
        {
          prompt: 'Revenue per order looks 2× too high after a join to order_lines. Most likely cause?',
          choices: ['A null key', 'An order-level column summed after a join to a many side', 'Wrong time zone'],
          answer: 1,
          explain: 'Each order now appears once per line, so its order-level number is counted once per line.',
        },
      ],
      progress: 1,
    },
  ],
}

const CDC_METRICS: LessonMetric[] = [
  { id: 'events', label: 'Events applied' },
  { id: 'versions', label: 'Versions stored' },
  { id: 'current', label: 'Current rows' },
  { id: 'closed', label: 'Closed versions' },
]

const scdTypes: LessonModule = {
  id: 'model-scd-types',
  title: 'SCD Type 1 versus Type 2',
  summary: 'When a customer changes plan, either overwrite the row or keep history. Watch what old facts see.',
  topicGroupId: 'modeling',
  level: 'mechanics',
  prereqs: ['model-star'],
  eyebrow: 'Modeling',
  durationMin: 4,
  accent: 'var(--teal)',
  Visual: CdcMergeVisual,
  metrics: CDC_METRICS,
  learn: [
    { text: 'Why dimension changes are a modeling question', stepId: 'refresh' },
    { text: 'Type 1: overwrite, history lost', stepId: 'type1' },
    { text: 'Type 2: close one version, open the next', stepId: 'type2' },
    { text: 'Choosing per column', stepId: 'deeper' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'insert',
      metrics: { events: 1, versions: 1, current: 1, closed: 0 },
      title: 'Before we start',
      body: 'This lesson builds on Facts and dimensions. Answer from memory.',
      quiz: [
        {
          prompt: 'A fact row points at a customer through which column?',
          choices: ['customer_name', 'A key such as customer_sk', 'The order date'],
          answer: 1,
          explain: 'Facts carry a key to each dimension. Which key they carry is what Type 1 and Type 2 change.',
        },
      ],
      progress: 0.08,
    },
    {
      id: 'refresh',
      short: 'A change',
      kind: 'problem',
      scene: 'insert',
      metrics: { events: 1, versions: 1, current: 1, closed: 0 },
      callout: { kind: 'interview', text: '"Customer 9 upgraded in March. Was their February order a basic or a pro order?"' },
      title: 'Customer 9 is about to change plan',
      body: 'Customer 9 is on basic in the US. Facts from January and February point at this row. In March the plan becomes pro. What should those old facts see?',
      progress: 0.22,
    },
    {
      id: 'type1',
      short: 'Type 1',
      kind: 'pitfall',
      metrics: { events: 2, versions: 1, current: 1, closed: 0 },
      metricFocus: ['versions'],
      callout: { kind: 'pitfall', text: 'Type 1 rewrites history. February revenue moves from basic to pro after the fact.' },
      title: 'Type 1 overwrites in place',
      body: 'One row per customer, always current. The plan becomes pro on row 101. It is simple, and right for fixing a typo, but every past fact now reports pro.',
      progress: 0.42,
      code: {
        language: 'sql',
        title: 'Type 1: overwrite',
        source: `UPDATE dim_customer
SET plan = 'pro'
WHERE customer_id = 9;`,
      },
    },
    {
      id: 'type2',
      short: 'Type 2',
      kind: 'technique',
      scene: 'update-plan',
      metrics: { events: 2, versions: 2, current: 1, closed: 1 },
      metricFocus: ['closed', 'versions'],
      callout: { kind: 'key', text: 'Type 2 adds valid_from, valid_to and is_current. One change is two writes: close the old, insert the new.' },
      title: 'Type 2 closes a version and opens a new one',
      body: 'Row 101 gets valid_to = March 12 and is_current = false. Row 102 is inserted with pro. February facts still point at 101, so they still read basic.',
      progress: 0.62,
    },
    {
      id: 'deeper',
      short: 'Per column',
      kind: 'technique',
      scene: 'update-region',
      metrics: { events: 3, versions: 3, current: 1, closed: 2 },
      metricFocus: ['versions'],
      callout: {
        kind: 'notice',
        text: 'To find the version for an old fact without a stored key, join on customer_id AND order_date between valid_from and valid_to.',
      },
      title: 'Choose the type per column',
      body: 'Version the columns you report history by, like plan and region. Overwrite the ones that are corrections, like an email typo. Each Type 2 change adds a row, so the dimension grows with change rate.',
      progress: 0.82,
      code: {
        language: 'sql',
        title: 'Point-in-time lookup on a Type 2 dimension',
        source: `SELECT f.order_id, d.plan
FROM fact_orders f
JOIN dim_customer d
  ON f.customer_id = d.customer_id
 AND f.order_date >= d.valid_from
 AND f.order_date <  COALESCE(d.valid_to, DATE '9999-12-31');`,
        highlight: [5, 6],
      },
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'update-region',
      metrics: { events: 3, versions: 3, current: 1, closed: 2 },
      callout: { kind: 'interview', text: '"Plan and region are Type 2 so reports keep history. Email is Type 1. Facts join on the surrogate key."' },
      title: 'Check yourself',
      body: 'Two questions. Pick before you look.',
      quiz: [
        {
          prompt: 'Joining facts to a Type 2 dimension on customer_id alone doubles revenue. Why?',
          choices: ['Nulls', 'Each customer has several versions, so each fact matches several rows', 'Time zones'],
          answer: 1,
          explain: 'Join on the surrogate key, or on the natural key plus the date range, so each fact finds one version.',
        },
        {
          prompt: 'A customer fixes a misspelled name. Type 1 or Type 2?',
          choices: ['Type 1', 'Type 2'],
          answer: 0,
          explain: 'A correction is not history anyone reports on. Overwrite it.',
        },
      ],
      progress: 1,
    },
  ],
}

export const modelingLessons: LessonModule[] = [
  core.oltpOlap,
  grain,
  star,
  core.starSnowflake,
  doubleCount,
  core.factTypes,
  core.surrogateKeys,
  scdTypes,
  core.pointInTime,
]
