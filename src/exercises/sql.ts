import type { Exercise, LessonId } from '../lessons/types'
import { r } from './py'

/** SQL track. Each runs in the browser against Postgres and is checked against expected rows. */

const ORDERS = `
CREATE TABLE orders (
  order_id   int PRIMARY KEY,
  customer_id int,
  region     text,
  status     text,          -- 'paid' | 'refunded' | 'cancelled'
  amount     numeric(10,2),
  coupon     text,          -- NULL when no coupon was used
  ordered_at date
);
INSERT INTO orders VALUES
 (1, 10, 'West', 'paid',      40.00, NULL,     '2026-01-03'),
 (2, 11, 'West', 'paid',      55.00, 'SPRING', '2026-01-04'),
 (3, 12, 'West', 'refunded',  55.00, NULL,     '2026-01-04'),
 (4, 10, 'East', 'paid',      30.00, 'VIP',    '2026-01-05'),
 (5, 13, 'East', 'paid',      70.00, NULL,     '2026-01-06'),
 (6, 13, 'East', 'paid',      20.00, NULL,     '2026-01-07'),
 (7, 14, 'North','paid',      90.00, 'SPRING', '2025-12-30'),
 (8, 14, 'North','cancelled', 15.00, NULL,     '2026-01-08'),
 (9, 15, 'West', 'paid',      25.00, NULL,     '2026-01-09');
`

const CUSTOMERS = `
CREATE TABLE customers (customer_id int PRIMARY KEY, name text, signup_date date);
INSERT INTO customers VALUES
 (10, 'Ana', '2025-11-01'), (11, 'Ben', '2025-12-01'), (12, 'Cy', '2025-12-15'),
 (13, 'Dee', '2026-01-01'), (14, 'Eli', '2025-10-10'), (15, 'Fay', '2026-01-02'),
 (16, 'Gus', '2026-01-05');
`

export const sqlExercises: Partial<Record<LessonId, Exercise>> = {
  'sql-query-order': {
    kind: 'sql',
    minutes: 8,
    prompt:
      'For orders placed in 2026, return each region with more than 2 paid orders, its number of paid orders and its paid revenue. Sort by revenue, highest first.',
    given: ['orders(order_id, customer_id, region, status, amount, coupon, ordered_at)'],
    rubric: [
      r(2, 'Filters rows (status and date) in WHERE, before grouping'),
      r(2, 'Filters groups (count > 2) in HAVING, not WHERE'),
      r(1, 'Uses a sargable date range rather than wrapping ordered_at in a function'),
      r(1, 'Explains why the SELECT alias works in ORDER BY but not in WHERE'),
      r(1, 'Returns the right columns and order'),
    ],
    sql: {
      setup: ORDERS,
      starter: `SELECT region
FROM orders
-- your filters, grouping and sort here
;`,
      expected: [
        { region: 'West', paid_orders: 3, revenue: 120 },
        { region: 'East', paid_orders: 3, revenue: 120 },
      ],
      ordered: false,
    },
    model: {
      language: 'sql',
      source: `SELECT region,
       COUNT(*)    AS paid_orders,
       SUM(amount) AS revenue
FROM orders
WHERE status = 'paid'
  AND ordered_at >= DATE '2026-01-01'
  AND ordered_at <  DATE '2027-01-01'
GROUP BY region
HAVING COUNT(*) > 2
ORDER BY revenue DESC;`,
      notes:
        'Logical order: FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY. WHERE removes North’s 2025 order and the refund before grouping; HAVING then drops North (1 paid order in 2026). ORDER BY runs after SELECT, so it can use the alias. West and East tie on 120, so ask whether a tie-breaker is needed.',
    },
  },

  'sql-null-logic': {
    kind: 'sql',
    minutes: 6,
    prompt:
      'Marketing wants to know how many orders did NOT use the SPRING coupon. Orders with no coupon at all must be counted too. Return one row: not_spring.',
    given: ['orders.coupon is NULL when no coupon was used'],
    rubric: [
      r(3, 'Counts NULL coupons, which coupon <> ’SPRING’ silently drops'),
      r(2, 'Uses IS DISTINCT FROM, or coupon IS NULL OR coupon <> ..., and says why'),
      r(1, 'Mentions three-valued logic: NULL <> x is NULL, and WHERE keeps only TRUE'),
    ],
    sql: {
      setup: ORDERS,
      starter: `SELECT COUNT(*) AS not_spring
FROM orders
WHERE coupon <> 'SPRING';   -- is this right?`,
      expected: [{ not_spring: 7 }],
    },
    model: {
      language: 'sql',
      source: `SELECT COUNT(*) AS not_spring
FROM orders
WHERE coupon IS DISTINCT FROM 'SPRING';`,
      notes: 'coupon <> ’SPRING’ is NULL for the six NULL-coupon rows, and WHERE keeps only TRUE, so the naive query returns 1 (only the VIP order). Nine orders minus the two SPRING orders is 7.',
    },
  },

  'sql-join-types': {
    kind: 'sql',
    minutes: 8,
    prompt:
      'List every customer with the number of orders they placed, including customers with none. Return customer_id, name, order_count, sorted by customer_id.',
    given: ['customers(customer_id, name, signup_date)', 'orders(order_id, customer_id, ...)'],
    rubric: [
      r(2, 'Uses LEFT JOIN from customers so customers with no orders stay'),
      r(2, 'Counts o.order_id, not *, so a customer with no orders gets 0, not 1'),
      r(1, 'Groups by the customer key (and name)'),
      r(1, 'Mentions the anti-join for "customers who never ordered"'),
    ],
    sql: {
      setup: ORDERS + CUSTOMERS,
      starter: `SELECT c.customer_id, c.name, COUNT(*) AS order_count
FROM customers c
JOIN orders o ON o.customer_id = c.customer_id
GROUP BY c.customer_id, c.name
ORDER BY c.customer_id;`,
      expected: [
        { customer_id: 10, name: 'Ana', order_count: 2 },
        { customer_id: 11, name: 'Ben', order_count: 1 },
        { customer_id: 12, name: 'Cy', order_count: 1 },
        { customer_id: 13, name: 'Dee', order_count: 2 },
        { customer_id: 14, name: 'Eli', order_count: 2 },
        { customer_id: 15, name: 'Fay', order_count: 1 },
        { customer_id: 16, name: 'Gus', order_count: 0 },
      ],
      ordered: true,
    },
    model: {
      language: 'sql',
      source: `SELECT c.customer_id, c.name, COUNT(o.order_id) AS order_count
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.customer_id
GROUP BY c.customer_id, c.name
ORDER BY c.customer_id;`,
      notes: 'The inner join drops Gus. COUNT(*) would count his single all-NULL row as 1; COUNT(o.order_id) counts 0. Customers who never ordered: the same LEFT JOIN with WHERE o.order_id IS NULL, or NOT EXISTS.',
    },
  },

  'sql-join-fanout': {
    kind: 'sql',
    minutes: 10,
    prompt:
      'Report, per region, the total order revenue (from orders.amount) and the total quantity of items sold (from order_items). Each order has several item rows. Return region, revenue, items.',
    given: ['orders(order_id, region, amount, ...)', 'order_items(order_id, sku, qty)'],
    rubric: [
      r(3, 'Spots that joining items to orders repeats amount once per item (fan-out)'),
      r(2, 'Aggregates items to one row per order before joining'),
      r(1, 'Keeps orders with no items (LEFT JOIN, COALESCE)'),
      r(1, 'Checks the answer: revenue matches SUM(amount) on orders alone'),
    ],
    sql: {
      setup:
        ORDERS +
        `
CREATE TABLE order_items (order_id int, sku text, qty int);
INSERT INTO order_items VALUES
 (1,'a',1),(1,'b',2),(2,'a',1),(4,'c',3),(4,'d',1),(4,'e',1),(5,'a',2),(7,'f',1),(7,'g',1);
`,
      starter: `SELECT o.region, SUM(o.amount) AS revenue, SUM(i.qty) AS items
FROM orders o
JOIN order_items i ON i.order_id = o.order_id
GROUP BY o.region;`,
      expected: [
        { region: 'West', revenue: 175, items: 4 },
        { region: 'East', revenue: 120, items: 7 },
        { region: 'North', revenue: 105, items: 2 },
      ],
    },
    model: {
      language: 'sql',
      source: `WITH items_per_order AS (
  SELECT order_id, SUM(qty) AS items
  FROM order_items
  GROUP BY order_id
)
SELECT o.region,
       SUM(o.amount)              AS revenue,
       COALESCE(SUM(i.items), 0)  AS items
FROM orders o
LEFT JOIN items_per_order i ON i.order_id = o.order_id
GROUP BY o.region;`,
      notes: 'Bring both sides to the same grain (one row per order) before joining. The starter counts order 4’s $30 three times and drops orders with no items.',
    },
  },

  'sql-window-vs-groupby': {
    kind: 'sql',
    minutes: 6,
    prompt:
      'For every paid order, show order_id, region, amount, the region’s paid total, and the order’s share of that total as a percentage rounded to 1 decimal. Keep one row per order.',
    rubric: [
      r(3, 'Uses SUM(...) OVER (PARTITION BY region) so every order row stays'),
      r(1, 'Filters to paid before the window, so the total is the paid total'),
      r(1, 'Avoids integer division and rounds at the end'),
      r(1, 'Can say the GROUP BY + join alternative and why the window is simpler'),
    ],
    sql: {
      setup: ORDERS,
      starter: `SELECT region, SUM(amount)
FROM orders
WHERE status = 'paid'
GROUP BY region;`,
      expected: [
        { order_id: 1, region: 'West', amount: 40, region_total: 120, pct: 33.3 },
        { order_id: 2, region: 'West', amount: 55, region_total: 120, pct: 45.8 },
        { order_id: 9, region: 'West', amount: 25, region_total: 120, pct: 20.8 },
        { order_id: 4, region: 'East', amount: 30, region_total: 120, pct: 25 },
        { order_id: 5, region: 'East', amount: 70, region_total: 120, pct: 58.3 },
        { order_id: 6, region: 'East', amount: 20, region_total: 120, pct: 16.7 },
        { order_id: 7, region: 'North', amount: 90, region_total: 90, pct: 100 },
      ],
    },
    model: {
      language: 'sql',
      source: `SELECT order_id, region, amount,
       SUM(amount) OVER (PARTITION BY region) AS region_total,
       ROUND(100.0 * amount / SUM(amount) OVER (PARTITION BY region), 1) AS pct
FROM orders
WHERE status = 'paid';`,
    },
  },

  'sql-case-pivot': {
    kind: 'sql',
    minutes: 8,
    prompt:
      'One row per region with paid_amount, refunded_amount and refund_rate (refunded / (paid + refunded), rounded to 2 decimals, 0 when there are none). Ignore cancelled orders.',
    rubric: [
      r(3, 'Uses conditional aggregation: SUM(CASE WHEN ... THEN amount ELSE 0 END) or FILTER'),
      r(2, 'Guards the division with NULLIF or a CASE'),
      r(1, 'One pass over the table, no self-joins'),
    ],
    sql: {
      setup: ORDERS,
      starter: `SELECT region, status, SUM(amount)
FROM orders
GROUP BY region, status;`,
      expected: [
        { region: 'West', paid_amount: 120, refunded_amount: 55, refund_rate: 0.31 },
        { region: 'East', paid_amount: 120, refunded_amount: 0, refund_rate: 0 },
        { region: 'North', paid_amount: 90, refunded_amount: 0, refund_rate: 0 },
      ],
    },
    model: {
      language: 'sql',
      source: `SELECT region,
       SUM(amount) FILTER (WHERE status = 'paid')     AS paid_amount,
       COALESCE(SUM(amount) FILTER (WHERE status = 'refunded'), 0) AS refunded_amount,
       COALESCE(ROUND(
         SUM(amount) FILTER (WHERE status = 'refunded')
         / NULLIF(SUM(amount) FILTER (WHERE status IN ('paid', 'refunded')), 0), 2), 0) AS refund_rate
FROM orders
WHERE status <> 'cancelled'
GROUP BY region;`,
      notes: 'FILTER is Postgres; SUM(CASE WHEN status = ’refunded’ THEN amount ELSE 0 END) works everywhere.',
    },
  },

  'sql-ranking-ties': {
    kind: 'sql',
    minutes: 8,
    prompt:
      'Return employees whose salary is among the top 2 distinct salaries in their department. Ties both count. Return dept, name, salary, rnk.',
    given: ['employees(emp_id, name, dept, salary)'],
    rubric: [
      r(3, 'Picks DENSE_RANK because "top 2 distinct salaries" keeps ties without gaps'),
      r(2, 'Filters on the rank in an outer query or QUALIFY, not in WHERE of the same SELECT'),
      r(1, 'Partitions by department and orders by salary descending'),
      r(1, 'Explains what ROW_NUMBER and RANK would return instead'),
    ],
    sql: {
      setup: `
CREATE TABLE employees (emp_id int, name text, dept text, salary int);
INSERT INTO employees VALUES
 (1,'Ann','Data',150),(2,'Bo','Data',150),(3,'Cal','Data',140),(4,'Dot','Data',120),
 (5,'Ed','Web',130),(6,'Flo','Web',110),(7,'Gil','Web',110),(8,'Hal','Web',90);
`,
      starter: `SELECT dept, name, salary,
       ROW_NUMBER() OVER (PARTITION BY dept ORDER BY salary DESC) AS rnk
FROM employees;`,
      expected: [
        { dept: 'Data', name: 'Ann', salary: 150, rnk: 1 },
        { dept: 'Data', name: 'Bo', salary: 150, rnk: 1 },
        { dept: 'Data', name: 'Cal', salary: 140, rnk: 2 },
        { dept: 'Web', name: 'Ed', salary: 130, rnk: 1 },
        { dept: 'Web', name: 'Flo', salary: 110, rnk: 2 },
        { dept: 'Web', name: 'Gil', salary: 110, rnk: 2 },
      ],
    },
    model: {
      language: 'sql',
      source: `SELECT dept, name, salary, rnk
FROM (
  SELECT dept, name, salary,
         DENSE_RANK() OVER (PARTITION BY dept ORDER BY salary DESC) AS rnk
  FROM employees
) ranked
WHERE rnk <= 2;`,
      notes: 'RANK would skip to 3 after the Data tie and drop Cal; ROW_NUMBER would drop Bo or Ann arbitrarily.',
    },
  },

  'sql-top-n': {
    kind: 'sql',
    minutes: 8,
    prompt:
      'Top 2 products by revenue in each category. Exactly two per category: break revenue ties by the lower product_id. Return category, product_id, revenue.',
    given: ['sales(product_id, category, revenue)'],
    rubric: [
      r(3, 'Uses ROW_NUMBER for exactly N rows, with a deterministic tie-breaker'),
      r(2, 'Filters in an outer query (or QUALIFY)'),
      r(1, 'Asks how ties should behave before choosing the function'),
    ],
    sql: {
      setup: `
CREATE TABLE sales (product_id int, category text, revenue int);
INSERT INTO sales VALUES
 (1,'books',500),(2,'books',700),(3,'books',700),(4,'books',100),
 (5,'games',900),(6,'games',300),(7,'games',300);
`,
      starter: `SELECT category, product_id, revenue
FROM sales
ORDER BY revenue DESC
LIMIT 2;`,
      expected: [
        { category: 'books', product_id: 2, revenue: 700 },
        { category: 'books', product_id: 3, revenue: 700 },
        { category: 'games', product_id: 5, revenue: 900 },
        { category: 'games', product_id: 6, revenue: 300 },
      ],
    },
    model: {
      language: 'sql',
      source: `SELECT category, product_id, revenue
FROM (
  SELECT *, ROW_NUMBER() OVER (
           PARTITION BY category ORDER BY revenue DESC, product_id) AS rn
  FROM sales
) t
WHERE rn <= 2;`,
    },
  },

  'sql-dedupe-latest': {
    kind: 'sql',
    minutes: 8,
    prompt:
      'user_updates has several rows per user. Return the latest row per user (by updated_at; if two rows share the timestamp, the higher update_id wins). Return user_id, email, updated_at.',
    given: ['user_updates(update_id, user_id, email, updated_at)'],
    rubric: [
      r(3, 'ROW_NUMBER partitioned by user, ordered by updated_at DESC then update_id DESC'),
      r(2, 'Keeps rn = 1 in an outer query, QUALIFY, or uses DISTINCT ON correctly'),
      r(1, 'Mentions why MAX(updated_at) + join can return two rows on a tie'),
    ],
    sql: {
      setup: `
CREATE TABLE user_updates (update_id int, user_id int, email text, updated_at timestamp);
INSERT INTO user_updates VALUES
 (1, 1, 'a@old.com', '2026-01-01 10:00'), (2, 1, 'a@new.com', '2026-01-03 09:00'),
 (3, 2, 'b@x.com',   '2026-01-02 08:00'), (4, 2, 'b@y.com',   '2026-01-02 08:00'),
 (5, 3, 'c@x.com',   '2026-01-05 12:00');
`,
      starter: `SELECT user_id, email, MAX(updated_at) AS updated_at
FROM user_updates
GROUP BY user_id, email;`,
      expected: [
        { user_id: 1, email: 'a@new.com', updated_at: '2026-01-03 09:00:00' },
        { user_id: 2, email: 'b@y.com', updated_at: '2026-01-02 08:00:00' },
        { user_id: 3, email: 'c@x.com', updated_at: '2026-01-05 12:00:00' },
      ],
    },
    model: {
      language: 'sql',
      source: `SELECT user_id, email, updated_at
FROM (
  SELECT *, ROW_NUMBER() OVER (
           PARTITION BY user_id ORDER BY updated_at DESC, update_id DESC) AS rn
  FROM user_updates
) t
WHERE rn = 1;`,
      notes: 'In Snowflake, BigQuery or Databricks: QUALIFY ROW_NUMBER() OVER (...) = 1. In Postgres: DISTINCT ON (user_id) ... ORDER BY user_id, updated_at DESC, update_id DESC.',
    },
  },

  'sql-lag-lead': {
    kind: 'sql',
    minutes: 7,
    prompt:
      'For each store and day, show revenue, the previous day’s revenue for that store, and the change. The first day of each store has NULL for both. Return store, day, revenue, prev_revenue, change.',
    given: ['daily_revenue(store, day, revenue), one row per store per day, no gaps'],
    rubric: [
      r(3, 'LAG(revenue) OVER (PARTITION BY store ORDER BY day)'),
      r(1, 'Leaves the first day NULL instead of 0, and says why'),
      r(2, 'Asks what to do if days are missing (date spine) since LAG takes the previous row, not the previous day'),
    ],
    sql: {
      setup: `
CREATE TABLE daily_revenue (store text, day date, revenue int);
INSERT INTO daily_revenue VALUES
 ('A','2026-02-01',100),('A','2026-02-02',130),('A','2026-02-03',90),
 ('B','2026-02-01',50),('B','2026-02-02',80);
`,
      starter: `SELECT store, day, revenue
FROM daily_revenue
ORDER BY store, day;`,
      expected: [
        { store: 'A', day: '2026-02-01', revenue: 100, prev_revenue: null, change: null },
        { store: 'A', day: '2026-02-02', revenue: 130, prev_revenue: 100, change: 30 },
        { store: 'A', day: '2026-02-03', revenue: 90, prev_revenue: 130, change: -40 },
        { store: 'B', day: '2026-02-01', revenue: 50, prev_revenue: null, change: null },
        { store: 'B', day: '2026-02-02', revenue: 80, prev_revenue: 50, change: 30 },
      ],
    },
    model: {
      language: 'sql',
      source: `SELECT store, day, revenue,
       LAG(revenue) OVER w           AS prev_revenue,
       revenue - LAG(revenue) OVER w AS change
FROM daily_revenue
WINDOW w AS (PARTITION BY store ORDER BY day);`,
    },
  },

  'sql-running-totals': {
    kind: 'sql',
    minutes: 8,
    prompt:
      'For each user’s purchases in date order, return the running total of amount and the average of the current and two previous purchases (rounded to 2 decimals). Return user_id, day, amount, running_total, avg_last_3.',
    given: ['purchases(user_id, day, amount), at most one purchase per user per day'],
    rubric: [
      r(2, 'Running total with SUM() OVER (PARTITION BY user ORDER BY day)'),
      r(2, 'Moving average with ROWS BETWEEN 2 PRECEDING AND CURRENT ROW'),
      r(2, 'Explains ROWS versus RANGE, and what the default frame does with duplicate days'),
    ],
    sql: {
      setup: `
CREATE TABLE purchases (user_id int, day date, amount int);
INSERT INTO purchases VALUES
 (1,'2026-03-01',10),(1,'2026-03-02',20),(1,'2026-03-04',30),(1,'2026-03-05',40),
 (2,'2026-03-01',5),(2,'2026-03-03',15);
`,
      starter: `SELECT user_id, day, amount
FROM purchases;`,
      expected: [
        { user_id: 1, day: '2026-03-01', amount: 10, running_total: 10, avg_last_3: 10 },
        { user_id: 1, day: '2026-03-02', amount: 20, running_total: 30, avg_last_3: 15 },
        { user_id: 1, day: '2026-03-04', amount: 30, running_total: 60, avg_last_3: 20 },
        { user_id: 1, day: '2026-03-05', amount: 40, running_total: 100, avg_last_3: 30 },
        { user_id: 2, day: '2026-03-01', amount: 5, running_total: 5, avg_last_3: 5 },
        { user_id: 2, day: '2026-03-03', amount: 15, running_total: 20, avg_last_3: 10 },
      ],
    },
    model: {
      language: 'sql',
      source: `SELECT user_id, day, amount,
       SUM(amount) OVER (PARTITION BY user_id ORDER BY day
                         ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS running_total,
       ROUND(AVG(amount) OVER (PARTITION BY user_id ORDER BY day
                         ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 2)       AS avg_last_3
FROM purchases;`,
      notes: 'With ORDER BY and no frame the default is RANGE UNBOUNDED PRECEDING, which lumps rows with the same day together. ROWS counts physical rows. A "last 7 days" average needs RANGE with an interval, or a date spine.',
    },
  },

  'sql-gaps-islands': {
    kind: 'sql',
    minutes: 12,
    prompt:
      'Find every login streak of 3 or more consecutive days. Return user_id, streak_start, streak_end, days. A user may log in more than once a day.',
    given: ['logins(user_id, login_at timestamp)'],
    rubric: [
      r(2, 'Reduces to one row per user per day first (DISTINCT on the date)'),
      r(3, 'Groups a streak by day minus ROW_NUMBER (the island key)'),
      r(1, 'Filters to streaks of 3 or more with HAVING'),
      r(1, 'Explains why the difference is constant inside a streak'),
    ],
    sql: {
      setup: `
CREATE TABLE logins (user_id int, login_at timestamp);
INSERT INTO logins VALUES
 (7,'2026-04-01 08:00'),(7,'2026-04-01 21:00'),(7,'2026-04-02 09:00'),(7,'2026-04-03 10:00'),
 (7,'2026-04-05 10:00'),(7,'2026-04-06 10:00'),
 (8,'2026-04-01 10:00'),(8,'2026-04-02 10:00'),(8,'2026-04-03 10:00'),(8,'2026-04-04 10:00'),
 (9,'2026-04-01 10:00'),(9,'2026-04-03 10:00');
`,
      starter: `SELECT user_id, login_at::date AS day
FROM logins
ORDER BY user_id, day;`,
      expected: [
        { user_id: 7, streak_start: '2026-04-01', streak_end: '2026-04-03', days: 3 },
        { user_id: 8, streak_start: '2026-04-01', streak_end: '2026-04-04', days: 4 },
      ],
    },
    model: {
      language: 'sql',
      source: `WITH days AS (
  SELECT DISTINCT user_id, login_at::date AS day
  FROM logins
),
islands AS (
  SELECT user_id, day,
         day - (ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY day))::int AS grp
  FROM days
)
SELECT user_id, MIN(day) AS streak_start, MAX(day) AS streak_end, COUNT(*) AS days
FROM islands
GROUP BY user_id, grp
HAVING COUNT(*) >= 3
ORDER BY user_id, streak_start;`,
      notes: 'Inside a streak, day and row number both go up by 1, so day minus row number is constant. A gap breaks it. Deduping to days first matters: two logins on April 1 would otherwise shift the row numbers.',
    },
  },
}
