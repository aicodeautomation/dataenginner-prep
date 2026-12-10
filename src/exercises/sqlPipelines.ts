import type { Exercise, LessonId } from '../lessons/types'
import { r } from './py'

/** SQL exercises outside the SQL track: modeling, pipelines, quality and features. All run in the browser. */

const CUSTOMER_LOG = `
CREATE TABLE customer_changes (customer_id int, city text, changed_at date);
INSERT INTO customer_changes VALUES
 (1,'Austin','2025-01-01'),(1,'Denver','2025-06-01'),(1,'Boston','2026-02-01'),
 (2,'Paris','2025-03-01');
`

const DIM_SCD2 = `
CREATE TABLE dim_customer (customer_sk int, customer_id int, city text, valid_from date, valid_to date);
INSERT INTO dim_customer VALUES
 (101, 1, 'Austin', '2025-01-01', '2025-06-01'),
 (102, 1, 'Denver', '2025-06-01', '2026-02-01'),
 (103, 1, 'Boston', '2026-02-01', '9999-12-31'),
 (201, 2, 'Paris',  '2025-03-01', '9999-12-31');
CREATE TABLE fact_orders (order_id int, customer_id int, order_date date, amount int);
INSERT INTO fact_orders VALUES
 (1, 1, '2025-02-10', 100), (2, 1, '2025-06-01', 50), (3, 1, '2026-03-05', 70), (4, 2, '2025-04-01', 30);
`

export const sqlPipelineExercises: Partial<Record<LessonId, Exercise>> = {
  'model-double-count': {
    kind: 'sql',
    minutes: 10,
    prompt:
      'Finance wants revenue and shipment count per order. fact_order_lines is one row per order line; fact_shipments is one row per shipment. Return order_id, revenue, shipments without double counting.',
    given: ['fact_order_lines(order_id, line_no, amount)', 'fact_shipments(order_id, shipment_id)'],
    rubric: [
      r(3, 'Names the two grains and why joining them multiplies rows'),
      r(2, 'Aggregates each fact to the order grain before joining (drill-across)'),
      r(1, 'Keeps orders with no shipment (LEFT JOIN, COALESCE to 0)'),
      r(1, 'Mentions a conformed key (order_id) as what makes the drill-across valid'),
    ],
    sql: {
      setup: `
CREATE TABLE fact_order_lines (order_id int, line_no int, amount int);
INSERT INTO fact_order_lines VALUES (1,1,20),(1,2,30),(2,1,40),(3,1,10),(3,2,10),(3,3,10);
CREATE TABLE fact_shipments (order_id int, shipment_id text);
INSERT INTO fact_shipments VALUES (1,'s1'),(1,'s2'),(2,'s3');
`,
      starter: `SELECT l.order_id, SUM(l.amount) AS revenue, COUNT(s.shipment_id) AS shipments
FROM fact_order_lines l
LEFT JOIN fact_shipments s ON s.order_id = l.order_id
GROUP BY l.order_id;`,
      expected: [
        { order_id: 1, revenue: 50, shipments: 2 },
        { order_id: 2, revenue: 40, shipments: 1 },
        { order_id: 3, revenue: 30, shipments: 0 },
      ],
    },
    model: {
      language: 'sql',
      source: `WITH rev AS (
  SELECT order_id, SUM(amount) AS revenue FROM fact_order_lines GROUP BY order_id
), shp AS (
  SELECT order_id, COUNT(*) AS shipments FROM fact_shipments GROUP BY order_id
)
SELECT rev.order_id, rev.revenue, COALESCE(shp.shipments, 0) AS shipments
FROM rev
LEFT JOIN shp USING (order_id);`,
      notes: 'Order 1 has 2 lines and 2 shipments: the naive join makes 4 rows, so revenue doubles to 100 and shipments count 4.',
    },
  },

  'model-scd-types': {
    kind: 'sql',
    minutes: 12,
    prompt:
      'Build a Type 2 customer dimension from a change log. One row per version with customer_id, city, valid_from, valid_to (exclusive; 9999-12-31 for the current row) and is_current.',
    given: ['customer_changes(customer_id, city, changed_at): one row per change'],
    rubric: [
      r(3, 'Uses LEAD(changed_at) over each customer to close a version where the next opens'),
      r(2, 'Uses a far-future date (or NULL) for the open row, consistently, and sets is_current'),
      r(1, 'Explains half-open intervals: valid_from <= d < valid_to, so no date falls in two versions'),
      r(1, 'Contrasts with Type 1, which would overwrite the city and lose history'),
    ],
    sql: {
      setup: CUSTOMER_LOG,
      starter: `SELECT customer_id, city, changed_at AS valid_from
FROM customer_changes;`,
      expected: [
        { customer_id: 1, city: 'Austin', valid_from: '2025-01-01', valid_to: '2025-06-01', is_current: 'false' },
        { customer_id: 1, city: 'Denver', valid_from: '2025-06-01', valid_to: '2026-02-01', is_current: 'false' },
        { customer_id: 1, city: 'Boston', valid_from: '2026-02-01', valid_to: '9999-12-31', is_current: 'true' },
        { customer_id: 2, city: 'Paris', valid_from: '2025-03-01', valid_to: '9999-12-31', is_current: 'true' },
      ],
    },
    model: {
      language: 'sql',
      source: `SELECT customer_id, city,
       changed_at AS valid_from,
       COALESCE(LEAD(changed_at) OVER w, DATE '9999-12-31') AS valid_to,
       LEAD(changed_at) OVER w IS NULL                     AS is_current
FROM customer_changes
WINDOW w AS (PARTITION BY customer_id ORDER BY changed_at);`,
    },
  },

  'model-point-in-time': {
    kind: 'sql',
    minutes: 8,
    prompt:
      'Attach to each order the customer’s city as it was on the order date, using the Type 2 dimension. Return order_id, customer_sk, city.',
    given: ['dim_customer(customer_sk, customer_id, city, valid_from, valid_to) with valid_to exclusive', 'fact_orders(order_id, customer_id, order_date, amount)'],
    rubric: [
      r(3, 'Joins on the business key and valid_from <= order_date < valid_to'),
      r(2, 'Uses a half-open interval so an order on a change date matches exactly one version'),
      r(1, 'Notes the alternative: store customer_sk on the fact at load time'),
    ],
    sql: {
      setup: DIM_SCD2,
      starter: `SELECT o.order_id, d.customer_sk, d.city
FROM fact_orders o
JOIN dim_customer d ON d.customer_id = o.customer_id;`,
      expected: [
        { order_id: 1, customer_sk: 101, city: 'Austin' },
        { order_id: 2, customer_sk: 102, city: 'Denver' },
        { order_id: 3, customer_sk: 103, city: 'Boston' },
        { order_id: 4, customer_sk: 201, city: 'Paris' },
      ],
    },
    model: {
      language: 'sql',
      source: `SELECT o.order_id, d.customer_sk, d.city
FROM fact_orders o
JOIN dim_customer d
  ON d.customer_id = o.customer_id
 AND o.order_date >= d.valid_from
 AND o.order_date <  d.valid_to;`,
      notes: 'Order 2 falls on 2025-06-01, the change date. With <= on both ends it would match Austin and Denver.',
    },
  },

  'pipe-incremental': {
    kind: 'sql',
    minutes: 8,
    prompt:
      'An incremental job stored its high-water mark in etl_state. Return the source rows the next run must load. Rows can commit up to 10 minutes after their updated_at, so re-read a 10-minute overlap and rely on an idempotent MERGE downstream. Return id, updated_at ordered by updated_at.',
    given: ['source_orders(id, updated_at)', "etl_state(job, watermark): one row, job = 'orders'"],
    rubric: [
      r(3, 'Filters updated_at > watermark minus the lookback, not just > watermark'),
      r(2, 'Explains why late-committing rows are missed without the overlap'),
      r(1, 'Says the target write must be idempotent because the overlap re-reads rows'),
      r(1, 'Advances the watermark to the max updated_at actually loaded, after success'),
    ],
    sql: {
      setup: `
CREATE TABLE source_orders (id int, updated_at timestamp);
INSERT INTO source_orders VALUES
 (1,'2026-05-01 09:40'),(2,'2026-05-01 09:55'),(3,'2026-05-01 10:02'),(4,'2026-05-01 10:20'),(5,'2026-05-01 08:00');
CREATE TABLE etl_state (job text, watermark timestamp);
INSERT INTO etl_state VALUES ('orders','2026-05-01 10:00');
`,
      starter: `SELECT id, updated_at
FROM source_orders
WHERE updated_at > (SELECT watermark FROM etl_state WHERE job = 'orders')
ORDER BY updated_at;`,
      expected: [
        { id: 2, updated_at: '2026-05-01 09:55:00' },
        { id: 3, updated_at: '2026-05-01 10:02:00' },
        { id: 4, updated_at: '2026-05-01 10:20:00' },
      ],
      ordered: true,
    },
    model: {
      language: 'sql',
      source: `SELECT id, updated_at
FROM source_orders
WHERE updated_at > (SELECT watermark - interval '10 minutes'
                    FROM etl_state WHERE job = 'orders')
ORDER BY updated_at;`,
      notes: 'Row 2 (09:55) may have committed after the last run read up to 10:00. The overlap re-reads it; the MERGE makes the re-read harmless.',
    },
  },

  'pipe-idempotency': {
    kind: 'sql',
    minutes: 10,
    prompt:
      'Load staging_orders into orders_target so the statement can be retried safely: running it twice must leave the same table. Existing orders are updated, new ones inserted. End with SELECT * FROM orders_target ORDER BY order_id.',
    given: ['orders_target(order_id primary key, status, amount)', 'staging_orders(order_id, status, amount): today’s batch'],
    rubric: [
      r(3, 'Uses MERGE (or INSERT ... ON CONFLICT DO UPDATE) keyed on order_id, not a plain INSERT'),
      r(2, 'States why append is not idempotent: a retry duplicates rows'),
      r(1, 'Mentions partition overwrite as the alternative for whole-partition loads'),
      r(1, 'Dedupes staging if it can hold two rows for one key'),
    ],
    sql: {
      setup: `
CREATE TABLE orders_target (order_id int PRIMARY KEY, status text, amount int);
INSERT INTO orders_target VALUES (1,'paid',10),(2,'paid',20);
CREATE TABLE staging_orders (order_id int, status text, amount int);
INSERT INTO staging_orders VALUES (2,'refunded',20),(3,'paid',30);
CREATE TABLE orders_log (order_id int, status text, amount int);
`,
      repeat: 2,
      starter: `INSERT INTO orders_log SELECT * FROM staging_orders;  -- append: what happens on a retry?
SELECT * FROM orders_log ORDER BY order_id;`,
      expected: [
        { order_id: 1, status: 'paid', amount: 10 },
        { order_id: 2, status: 'refunded', amount: 20 },
        { order_id: 3, status: 'paid', amount: 30 },
      ],
      ordered: true,
    },
    model: {
      language: 'sql',
      source: `MERGE INTO orders_target t
USING staging_orders s ON t.order_id = s.order_id
WHEN MATCHED THEN UPDATE SET status = s.status, amount = s.amount
WHEN NOT MATCHED THEN INSERT (order_id, status, amount) VALUES (s.order_id, s.status, s.amount);

SELECT * FROM orders_target ORDER BY order_id;`,
      notes: 'The checker runs your statements twice. MERGE gives the same three rows both times; an append doubles them.',
    },
  },

  'pipe-backfills': {
    kind: 'sql',
    minutes: 10,
    prompt:
      'daily_revenue has wrong numbers for 2026-06-02 and 2026-06-03. Recompute those two days from orders so the fix can be rerun safely, and leave other days untouched. End with SELECT * FROM daily_revenue ORDER BY day.',
    given: ['orders(order_id, day, amount)', 'daily_revenue(day, revenue): one row per day'],
    rubric: [
      r(3, 'Replaces exactly the affected partitions: delete then insert (in one transaction) or MERGE by day'),
      r(2, 'Is idempotent: a rerun gives the same table'),
      r(1, 'Does not touch days outside the backfill range'),
      r(1, 'Mentions running a long backfill in chunks and checking totals before and after'),
    ],
    sql: {
      setup: `
CREATE TABLE orders (order_id int, day date, amount int);
INSERT INTO orders VALUES (1,'2026-06-01',10),(2,'2026-06-02',20),(3,'2026-06-02',5),(4,'2026-06-03',40),(5,'2026-06-04',7);
CREATE TABLE daily_revenue (day date PRIMARY KEY, revenue int);
INSERT INTO daily_revenue VALUES ('2026-06-01',10),('2026-06-02',999),('2026-06-03',0),('2026-06-04',7);
`,
      repeat: 2,
      starter: `UPDATE daily_revenue SET revenue = revenue + 1 WHERE day = '2026-06-02';
SELECT * FROM daily_revenue ORDER BY day;`,
      expected: [
        { day: '2026-06-01', revenue: 10 },
        { day: '2026-06-02', revenue: 25 },
        { day: '2026-06-03', revenue: 40 },
        { day: '2026-06-04', revenue: 7 },
      ],
      ordered: true,
    },
    model: {
      language: 'sql',
      source: `BEGIN;
DELETE FROM daily_revenue WHERE day BETWEEN '2026-06-02' AND '2026-06-03';
INSERT INTO daily_revenue (day, revenue)
SELECT day, SUM(amount) FROM orders
WHERE day BETWEEN '2026-06-02' AND '2026-06-03'
GROUP BY day;
COMMIT;

SELECT * FROM daily_revenue ORDER BY day;`,
      notes: 'Delete and insert per partition inside one transaction is the warehouse version of partition overwrite. In Spark: dynamic partition overwrite; in Iceberg or Delta: replaceWhere or MERGE.',
    },
  },

  'cdc-basics': {
    kind: 'sql',
    minutes: 12,
    prompt:
      'Apply a batch of CDC events to customers. The batch can hold several events per key; only the latest (highest lsn) counts. op is I, U or D. The statement will be retried, so it must be idempotent. End with SELECT * FROM customers ORDER BY id.',
    given: ['customers(id primary key, email)', 'cdc_batch(lsn, op, id, email)'],
    rubric: [
      r(3, 'Reduces the batch to the latest event per key before merging'),
      r(2, 'One MERGE with matched-delete, matched-update and not-matched-insert branches'),
      r(1, 'Ignores a delete for a key that is not in the target'),
      r(1, 'Mentions ordering by log sequence number, not by arrival time'),
    ],
    sql: {
      setup: `
CREATE TABLE customers (id int PRIMARY KEY, email text);
INSERT INTO customers VALUES (1,'a@x.com'),(2,'b@x.com'),(3,'c@x.com');
CREATE TABLE cdc_batch (lsn int, op text, id int, email text);
INSERT INTO cdc_batch VALUES
 (101,'U',1,'a@new.com'),(102,'U',1,'a@newer.com'),
 (103,'D',2,NULL),
 (104,'I',4,'d@x.com'),(105,'U',4,'d@y.com'),
 (106,'D',9,NULL);
`,
      repeat: 2,
      starter: `UPDATE customers c SET email = b.email
FROM cdc_batch b WHERE b.id = c.id AND b.op = 'U';
SELECT * FROM customers ORDER BY id;`,
      expected: [
        { id: 1, email: 'a@newer.com' },
        { id: 3, email: 'c@x.com' },
        { id: 4, email: 'd@y.com' },
      ],
      ordered: true,
    },
    model: {
      language: 'sql',
      source: `MERGE INTO customers t
USING (
  SELECT DISTINCT ON (id) id, op, email
  FROM cdc_batch
  ORDER BY id, lsn DESC
) s ON t.id = s.id
WHEN MATCHED AND s.op = 'D' THEN DELETE
WHEN MATCHED THEN UPDATE SET email = s.email
WHEN NOT MATCHED AND s.op <> 'D' THEN INSERT (id, email) VALUES (s.id, s.email);

SELECT * FROM customers ORDER BY id;`,
      notes: 'Collapse to the latest event per key first, or MERGE sees two source rows for id 1 and fails. For a Type 2 target the matched branch closes the current row and a second insert opens the new one.',
    },
  },

  'pipe-dbt': {
    kind: 'sql',
    minutes: 8,
    prompt:
      'Write the query a dbt test would run for "order_id is unique and not null" on stg_orders: it must return the failing rows, one per problem, with order_id and the problem (’duplicate’ or ’null’). Zero rows means the test passes.',
    given: ['stg_orders(order_id, amount)'],
    rubric: [
      r(2, 'Duplicates found with GROUP BY order_id HAVING COUNT(*) > 1'),
      r(2, 'Nulls found with order_id IS NULL, reported separately'),
      r(1, 'Explains that dbt tests are queries that return failures'),
      r(1, 'Says where the test runs: after the model builds, before downstream models (build fails on error)'),
    ],
    sql: {
      setup: `
CREATE TABLE stg_orders (order_id int, amount int);
INSERT INTO stg_orders VALUES (1,10),(2,20),(2,20),(NULL,5),(3,7);
`,
      starter: `SELECT order_id FROM stg_orders WHERE order_id IS NULL;`,
      expected: [
        { order_id: 2, problem: 'duplicate' },
        { order_id: null, problem: 'null' },
      ],
    },
    model: {
      language: 'sql',
      source: `SELECT order_id, 'duplicate' AS problem
FROM stg_orders
WHERE order_id IS NOT NULL
GROUP BY order_id
HAVING COUNT(*) > 1
UNION ALL
SELECT order_id, 'null' AS problem
FROM stg_orders
WHERE order_id IS NULL;`,
    },
  },

  'quality-observability': {
    kind: 'sql',
    minutes: 10,
    prompt:
      'Write a volume monitor: for each load day, compare its row count with the average of the previous 3 days and flag it when it is more than 30% below. Return day, row_count, trailing_avg (rounded to 0 decimals), is_anomaly for days that have 3 previous days.',
    given: ['load_audit(day, row_count): one row per daily load'],
    rubric: [
      r(3, 'Trailing average with AVG() OVER (ORDER BY day ROWS BETWEEN 3 PRECEDING AND 1 PRECEDING)'),
      r(1, 'Excludes the current day from its own baseline'),
      r(1, 'Skips days without a full baseline instead of flagging them'),
      r(2, 'Says what else to monitor: freshness, null rates, and per-source volume'),
    ],
    sql: {
      setup: `
CREATE TABLE load_audit (day date, row_count int);
INSERT INTO load_audit VALUES
 ('2026-03-01',1000),('2026-03-02',1100),('2026-03-03',900),('2026-03-04',950),('2026-03-05',300),('2026-03-06',1000);
`,
      starter: `SELECT day, row_count, AVG(row_count) OVER () AS trailing_avg
FROM load_audit;`,
      expected: [
        { day: '2026-03-04', row_count: 950, trailing_avg: 1000, is_anomaly: 'false' },
        { day: '2026-03-05', row_count: 300, trailing_avg: 983, is_anomaly: 'true' },
        { day: '2026-03-06', row_count: 1000, trailing_avg: 717, is_anomaly: 'false' },
      ],
      ordered: true,
    },
    model: {
      language: 'sql',
      source: `WITH w AS (
  SELECT day, row_count,
         AVG(row_count) OVER (ORDER BY day ROWS BETWEEN 3 PRECEDING AND 1 PRECEDING) AS trailing_avg,
         COUNT(*)       OVER (ORDER BY day ROWS BETWEEN 3 PRECEDING AND 1 PRECEDING) AS n_prev
  FROM load_audit
)
SELECT day, row_count, ROUND(trailing_avg) AS trailing_avg,
       row_count < 0.7 * trailing_avg AS is_anomaly
FROM w
WHERE n_prev = 3
ORDER BY day;`,
      notes: 'The anomaly on 03-05 then drags the baseline for 03-06. Real monitors use a median or exclude flagged days from the baseline.',
    },
  },

  'ai-feature-store': {
    kind: 'sql',
    minutes: 10,
    prompt:
      'Build a churn training set without leakage. For each label, attach orders_30d as it was at label_time: the latest feature row with as_of at or before label_time. Labels with no earlier feature get NULL. Return user_id, label_time, orders_30d, churned.',
    given: ['labels(user_id, label_time, churned)', 'features(user_id, as_of, orders_30d)'],
    rubric: [
      r(3, 'Point-in-time join: as_of <= label_time, latest per label'),
      r(1, 'Keeps labels with no earlier feature (LEFT JOIN, NULL)'),
      r(2, 'Explains why the latest feature value leaks the future'),
      r(1, 'Mentions an as-of join in Spark or a feature store for this at scale'),
    ],
    sql: {
      setup: `
CREATE TABLE labels (user_id text, label_time date, churned int);
INSERT INTO labels VALUES ('u1','2026-03-10',1),('u2','2026-03-12',0),('u3','2026-03-02',0);
CREATE TABLE features (user_id text, as_of date, orders_30d int);
INSERT INTO features VALUES
 ('u1','2026-03-01',4),('u1','2026-03-09',2),('u1','2026-03-15',0),
 ('u2','2026-03-05',6),('u2','2026-03-20',7),('u3','2026-03-04',1);
`,
      starter: `SELECT l.user_id, l.label_time, f.orders_30d, l.churned
FROM labels l
JOIN features f ON f.user_id = l.user_id
WHERE f.as_of = (SELECT MAX(as_of) FROM features f2 WHERE f2.user_id = l.user_id);`,
      expected: [
        { user_id: 'u1', label_time: '2026-03-10', orders_30d: 2, churned: 1 },
        { user_id: 'u2', label_time: '2026-03-12', orders_30d: 6, churned: 0 },
        { user_id: 'u3', label_time: '2026-03-02', orders_30d: null, churned: 0 },
      ],
    },
    model: {
      language: 'sql',
      source: `SELECT l.user_id, l.label_time, f.orders_30d, l.churned
FROM labels l
LEFT JOIN LATERAL (
  SELECT orders_30d
  FROM features f
  WHERE f.user_id = l.user_id AND f.as_of <= l.label_time
  ORDER BY f.as_of DESC
  LIMIT 1
) f ON true;`,
    },
  },
}
