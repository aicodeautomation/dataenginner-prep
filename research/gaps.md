# Gap table

Weight is the topic's interview weight from the matrix. Evidence is the number of the 36 sources that mention the lesson's own idea, with their ids (see matrix.md for links).

| Action | Lesson | Topic | Weight | Evidence | Sources | Why |
|---|---|---|---|---|---|---|
| **add** | `design-framework` | End-to-end pipeline / system design | 0.55 | 26/36 | I01, I02, I03, I04, I06, I07, I10, I12 … | topic weight 0.55, no lesson before |
| **add** | `design-clickstream` | End-to-end pipeline / system design | 0.55 | 4/36 | I06, P34, P37, P38 | topic weight 0.55, no lesson before |
| **add** | `behavioral-tradeoffs` | Ownership, leadership, mentoring, conflict | 0.45 | 14/36 | I01, I06, I07, I08, I10, I11, I12, I14 … | topic weight 0.45, no lesson before |
| **add** | `behavioral-incident` | Production incidents, on-call and debugging | 0.44 | 14/36 | I01, I06, I07, I10, I12, P02, P03, P11 … | topic weight 0.44, no lesson before |
| **add** | `quality-observability` | Observability: freshness, SLAs, lineage, alerting | 0.38 | 12/36 | I06, I07, P02, P03, P09, P11, P12, P13 … | topic weight 0.38, no lesson before |
| **add** | `py-heaps-intervals` | Algorithms and data structures (LeetCode-style) | 0.23 | 3/36 | I01, I02, I03 | topic weight 0.23, no lesson before |
| **add** | `py-collections` | Python data manipulation: dicts, lists, parsing | 0.22 | 5/36 | I03, I05, I06, I08, I11 | topic weight 0.22, no lesson before |
| **add** | `py-parse-aggregate` | Python data manipulation: dicts, lists, parsing | 0.22 | 4/36 | I02, I06, P17, P35 | topic weight 0.22, no lesson before |
| **add** | `cost-reasoning` | Cost reasoning and optimization | 0.22 | 8/36 | I07, I10, I14, P02, P11, P12, P13, P34 | topic weight 0.22, no lesson before |
| **add** | `ai-feature-store` | ML data: feature stores, training-serving skew | 0.18 | 4/36 | I07, I14, P03, P37 | topic weight 0.18, no lesson before |
| **add** | `quality-contracts` | Data contracts | 0.09 | 5/36 | I06, P02, P09, P12, P34 | topic weight 0.09, no lesson before |
| **add** | `ai-training-data` | LLM training data: curation, dedup, filtering, synthetic data | 0.09 | 4/36 | I06, P14, P16, P30 | topic weight 0.09, no lesson before |
| **keep** | `sql-join-types` | SQL querying: joins, GROUP BY, CTEs | 0.84 | 5/36 | I04, I06, I08, I09, I11 | 5 direct mentions |
| **keep** | `sql-query-order` | SQL querying: joins, GROUP BY, CTEs | 0.84 | 3/36 | I08, I09, P22 | 3 direct mentions |
| **keep** | `sql-null-logic` | SQL querying: joins, GROUP BY, CTEs | 0.84 | 2/36 | I06, P14 | 2 direct mentions |
| **keep** | `sql-join-fanout` | SQL querying: joins, GROUP BY, CTEs | 0.84 | 1/36 | I06 | 1 direct mentions |
| **keep** | `sql-case-pivot` | SQL querying: joins, GROUP BY, CTEs | 0.84 | 1/36 | I11 | 1 direct mentions |
| **keep** | `pipe-etl-elt` | ETL vs ELT and batch pipelines | 0.73 | 7/36 | I12, P03, P09, P22, P35, P37, P40 | 7 direct mentions |
| **keep** | `model-oltp-olap` | Data modeling and schema design (general) | 0.69 | 6/36 | P02, P13, P14, P22, P35, P37 | 6 direct mentions |
| **keep** | `stream-batch-micro` | Streaming systems: Kafka, Flink, Kinesis | 0.60 | 9/36 | I06, I07, I10, I12, P02, P03, P12, P37 … | 9 direct mentions |
| **keep** | `stream-log` | Streaming systems: Kafka, Flink, Kinesis | 0.60 | 9/36 | I04, I06, I07, P02, P03, P09, P14, P16 … | 9 direct mentions |
| **keep** | `stream-producer-keys` | Streaming systems: Kafka, Flink, Kinesis | 0.60 | 1/36 | I04 | 1 direct mentions |
| **keep** | `quality-gate` | Data quality checks and validation | 0.47 | 19/36 | I06, I07, I12, P01, P02, P03, P09, P11 … | 19 direct mentions |
| **keep** | `storage-lake-warehouse` | Cloud warehouses (Snowflake, BigQuery, Redshift, Databricks) | 0.46 | 3/36 | I09, P12, P35 | 3 direct mentions |
| **keep** | `pipe-idempotency` | Incremental loads, idempotency, MERGE/upsert, backfills | 0.37 | 8/36 | I04, I06, I07, I09, I10, I14, P11, P12 | 8 direct mentions |
| **keep** | `pipe-incremental` | Incremental loads, idempotency, MERGE/upsert, backfills | 0.37 | 7/36 | I04, I06, I09, P03, P11, P34, P35 | 7 direct mentions |
| **keep** | `pipe-backfills` | Incremental loads, idempotency, MERGE/upsert, backfills | 0.37 | 6/36 | I04, I06, I07, P02, P22, P34 | 6 direct mentions |
| **keep** | `storage-partitioning` | File formats, partitioning, file sizing, compaction | 0.35 | 4/36 | I06, I10, P02, P12 | 4 direct mentions |
| **keep** | `storage-file-formats` | File formats, partitioning, file sizing, compaction | 0.35 | 3/36 | P02, P23, P30 | 3 direct mentions |
| **keep** | `storage-row-columnar` | File formats, partitioning, file sizing, compaction | 0.35 | 2/36 | P02, P23 | 2 direct mentions |
| **keep** | `storage-small-files` | File formats, partitioning, file sizing, compaction | 0.35 | 2/36 | I06, P02 | 2 direct mentions |
| **keep** | `model-star` | Dimensional modeling: grain, facts, dimensions, star schema | 0.32 | 8/36 | I01, I06, I09, I10, P02, P11, P28, P34 | 8 direct mentions |
| **keep** | `model-grain` | Dimensional modeling: grain, facts, dimensions, star schema | 0.32 | 2/36 | I10, P11 | 2 direct mentions |
| **keep** | `model-double-count` | Dimensional modeling: grain, facts, dimensions, star schema | 0.32 | 2/36 | I06, I10 | 2 direct mentions |
| **keep** | `model-fact-types` | Dimensional modeling: grain, facts, dimensions, star schema | 0.32 | 2/36 | I04, P02 | 2 direct mentions |
| **keep** | `model-star-snowflake` | Dimensional modeling: grain, facts, dimensions, star schema | 0.32 | 1/36 | I09 | 1 direct mentions |
| **keep** | `model-surrogate-keys` | Dimensional modeling: grain, facts, dimensions, star schema | 0.32 | 0/36 | – | prerequisite of a lesson with evidence |
| **keep** | `pipe-orchestration` | Orchestration: Airflow, Dagster, Step Functions | 0.29 | 13/36 | I10, I14, P02, P03, P09, P11, P12, P13 … | 13 direct mentions |
| **keep** | `sql-window-vs-groupby` | Window functions, ranking, top-N, LAG/LEAD | 0.25 | 5/36 | I02, I08, I09, I10, I11 | 5 direct mentions |
| **keep** | `sql-ranking-ties` | Window functions, ranking, top-N, LAG/LEAD | 0.25 | 4/36 | I02, I06, I10, I14 | 4 direct mentions |
| **keep** | `sql-top-n` | Window functions, ranking, top-N, LAG/LEAD | 0.25 | 3/36 | I02, I06, I10 | 3 direct mentions |
| **keep** | `sql-lag-lead` | Window functions, ranking, top-N, LAG/LEAD | 0.25 | 2/36 | I08, I10 | 2 direct mentions |
| **keep** | `sql-running-totals` | Window functions, ranking, top-N, LAG/LEAD | 0.25 | 2/36 | I06, I10 | 2 direct mentions |
| **keep** | `spark-cluster` | Spark internals and tuning: shuffles, joins, skew, OOM | 0.22 | 3/36 | I06, P12, P30 | 3 direct mentions |
| **keep** | `spark-partitions` | Spark internals and tuning: shuffles, joins, skew, OOM | 0.22 | 3/36 | I06, P02, P12 | 3 direct mentions |
| **keep** | `spark-skew` | Spark internals and tuning: shuffles, joins, skew, OOM | 0.22 | 3/36 | I06, I07, I14 | 3 direct mentions |
| **keep** | `spark-repartition-coalesce` | Spark internals and tuning: shuffles, joins, skew, OOM | 0.22 | 2/36 | I06, P02 | 2 direct mentions |
| **keep** | `spark-shuffle` | Spark internals and tuning: shuffles, joins, skew, OOM | 0.22 | 1/36 | I09 | 1 direct mentions |
| **keep** | `spark-broadcast` | Spark internals and tuning: shuffles, joins, skew, OOM | 0.22 | 1/36 | I09 | 1 direct mentions |
| **keep** | `spark-lazy` | Spark internals and tuning: shuffles, joins, skew, OOM | 0.22 | 0/36 | – | prerequisite of a lesson with evidence |
| **keep** | `spark-narrow-wide` | Spark internals and tuning: shuffles, joins, skew, OOM | 0.22 | 0/36 | – | prerequisite of a lesson with evidence |
| **keep** | `storage-table-formats` | Lakehouse and open table formats (Iceberg, Delta, Hudi) | 0.21 | 6/36 | I07, P02, P12, P13, P23, P34 | 6 direct mentions |
| **keep** | `medallion-layers` | Lakehouse and open table formats (Iceberg, Delta, Hudi) | 0.21 | 4/36 | I07, P03, P11, P12 | 4 direct mentions |
| **keep** | `pipe-dbt` | dbt and ELT tooling | 0.17 | 6/36 | I06, P01, P09, P11, P12, P28 | 6 direct mentions |
| **keep** | `sql-dedupe-latest` | Analytics patterns: funnels, sessions, consecutive days, dedupe | 0.15 | 5/36 | I06, I10, P14, P16, P30 | 5 direct mentions |
| **keep** | `sql-gaps-islands` | Analytics patterns: funnels, sessions, consecutive days, dedupe | 0.15 | 1/36 | I09 | 1 direct mentions |
| **keep** | `ai-embeddings` | RAG and embedding pipelines, vector stores | 0.14 | 4/36 | I07, I14, P09, P37 | 4 direct mentions |
| **keep** | `ai-rag-ingest` | RAG and embedding pipelines, vector stores | 0.14 | 4/36 | I14, P09, P37, P40 | 4 direct mentions |
| **keep** | `ai-vector-index` | RAG and embedding pipelines, vector stores | 0.14 | 4/36 | I07, I14, P09, P37 | 4 direct mentions |
| **keep** | `ai-chunking` | RAG and embedding pipelines, vector stores | 0.14 | 3/36 | I14, P09, P37 | 3 direct mentions |
| **keep** | `ai-hybrid-search` | RAG and embedding pipelines, vector stores | 0.14 | 2/36 | I07, I14 | 2 direct mentions |
| **keep** | `ai-similarity` | RAG and embedding pipelines, vector stores | 0.14 | 0/36 | – | prerequisite of a lesson with evidence |
| **keep** | `cdc-basics` | Change data capture | 0.13 | 4/36 | I04, I09, I14, P13 | 4 direct mentions |
| **keep** | `stream-delivery` | Streaming semantics: delivery guarantees, event time, watermarks, late data | 0.11 | 2/36 | I06, I10 | 2 direct mentions |
| **keep** | `stream-watermarks` | Streaming semantics: delivery guarantees, event time, watermarks, late data | 0.11 | 2/36 | I04, I06 | 2 direct mentions |
| **keep** | `stream-event-time` | Streaming semantics: delivery guarantees, event time, watermarks, late data | 0.11 | 1/36 | I06 | 1 direct mentions |
| **keep** | `stream-windows` | Streaming semantics: delivery guarantees, event time, watermarks, late data | 0.11 | 1/36 | I06 | 1 direct mentions |
| **keep** | `ai-retrieval-eval` | LLM and retrieval evaluation | 0.09 | 4/36 | I07, I14, P09, P30 | 4 direct mentions |
| **keep** | `model-scd-types` | Slowly changing dimensions and history | 0.09 | 3/36 | I09, I10, P34 | 3 direct mentions |
| **keep** | `model-point-in-time` | Slowly changing dimensions and history | 0.09 | 3/36 | I07, I14, P34 | 3 direct mentions |
| **merge** | `sql-where-having` | SQL querying: joins, GROUP BY, CTEs | 0.84 | 1/36 | I08 | into `sql-query-order`: asked as one question |
| **merge** | `spark-aqe` | Spark internals and tuning: shuffles, joins, skew, OOM | 0.22 | 0/36 | – | into `spark-skew`: asked as one question |
| **merge** | `spark-salting` | Spark internals and tuning: shuffles, joins, skew, OOM | 0.22 | 0/36 | – | into `spark-skew`: asked as one question |
| **merge** | `cdc-apply-merge` | Change data capture | 0.13 | 2/36 | I04, P12 | into `cdc-basics`: asked as one question |

## Roadmap (lessons not built yet)

Roadmap items with no direct mention are cut. One mention makes an item P2, two or more P1.

| Action | Roadmap item | Evidence | Sources |
|---|---|---|---|
| **built as `quality-observability`** | Data observability: freshness, volume, schema, lineage | 10/36 | I07, P02, P03, P09, P11, P12, P13, P22, P34, P37 |
| **built as `design-framework`** | Ingest, store, transform, serve | 9/36 | I02, I07, I09, P03, P09, P13, P28, P34, P35 |
| **keep P1** | Compaction, OPTIMIZE and snapshot expiry | 8/36 | I02, I09, P01, P02, P14, P17, P23, P30 |
| **built as `cost-reasoning`** | Cost: storage and compute separated, bytes scanned | 8/36 | I07, I10, I14, P02, P11, P12, P13, P34 |
| **keep P1** | Schema drift and schema evolution | 7/36 | I01, I06, I12, P02, P03, P12, P34 |
| **keep P1** | Batch or streaming: freshness and cost | 7/36 | I06, I07, I10, I12, P03, P22, P38 |
| **built as `behavioral-tradeoffs`** | A tradeoff: cost, freshness, correctness | 6/36 | I01, I06, I07, I12, I14, P03 |
| **keep P1** | Time travel and schema evolution | 5/36 | I01, I12, P02, P03, P12 |
| **keep P1** | Flink, Spark Structured Streaming and Kafka Streams | 5/36 | I06, I07, P28, P32, P38 |
| **keep P1** | The backfill and reprocessing story | 5/36 | I04, I06, I07, P02, P34 |
| **keep P1** | Coding with an AI assistant: specify, review the diff, test | 5/36 | I10, I14, P02, P12, P13 |
| **keep P1** | Saying no with data | 5/36 | I06, I08, I10, I12, P39 |
| **built as `quality-contracts`** | Data contracts at the source | 4/36 | P02, P09, P12, P34 |
| **built as `cost-reasoning`** | Pipeline cost monitoring | 4/36 | P02, P11, P13, P34 |
| **built as `ai-training-data`** | Training data: near-duplicate removal, PII and quality filters | 4/36 | I06, P14, P16, P30 |
| **keep P1** | Data access for agents: MCP and governed tools | 4/36 | P09, P12, P37, P40 |
| **keep P1** | Design RAG over company documents | 4/36 | I14, P09, P37, P40 |
| **keep P1** | Reading a plan: pruning and pushdown | 3/36 | I12, P34, P38 |
| **keep P1** | Data mesh: domain ownership and data products | 3/36 | P35, P38, P39 |
| **keep P1** | PII: masking, access control and GDPR deletes | 3/36 | P22, P23, P38 |
| **keep P1** | Column-level lineage | 3/36 | P02, P34, P37 |
| **built as `ai-feature-store`** | Feature stores and point-in-time correctness | 3/36 | I07, I14, P03 |
| **built as `behavioral-incident`** | Bad data reached a dashboard | 3/36 | I06, I08, P11 |
| **keep P1** | Retention and cohorts | 2/36 | P11, P22 |
| **keep P1** | Funnels and conversion rates | 2/36 | I11, P11 |
| **keep P1** | Normalization: 1NF to 3NF in one example | 2/36 | P02, P14 |
| **keep P1** | SCD Types 0, 3, 4 and 6 at a glance | 2/36 | I09, I10 |
| **keep P1** | Semantic layers and shared metric definitions | 2/36 | I06, P09 |
| **keep P1** | Late-arriving data in batch: reprocessing windows | 2/36 | I06, P14 |
| **keep P1** | dbt incremental strategies: merge, insert_overwrite, microbatch | 2/36 | I10, P11 |
| **keep P1** | Partition sizing: shuffle partitions and file sizes | 2/36 | I06, P02 |
| **keep P1** | Streaming into the lakehouse: table sinks and small files | 2/36 | I06, P12 |
| **keep P1** | Document parsing: PDFs, tables and OCR | 2/36 | P09, P13 |
| **keep P1** | Choosing a vector store: pgvector or a dedicated database | 2/36 | I07, P09 |
| **keep P1** | Metadata filters and per-tenant access | 2/36 | I07, I14 |
| **keep P1** | Re-embed only what changed | 2/36 | I14, P09 |
| **keep P1** | Evaluating answers: faithfulness and LLM-as-judge | 2/36 | I07, I14 |
| **keep P1** | Training versus serving skew | 2/36 | I07, I14 |
| **keep P1** | Labeling and dataset versioning | 2/36 | I07, P30 |
| **built as `design-clickstream`** | Design a clickstream pipeline | 2/36 | I06, P34 |
| **keep P1** | Linked lists, strings and graphs: the general DSA round | 2/36 | I03, I08 |
| **keep P2** | CTEs and recursive CTEs for hierarchies | 1/36 | I08 |
| **keep P2** | Date spines: filling missing days | 1/36 | I06 |
| **keep P2** | Sessionization with a 30-minute gap | 1/36 | I06 |
| **keep P2** | Medians and percentiles | 1/36 | I14 |
| **keep P2** | Join algorithms: nested loop, hash, sort-merge | 1/36 | I09 |
| **keep P2** | Indexes in OLTP versus clustering in a warehouse | 1/36 | P02 |
| **keep P2** | Semi-structured data: JSON, VARIANT, UNNEST | 1/36 | P09 |
| **keep P2** | Many-to-many: bridge tables and factless facts | 1/36 | I01 |
| **keep P2** | Junk, degenerate and role-playing dimensions | 1/36 | I11 |
| **keep P2** | Activity schema and event modeling | 1/36 | I06 |
| **keep P2** | Feature tables for ML: entity and timestamp keys | 1/36 | P03 |
| **keep P2** | Iceberg, Delta and Hudi compared | 1/36 | P12 |
| **keep P2** | Hidden partitioning and partition evolution | 1/36 | P02 |
| **keep P2** | Warehouse internals: micro-partitions, clustering, slots | 1/36 | P02 |
| **keep P2** | Catalogs: Hive metastore, Unity, Polaris, the REST catalog | 1/36 | P02 |
| **keep P2** | Copy-on-write, merge-on-read and deletion vectors | 1/36 | P02 |
| **keep P2** | Z-order and liquid clustering | 1/36 | P02 |
| **keep P2** | Format interop: UniForm, VARIANT and row lineage | 1/36 | P13 |
| **keep P2** | Join strategies: sort-merge, shuffle hash, broadcast | 1/36 | I09 |
| **keep P2** | Catalyst and Tungsten: how a DataFrame gets optimized | 1/36 | I01 |
| **keep P2** | Memory, spill and OOM debugging | 1/36 | I06 |
| **keep P2** | Reading the Spark UI | 1/36 | I06 |
| **keep P2** | Single-node engines: DuckDB and Polars | 1/36 | P35 |
| **keep P2** | Consumer groups and rebalancing | 1/36 | I06 |
| **keep P2** | Exactly-once: idempotent producers and transactions | 1/36 | I06 |
| **keep P2** | ANN tradeoffs: recall, latency, memory and quantization | 1/36 | I14 |
| **keep P2** | Reranking with a cross-encoder | 1/36 | I14 |
| **keep P2** | Embedding model upgrades and re-indexing | 1/36 | I14 |
| **keep P2** | Query rewriting and HyDE | 1/36 | I14 |
| **keep P2** | Reading and refactoring an unfamiliar codebase | 1/36 | I01 |
| **cut** | Set operations: UNION versus UNION ALL, EXCEPT | 0/36 | – |
| **cut** | Approximate distinct counts: HyperLogLog | 0/36 | – |
| **cut** | Conformed dimensions and the bus matrix | 0/36 | – |
| **cut** | Late-arriving dimensions and inferred members | 0/36 | – |
| **cut** | Star versus One Big Table on a columnar warehouse | 0/36 | – |
| **cut** | Data Vault 2.0: hubs, links, satellites | 0/36 | – |
| **cut** | Row groups, min/max stats and predicate pushdown | 0/36 | – |
| **cut** | Compression and encoding: dictionary and run-length | 0/36 | – |
| **cut** | Bucketing | 0/36 | – |
| **cut** | Airflow internals: scheduler, executors, sensors | 0/36 | – |
| **cut** | Data-aware scheduling: Airflow 3 assets and Dagster | 0/36 | – |
| **cut** | Write-audit-publish with table branches | 0/36 | – |
| **cut** | Caching and storage levels | 0/36 | – |
| **cut** | Python UDFs versus built-ins versus Arrow UDFs | 0/36 | – |
| **cut** | Spark 4: Spark Connect, VARIANT, ANSI mode | 0/36 | – |
| **cut** | State and checkpoints | 0/36 | – |
| **cut** | Stream-stream and stream-table joins | 0/36 | – |
| **cut** | Backpressure and consumer lag | 0/36 | – |
| **cut** | Schema registry and compatibility modes | 0/36 | – |
| **cut** | Lambda versus Kappa | 0/36 | – |
| **cut** | Kafka 4: KRaft and share groups | 0/36 | – |
| **cut** | LLM observability: traces, tokens and cost | 0/36 | – |

## Topics with no lesson of their own

Topics from the matrix that no lesson has as its main topic, by weight. Some are practiced inside other
lessons (noted); the rest are the next candidates to add.

| Topic | Weight | Status |
|---|---|---|
| Python for data work | 0.73 | taught by the Python coding track and practiced in 17 pytest exercises |
| Spark and PySpark coding | 0.58 | practiced in the 11 PySpark exercises of the Spark, pipelines and storage tracks |
| Cloud services and infrastructure as code | 0.41 | not taught yet: next to add |
| Testing, CI/CD, code review | 0.34 | not taught yet: next to add |
| Communication with technical and non-technical partners | 0.31 | practiced in behavioral-incident and behavioral-tradeoffs |
| Governance, privacy, PII, access control | 0.30 | roadmap P1: PII, masking, access control and GDPR deletes; needs a lesson |
| Ambiguity and trade-offs | 0.29 | practiced in design-framework (clarify first) and behavioral-tradeoffs |
| Metrics and product sense (KPIs, metric drops) | 0.25 | roadmap P1: retention and cohorts, funnels and conversion rates |
| Schema evolution and drift | 0.20 | practiced in quality-contracts (breaking changes); roadmap P1 item |
| Query performance tuning and plans | 0.18 | roadmap P1: reading a plan, pruning and pushdown |
| AI-assisted coding (Copilot, Claude Code, Cursor) | 0.14 | roadmap P1: coding with an AI assistant |
| Data for agents: MCP, tool calling | 0.09 | roadmap P1: data access for agents, MCP and governed tools |
| Semantic layer and shared metric definitions | 0.06 | roadmap P1: semantic layers and shared metric definitions |
