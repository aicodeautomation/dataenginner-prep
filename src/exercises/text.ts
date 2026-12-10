import type { Exercise, ExerciseKind, LessonId, RubricItem } from '../lessons/types'
import { r } from './py'

/**
 * Design, behavioral and explain-it-out-loud exercises. These are scored with
 * the rubric against a written model answer, the way an interviewer scores them.
 */
function spoken(
  kind: Extract<ExerciseKind, 'design' | 'behavioral' | 'explain'>,
  minutes: number,
  prompt: string,
  rubric: RubricItem[],
  model: string,
  extra: { given?: string[]; notes?: string } = {},
): Exercise {
  return { kind, minutes, prompt, given: extra.given, rubric, model: { language: 'text', source: model.trim(), notes: extra.notes } }
}

export const textExercises: Partial<Record<LessonId, Exercise>> = {
  'pipe-etl-elt': spoken(
    'explain',
    8,
    'The interviewer asks: "We load Salesforce and Postgres data into Snowflake. Would you do ETL or ELT, and why?" Answer out loud in under three minutes.',
    [
      r(2, 'Defines both: transform before load versus load raw then transform in the warehouse'),
      r(3, 'Picks ELT for a cloud warehouse and gives reasons: cheap storage, raw data kept for replay, SQL transforms in dbt'),
      r(2, 'Names when ETL still wins: PII that must be masked before landing, heavy non-SQL processing, tight warehouse cost'),
      r(1, 'Mentions the tools for each step (Fivetran or Airbyte to load, dbt to transform)'),
    ],
    `
ELT. Load the raw Salesforce and Postgres tables into a raw schema as they are, with an ingestion tool such as Fivetran, Airbyte or a CDC connector. Then transform inside Snowflake with dbt: staging models clean types and names, marts build facts and dimensions.

Why: warehouse compute scales on demand, storage is cheap, and keeping the raw copy means a bug in a transform is fixed by rerunning SQL, not by re-extracting from the source. Transforms in SQL are reviewable and testable.

When I would transform before loading: PII or regulated fields that must be masked or dropped before they land; heavy processing SQL is bad at (parsing binary files, ML feature extraction); or when the warehouse bill makes it cheaper to pre-aggregate upstream.
`,
  ),

  'stream-log': spoken(
    'explain',
    8,
    'Explain to the interviewer why Kafka is built as an append-only log, and what that buys a data platform compared with a queue that deletes messages once read.',
    [
      r(2, 'Describes the log: ordered, append-only partitions, consumers track their own offsets'),
      r(3, 'Names what that enables: many independent consumers, replay from an old offset, backfills after a bug'),
      r(2, 'Explains ordering is per partition and partitions are the unit of parallelism'),
      r(1, 'Mentions retention (time or size) and compacted topics for latest-value-per-key'),
    ],
    `
A topic is split into partitions; each partition is an append-only, ordered log. Producers append; consumers read at their own offset and commit it. Reading does not delete anything; retention (say 7 days, or compaction by key) decides when data goes.

What that buys: many teams read the same stream independently (the warehouse loader, a fraud service, a search indexer) without coordinating. A consumer that had a bug can rewind its offset and reprocess. New consumers can start from the beginning to bootstrap.

Order is guaranteed only inside a partition, so the message key decides what stays ordered, and the partition count caps consumer parallelism in a group. Compacted topics keep the latest value per key, which is how changelogs and CDC topics stay bounded.
`,
  ),

  'stream-batch-micro': spoken(
    'design',
    10,
    'Product asks for a "real-time" revenue dashboard. Decide between daily batch, micro-batch (every few minutes) and true streaming, and justify it with latency, cost and correctness.',
    [
      r(3, 'Asks what decision the dashboard drives and what latency that needs before choosing'),
      r(2, 'Compares the three on latency, cost, operational load and late-data handling'),
      r(2, 'Picks micro-batch (or streaming) with a concrete freshness SLA and says what would change the answer'),
      r(1, 'Notes revenue still needs a batch reconciliation against the source of truth'),
    ],
    `
First question: who looks at it and what do they do differently with a fresher number? Executives checking a daily trend need hourly at most; an ops team pausing a broken checkout needs minutes.

Assume the ops case. Daily batch is cheapest and simplest but fails the need. True streaming (Flink, Kafka Streams) gives seconds of latency but costs always-on compute, state management and on-call load. Micro-batch (Spark Structured Streaming or a 5-minute incremental dbt run) gives 1-5 minute freshness, reuses batch tooling, and handles late data with watermarks.

Choice: micro-batch with a 5-minute freshness SLA, published with a "data as of" timestamp. Revenue for finance still comes from a nightly batch reconciled to the payments ledger; the real-time number is directional. I would move to true streaming only if an automated action (fraud blocking, bidding) needs sub-minute latency.
`,
  ),

  'storage-lake-warehouse': spoken(
    'explain',
    8,
    'The interviewer asks: "What is the difference between a data lake, a data warehouse and a lakehouse, and which would you pick for a team that runs both BI and ML?"',
    [
      r(2, 'Lake: cheap object storage, open files, schema on read; warehouse: managed storage and compute, schema on write, fast SQL'),
      r(2, 'Lakehouse: open table format (Iceberg, Delta, Hudi) on the lake that adds ACID, schema evolution and time travel'),
      r(3, 'Picks with reasons tied to BI plus ML: one copy of data readable by SQL engines and Spark or Python'),
      r(1, 'Names a trade-off: more to operate (compaction, catalogs) than a fully managed warehouse'),
    ],
    `
A data lake is files (Parquet, JSON) in object storage: cheap, any engine can read them, but no transactions, so concurrent writes and partial failures leave a mess. A warehouse (Snowflake, BigQuery, Redshift) owns storage and compute, gives ACID tables and fast SQL, but data is in its format and ML jobs pay to read it out.

A lakehouse puts an open table format, Iceberg or Delta, over the lake files. The table format adds a metadata layer with snapshots: atomic commits, schema evolution, time travel, MERGE. Warehouse engines and Spark can read the same tables.

For BI plus ML: a lakehouse on Iceberg, with a catalog, so BI queries through Snowflake or Trino and ML reads the same tables from Spark without copies. The cost is operating compaction, snapshot expiry and the catalog. If the team is small and BI-only, a managed warehouse is simpler.
`,
  ),

  'storage-row-columnar': spoken(
    'explain',
    6,
    'Explain why analytical queries run faster on columnar storage, using the query SELECT country, SUM(amount) FROM orders GROUP BY country on a 200-column table.',
    [
      r(3, 'Columnar reads only the two columns needed, row storage reads every column of every row'),
      r(2, 'Columns of one type compress well (dictionary, run-length), so even less I/O'),
      r(1, 'Mentions vectorized execution over column batches'),
      r(2, 'Says when row storage wins: OLTP point reads and writes of whole rows'),
    ],
    `
A row store keeps each row's 200 values together, so a scan for two columns still reads all 200. A column store keeps each column together, so the query reads country and amount and skips 198 columns, roughly 1% of the bytes.

Columns hold values of one type, often repeated, so dictionary and run-length encoding compress them 5-10x, cutting I/O further, and engines process them in vectorized batches. Per-file min/max statistics let the engine skip whole row groups.

Row storage wins for OLTP: fetch or update one order with all its fields, many small writes. That is why Postgres is row-based and Snowflake, BigQuery and Parquet are columnar.
`,
  ),

  'storage-file-formats': spoken(
    'explain',
    8,
    'You are landing events in a lake. Compare CSV, JSON, Avro and Parquet, and say which you would use for the raw landing zone and which for the analytics tables.',
    [
      r(2, 'CSV and JSON: human-readable but no enforced schema, large, slow to scan'),
      r(2, 'Avro: row-based with an embedded schema and schema evolution, good for streaming and landing'),
      r(2, 'Parquet: columnar, compressed, statistics for skipping, good for analytics'),
      r(2, 'Makes the split choice: Avro (or JSON) in landing, Parquet under a table format for analytics'),
    ],
    `
CSV: no types, no schema, quoting bugs; only for small exchanges with humans. JSON: self-describing and flexible but verbose and slow to parse; fine for raw API payloads.

Avro: binary, row-oriented, schema stored with the data and registered in a schema registry, with clear evolution rules. It is cheap to write record by record, so it fits Kafka and raw landing.

Parquet: columnar with compression and min/max statistics per row group, so analytical scans read a fraction of the bytes. Expensive to write one row at a time.

So: Avro (or JSON if the source is JSON) for landing, converted to Parquet inside Iceberg or Delta tables for analytics.
`,
  ),

  'storage-table-formats': spoken(
    'design',
    12,
    'Your team writes Parquet files straight to S3 and readers sometimes see half-written data. Explain how moving to Apache Iceberg fixes this, and what you now have to operate.',
    [
      r(3, 'Explains snapshots: a commit swaps the metadata pointer atomically, so readers see the old or new snapshot, never half'),
      r(2, 'Names the other wins: schema evolution, hidden partitioning, time travel, MERGE for upserts'),
      r(2, 'Names the operating work: compaction of small files, snapshot expiry, orphan file cleanup, a catalog'),
      r(1, 'Mentions concurrent writers use optimistic concurrency and may need retries'),
    ],
    `
Today readers list the folder, so they see files a writer has written but not finished. Iceberg tables are defined by metadata, not by folder listing: a metadata file points at manifest lists, which point at the data files of one snapshot. A write adds new data files, then commits by atomically swapping the catalog's pointer to a new metadata file. Readers resolve the pointer once and see a complete snapshot, old or new.

That also gives schema evolution by column id, hidden partitioning (partition by day(ts) without a derived column), time travel to an old snapshot for debugging or reproducing a model, and MERGE INTO for CDC upserts.

What we now operate: a catalog (Glue, Polaris, Unity, Nessie); compaction (rewrite_data_files) because streaming writes make small files; expire_snapshots so metadata and storage do not grow forever; remove_orphan_files after failed writes. Concurrent writers use optimistic concurrency, so a writer that loses a commit race retries.
`,
  ),

  'model-oltp-olap': spoken(
    'explain',
    6,
    'The interviewer asks: "Why not just run the analytics dashboards on the production Postgres database?" Answer and propose the alternative.',
    [
      r(2, 'Contrasts workloads: OLTP many small reads and writes, OLAP few large scans and aggregations'),
      r(2, 'Names the risk: big scans compete for the same CPU, memory and locks as customer traffic'),
      r(2, 'Explains the modeling difference: normalized for writes versus denormalized star schemas for reads'),
      r(2, 'Proposes replicating to a warehouse with CDC and modeling there'),
    ],
    `
Production Postgres is tuned for OLTP: thousands of small transactions touching a few rows each, normalized tables to keep writes consistent. Dashboards are OLAP: scans of millions of rows, wide joins and aggregations. Running them on the primary steals CPU and buffer cache from customer traffic and can hold locks; a read replica helps with load but is still row-oriented and normalized, so queries are slow and complex.

The alternative: stream changes out with CDC (Debezium or a managed connector) into a columnar warehouse or lakehouse, model them into facts and dimensions, and point BI there. Production stays fast, analytics gets the right engine and history.
`,
  ),

  'model-star-snowflake': spoken(
    'design',
    10,
    'Product has a hierarchy: product, subcategory, category, department. Design the product dimension as a star and as a snowflake, then pick one and defend it.',
    [
      r(2, 'Star: one wide dim_product with subcategory, category and department as columns'),
      r(2, 'Snowflake: separate normalized tables joined by keys'),
      r(3, 'Picks star for BI with reasons: fewer joins, simpler SQL, columnar storage makes the repetition cheap'),
      r(1, 'Names when snowflaking helps: a huge, frequently changing hierarchy shared by many dimensions'),
    ],
    `
Star: dim_product(product_sk, product_id, name, subcategory, category, department, ...). Every fact joins once to get any level of the hierarchy.

Snowflake: dim_product(product_sk, name, subcategory_sk) -> dim_subcategory(subcategory_sk, name, category_sk) -> dim_category(category_sk, name, department_sk) -> dim_department.

I pick the star. Analysts and BI tools write one join instead of four, query plans are simpler, and the repeated category names cost almost nothing in a columnar store because they compress to a dictionary. Updating a category name touches more rows, but that is rare and a dbt rebuild handles it.

I would snowflake when a hierarchy is very large, changes often, and is shared by several dimensions, so keeping one copy avoids drift.
`,
  ),

  'spark-cluster': spoken(
    'explain',
    8,
    'Explain what happens when you submit a Spark job: driver, executors, jobs, stages and tasks. Then say how you would read the Spark UI to find out why one stage takes 40 minutes.',
    [
      r(3, 'Driver plans and schedules; executors run tasks; an action creates a job, shuffles split it into stages, partitions become tasks'),
      r(2, 'Says a stage is as slow as its slowest task'),
      r(2, 'Reads the stage page: task duration distribution, shuffle read size per task, spill, GC time'),
      r(1, 'Maps findings to fixes: skew to AQE or salting, spill to more partitions or memory'),
    ],
    `
The driver runs your program, builds the logical and physical plan, and asks the cluster manager for executors. Each action (write, count, collect) creates a job. The plan is cut into stages at every shuffle boundary; each stage runs one task per partition on executor cores.

A stage finishes when its last task does. So for a 40-minute stage I open it in the Spark UI and look at the task summary: if the max duration and shuffle read size are far above the median, one key is skewed, so I enable AQE skew join or salt the key. If all tasks are slow and show spill to disk, partitions are too big, so I raise shuffle partitions or executor memory. High GC time points at memory pressure; very many tiny tasks point at too many partitions or small files.
`,
  ),

  'ai-vector-index': spoken(
    'design',
    10,
    'You have 200 million 768-dimension embeddings and need p95 search under 50 ms. Choose an index type, estimate memory, and say what you would tune.',
    [
      r(2, 'Rejects brute force with the arithmetic: 200M x 768 floats per query is too slow'),
      r(2, 'Estimates memory: 200M x 768 x 4 bytes ~ 600 GB raw, so quantization or sharding'),
      r(3, 'Picks HNSW or IVF-PQ and explains the recall versus latency knobs (ef_search, nprobe)'),
      r(1, 'Measures recall@k against brute force on a sample before and after tuning'),
    ],
    `
Brute force is 200M x 768 multiply-adds per query, around 150 billion operations: far too slow. Raw vectors take 200M x 768 x 4 bytes, about 615 GB, so one machine's RAM is not enough without compression.

Options: HNSW gives the best recall and latency but needs all vectors (plus graph links) in memory, so shard it across nodes. IVF-PQ clusters vectors and compresses them with product quantization (for example 96 bytes per vector, about 20 GB), trading some recall.

I would start with IVF-PQ or HNSW with scalar quantization, sharded, and tune nprobe or ef_search until recall@10 against brute force on a 10k-query sample is above 0.95 while p95 stays under 50 ms. Metadata filters (tenant, language) go in the index's filtering support or as partitions, not a post-filter that empties the result.
`,
  ),

  'design-framework': spoken(
    'design',
    15,
    'System design warm-up: "Design the data pipeline behind a daily active users metric for a mobile app." Spend the first five minutes the way a strong candidate would, then sketch the design.',
    [
      r(3, 'Clarifies before designing: definition of active, scale, latency, consumers, correctness needs'),
      r(2, 'Estimates scale with numbers (events per day, bytes, growth)'),
      r(2, 'Sketches the layers end to end: ingest, storage, transform, serve, with named technologies'),
      r(2, 'Covers failure handling: late data, duplicates, backfills, data quality checks'),
      r(1, 'Closes with trade-offs and what would change at 10x scale'),
    ],
    `
1. Clarify (5 min): Active means any foreground session event? Users are logged-in ids, or devices too? 20M DAU, about 1B events a day. Consumers: an exec dashboard, daily, by country and platform. Freshness: by 9 AM UTC. Must match across dashboards, so one definition.

2. Estimate: 1B events x 500 bytes = 500 GB a day raw, about 50 GB compressed Parquet.

3. Design: app SDK -> collection API -> Kafka (keyed by user) -> sink to the lake as Iceberg (bronze, partitioned by event date). A daily Spark or dbt job builds silver (deduped by event_id, parsed, bad rows quarantined) and gold fct_daily_active_users at the grain of (date, user) with country and platform. The metric is COUNT(DISTINCT user_id) per date, served from the warehouse to BI.

4. Failures: late events arrive for up to 3 days, so reprocess a rolling 3-day window idempotently (overwrite partitions). Quality checks: row count versus last week, null user ids, duplicate keys, before publishing. Backfills rerun partitions.

5. Trade-offs: daily batch is cheap and enough for this consumer. At 10x, approximate distinct counts (HyperLogLog sketches) and a streaming path if product wants hourly.
`,
  ),

  'design-clickstream': spoken(
    'design',
    30,
    'Design a clickstream platform: 50,000 events per second at peak from web and mobile, used for real-time session metrics (under 1 minute) and daily product analytics. Cover ingestion, storage, processing, serving, data quality and cost.',
    [
      r(2, 'Clarifies requirements and does the scale math (events/s to GB/day, retention)'),
      r(3, 'Separates the real-time path and the batch path, with technologies and why'),
      r(2, 'Handles event-time semantics: sessions by event time, watermarks, late events, dedupe by event_id'),
      r(2, 'Covers schema and quality: a schema registry or contracts at the producer, quarantine, monitoring'),
      r(2, 'Discusses cost: retention tiers, compaction, partitioning, what is kept hot'),
      r(1, 'Names the bottlenecks and failure modes and how the design survives them'),
    ],
    `
Scale: 50k/s peak, maybe 15k/s average, about 1.3B events a day x 1 KB = 1.3 TB/day raw, about 200 GB/day as compressed Parquet. Keep 30 days hot, 2 years in cheaper storage.

Ingestion: SDKs batch events to a collector service behind a load balancer, which validates against registered schemas (Avro plus a schema registry) and writes to Kafka, keyed by session or user id, about 50 partitions. Invalid events go to a dead-letter topic with counts on a dashboard.

Real-time path: Flink or Spark Structured Streaming reads Kafka, dedupes by event_id within a TTL, builds session windows by event time (30-minute gap) with a 2-minute watermark, and writes session metrics to a low-latency store (Druid, Pinot or ClickHouse) for dashboards under 1 minute old.

Batch path: a Kafka sink writes bronze Iceberg tables partitioned by event date and hour. Nightly jobs build silver (dedupe, parse, enrich with user and device dimensions) and gold facts (sessions, page views, funnels) with dbt or Spark, reprocessing the last 3 days to absorb late events. The batch numbers are the source of truth; the real-time numbers are corrected by them.

Quality: contracts with producer teams, freshness and volume monitors per event type, checks before publishing gold.

Cost: compact streaming files hourly, expire snapshots, keep Kafka retention at 3 days, tier old partitions to infrequent-access storage, and pre-aggregate the real-time store instead of storing raw events there.

Failure modes: a Kafka backlog (consumers autoscale, the batch path catches up), a bad deploy sending broken events (schema validation and dead-letter), a hot key (choose session id rather than a page id as the key).
`,
  ),

  'cost-reasoning': spoken(
    'design',
    15,
    'Your Snowflake bill doubled in two months. Walk the interviewer through how you would find the cause and cut it, with the order you would check things in.',
    [
      r(3, 'Starts with data: query history and warehouse metering grouped by warehouse, user, query pattern and time'),
      r(2, 'Names common causes: oversized or never-suspending warehouses, full rebuilds instead of incremental, BI dashboards polling, exploding joins'),
      r(2, 'Proposes fixes with expected savings and verifies them after'),
      r(2, 'Adds guardrails: resource monitors, budgets per team, cost attribution with tags'),
    ],
    `
1. Measure before guessing: from ACCOUNT_USAGE, credits by warehouse per day, then the top queries by total execution time and credits, grouped by query fingerprint, user and role. Find when the growth started and what changed then.

2. Usual suspects, in the order they usually explain the bill:
- Warehouses that never suspend (auto-suspend off or set to 10+ minutes) or were sized up for one job and left there.
- dbt models rebuilt in full every run that could be incremental.
- A BI dashboard refreshing every few minutes, each refresh scanning a big table.
- A bad join or a missing filter that scans all history; no clustering on a huge table, so no pruning.

3. Fix and verify: set auto-suspend to 60 s, right-size warehouses per workload, convert the top 5 models to incremental, add a summary table for the dashboard, cluster the largest table on its filter column. Compare credits for the same queries the week after.

4. Guardrails: resource monitors with alerts, one warehouse per team so cost is attributable, query tags, and a monthly cost review.
`,
  ),

  'behavioral-incident': spoken(
    'behavioral',
    10,
    'Behavioral round: "Tell me about a time a pipeline you owned broke and caused wrong data downstream." Answer in STAR form in about three minutes.',
    [
      r(2, 'Situation and stakes are concrete: which pipeline, who used the data, what went wrong'),
      r(3, 'Actions are yours and in order: detect, stop the bleeding, communicate, fix, backfill'),
      r(2, 'Result is measured: time to recovery, data corrected, what consumers saw'),
      r(2, 'Prevention: the test, monitor or process change you added so it cannot recur'),
      r(1, 'Owns the mistake without blaming others'),
    ],
    `
Situation: I owned the nightly orders pipeline feeding the finance revenue dashboard. One morning revenue for the previous day was 30% higher than usual.

Task: find out if it was real, and if not, fix the data before the finance close that afternoon.

Action: I compared the fact's row count with the source and saw duplicates. A retry after a timeout had appended the same partition twice, because the load used INSERT rather than overwrite. I posted in the finance channel that yesterday's number was wrong and that I would confirm a fix by noon, and paused the downstream refresh. I changed the load to overwrite the date partition (idempotent), reran the day, and checked totals against the payments system.

Result: correct numbers by 11 AM, before the close. No report went out with the wrong figure.

Prevention: I added a uniqueness test on the order key and a day-over-day volume check that blocks publishing, and wrote a short postmortem. We found two other pipelines with the same append pattern and fixed them too.
`,
    { notes: 'Interviewers score ownership and prevention most. Keep the situation short and spend the time on what you did and what changed afterwards.' },
  ),

  'behavioral-tradeoffs': spoken(
    'behavioral',
    10,
    'Behavioral round: "Tell me about a time you disagreed with a stakeholder or teammate on a technical decision." Use STAR and show how you decided.',
    [
      r(2, 'Describes a real disagreement with both positions stated fairly'),
      r(3, 'Shows how the decision was made: data, a prototype, explicit criteria, not authority'),
      r(2, 'Result includes the outcome and the relationship afterwards'),
      r(2, 'Reflects: what you learned or would do differently, including if you were wrong'),
    ],
    `
Situation: a product manager wanted a real-time dashboard for marketing spend, built on a new streaming pipeline. I thought hourly batch was enough.

Task: decide how to build it within a quarter, without the decision turning into a standoff.

Action: I asked what decisions the dashboard would drive. The answer was pausing campaigns that overspend, which happens over hours, not seconds. I wrote a one-page comparison: streaming at about 6 weeks of work plus on-call, against hourly batch in 1 week. I also pulled how often campaign budgets were changed: at most a few times a day. We agreed on criteria (freshness needed, cost, time to ship) and I proposed hourly now, with a trigger to revisit if campaigns needed faster action.

Result: we shipped hourly in a week. Six months later it was still enough, and the PM and I used the same one-page format for the next decision.

Reflection: I learned to lead with the decision the data supports, not with technology. If I had been wrong, the explicit trigger meant we would have caught it.
`,
  ),
}
