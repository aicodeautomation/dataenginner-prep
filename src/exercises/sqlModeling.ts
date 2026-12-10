import type { Exercise, LessonId } from '../lessons/types'
import { r } from './py'

/** Runnable SQL exercises for the data modeling lessons. */
export const sqlModelingExercises: Partial<Record<LessonId, Exercise>> = {
  'model-grain': {
    kind: 'sql',
    minutes: 8,
    prompt:
      'fact_order_lines is declared at the grain of one row per order line (order_id, line_no). A dashboard total looks too high. Write the test query that returns every key that breaks the grain, with how many rows it has.',
    given: ['fact_order_lines(order_id, line_no, sku, amount)', 'declared grain: one row per (order_id, line_no)'],
    rubric: [
      r(3, 'Groups by the full declared grain, both columns, not order_id alone'),
      r(2, 'Returns only keys with more than one row (HAVING COUNT(*) > 1)'),
      r(2, 'Says this query belongs in the pipeline as a uniqueness test that fails the load'),
      r(1, 'Names the likely cause: a join or a retried load that fanned rows out'),
    ],
    sql: {
      setup: `
CREATE TABLE fact_order_lines (order_id int, line_no int, sku text, amount int);
INSERT INTO fact_order_lines VALUES
 (1,1,'A',10),(1,2,'B',20),(2,1,'A',10),(2,1,'A',10),(3,1,'C',5),(3,2,'D',5),(3,2,'D',5),(3,2,'D',5);
`,
      starter: `SELECT order_id, COUNT(*) AS n
FROM fact_order_lines
GROUP BY order_id
HAVING COUNT(*) > 1;`,
      expected: [
        { order_id: 2, line_no: 1, n: 2 },
        { order_id: 3, line_no: 2, n: 3 },
      ],
    },
    model: {
      language: 'sql',
      source: `SELECT order_id, line_no, COUNT(*) AS n
FROM fact_order_lines
GROUP BY order_id, line_no
HAVING COUNT(*) > 1;`,
      notes:
        'The starter groups by order_id only, so every multi-line order looks like a violation. Grain is the full key. In dbt this is a unique test on the combination of columns.',
    },
  },

  'model-star': {
    kind: 'sql',
    minutes: 10,
    prompt:
      'Using the star schema, return revenue by month and product category for 2026, one row per month and category, ordered by month then category.',
    given: [
      'fact_sales(date_key, product_key, amount)',
      'dim_date(date_key, full_date, month) where month is like 2026-01',
      'dim_product(product_key, product_id, category)',
    ],
    rubric: [
      r(3, 'Joins the fact to each dimension on its surrogate key'),
      r(2, 'Filters on the date dimension, not on the fact'),
      r(2, 'Groups by both month and category and orders the result'),
      r(1, 'Explains why this is the query shape a star schema is built for: one hop from fact to each dimension'),
    ],
    sql: {
      setup: `
CREATE TABLE dim_date (date_key int, full_date date, month text);
INSERT INTO dim_date VALUES (20251231,'2025-12-31','2025-12'),(20260105,'2026-01-05','2026-01'),(20260120,'2026-01-20','2026-01'),(20260203,'2026-02-03','2026-02');
CREATE TABLE dim_product (product_key int, product_id text, category text);
INSERT INTO dim_product VALUES (1,'P-1','Books'),(2,'P-2','Games'),(3,'P-3','Books');
CREATE TABLE fact_sales (date_key int, product_key int, amount int);
INSERT INTO fact_sales VALUES
 (20251231,1,99),(20260105,1,10),(20260105,2,40),(20260120,3,15),(20260203,2,25),(20260203,1,5);
`,
      starter: `SELECT p.category, SUM(f.amount) AS revenue
FROM fact_sales f
JOIN dim_product p ON p.product_key = f.product_key
GROUP BY p.category;`,
      expected: [
        { month: '2026-01', category: 'Books', revenue: 25 },
        { month: '2026-01', category: 'Games', revenue: 40 },
        { month: '2026-02', category: 'Books', revenue: 5 },
        { month: '2026-02', category: 'Games', revenue: 25 },
      ],
      ordered: true,
    },
    model: {
      language: 'sql',
      source: `SELECT d.month, p.category, SUM(f.amount) AS revenue
FROM fact_sales f
JOIN dim_date d ON d.date_key = f.date_key
JOIN dim_product p ON p.product_key = f.product_key
WHERE d.full_date >= DATE '2026-01-01' AND d.full_date < DATE '2027-01-01'
GROUP BY d.month, p.category
ORDER BY d.month, p.category;`,
      notes: 'Every filter and label comes from a dimension; the fact only holds keys and measures.',
    },
  },

  'model-fact-types': {
    kind: 'sql',
    minutes: 15,
    prompt:
      'Build a periodic snapshot from a transaction fact: the end-of-day balance of every account for every day from 2026-01-01 to 2026-01-04, including days with no transactions.',
    given: ['fact_transactions(account_id, txn_date, amount)', 'balances start at 0'],
    rubric: [
      r(3, 'Generates the full calendar (generate_series or a date dimension) crossed with accounts'),
      r(3, 'Carries the balance forward with a running sum, so quiet days keep the last balance'),
      r(1, 'Names the three fact types: transaction, periodic snapshot, accumulating snapshot'),
      r(1, 'Explains why balance is semi-additive: sum across accounts, not across days'),
    ],
    sql: {
      setup: `
CREATE TABLE fact_transactions (account_id text, txn_date date, amount int);
INSERT INTO fact_transactions VALUES
 ('A','2026-01-01',100),('A','2026-01-03',-30),('A','2026-01-03',10),('B','2026-01-02',50);
`,
      starter: `SELECT account_id, txn_date AS day,
       SUM(amount) OVER (PARTITION BY account_id ORDER BY txn_date) AS balance
FROM fact_transactions;`,
      expected: [
        { account_id: 'A', day: '2026-01-01', balance: 100 },
        { account_id: 'A', day: '2026-01-02', balance: 100 },
        { account_id: 'A', day: '2026-01-03', balance: 80 },
        { account_id: 'A', day: '2026-01-04', balance: 80 },
        { account_id: 'B', day: '2026-01-01', balance: 0 },
        { account_id: 'B', day: '2026-01-02', balance: 50 },
        { account_id: 'B', day: '2026-01-03', balance: 50 },
        { account_id: 'B', day: '2026-01-04', balance: 50 },
      ],
    },
    model: {
      language: 'sql',
      source: `WITH days AS (
  SELECT d::date AS day FROM generate_series(DATE '2026-01-01', DATE '2026-01-04', INTERVAL '1 day') AS d
), accounts AS (
  SELECT DISTINCT account_id FROM fact_transactions
), daily AS (
  SELECT account_id, txn_date, SUM(amount) AS net FROM fact_transactions GROUP BY account_id, txn_date
)
SELECT a.account_id, d.day,
       SUM(COALESCE(x.net, 0)) OVER (PARTITION BY a.account_id ORDER BY d.day) AS balance
FROM accounts a
CROSS JOIN days d
LEFT JOIN daily x ON x.account_id = a.account_id AND x.txn_date = d.day;`,
      notes:
        'The starter returns one row per transaction, with two rows for A on 2026-01-03 and none on quiet days. A snapshot has one row per account per day, always.',
    },
  },

  'model-surrogate-keys': {
    kind: 'sql',
    minutes: 10,
    prompt:
      'Load staged orders into the fact table. Look up the product surrogate key for each order. An order whose product is not in the dimension yet must still load, pointing at the unknown member (-1).',
    given: ['stg_orders(order_id, product_id, amount)', 'dim_product(product_sk, product_id, name) with an unknown row product_sk = -1'],
    rubric: [
      r(3, 'LEFT JOIN to the dimension on the natural key so no order is dropped'),
      r(2, 'COALESCE the missing key to -1, the unknown member'),
      r(2, 'Explains why surrogate keys: SCD2 history, source key changes, and joins on small integers'),
      r(1, 'Mentions fixing late-arriving dimensions later (re-keying or an inferred member)'),
    ],
    sql: {
      setup: `
CREATE TABLE dim_product (product_sk int, product_id text, name text);
INSERT INTO dim_product VALUES (-1,'n/a','Unknown'),(10,'P-1','Desk'),(11,'P-2','Lamp');
CREATE TABLE stg_orders (order_id int, product_id text, amount int);
INSERT INTO stg_orders VALUES (1,'P-1',200),(2,'P-9',35),(3,'P-2',40);
`,
      starter: `SELECT o.order_id, d.product_sk, o.amount
FROM stg_orders o
JOIN dim_product d ON d.product_id = o.product_id;`,
      expected: [
        { order_id: 1, product_sk: 10, amount: 200 },
        { order_id: 2, product_sk: -1, amount: 35 },
        { order_id: 3, product_sk: 11, amount: 40 },
      ],
    },
    model: {
      language: 'sql',
      source: `SELECT o.order_id, COALESCE(d.product_sk, -1) AS product_sk, o.amount
FROM stg_orders o
LEFT JOIN dim_product d ON d.product_id = o.product_id;`,
      notes: 'An inner join silently drops order 2 and revenue goes missing. The unknown member keeps totals right and makes the gap visible.',
    },
  },
}
