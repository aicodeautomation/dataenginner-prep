"""Topic codebook for the 2026 DE / AI-DE interview study.

Each topic belongs to one interview stage and has a list of regular
expressions. A source "mentions" a topic when any pattern matches its
extracted text (case-insensitive). The patterns were written before the
held-out postings were fetched and are not changed after scoring.
"""

STAGES = ["SQL", "Coding", "Data modeling", "System design", "Behavioral"]

# topic id -> (stage, label, patterns)
TOPICS: dict[str, tuple[str, str, list[str]]] = {
    # SQL
    "sql_core": ("SQL", "SQL querying: joins, GROUP BY, CTEs", [r"\bsql\b", r"\bjoins?\b", r"group by", r"\bctes?\b", r"subquer"]),
    "sql_windows": ("SQL", "Window functions, ranking, top-N, LAG/LEAD", [r"window function", r"\brank", r"row_number", r"\blag\b", r"\blead\b and", r"lag and lead", r"lag/lead", r"top[- ]n", r"top k"]),
    "sql_patterns": ("SQL", "Analytics patterns: funnels, sessions, consecutive days, dedupe", [r"funnel", r"conversion", r"sessioniz", r"consecutive", r"gaps and islands", r"dedup\w* event", r"deduplicating event", r"\bdau\b", r"retention"]),
    "sql_perf": ("SQL", "Query performance tuning and plans", [r"query (performance )?tuning", r"sql (performance )?tuning", r"optimi[sz]\w* (sql|query|queries)", r"query performance", r"tune data workflows and sql", r"query optimi", r"query execution", r"sql and spark tuning"]),
    # Coding
    "python": ("Coding", "Python for data work", [r"\bpython\b"]),
    "dsa": ("Coding", "Algorithms and data structures (LeetCode-style)", [r"leetcode", r"\bdsa\b", r"algorithm", r"data structure", r"linked list", r"\bheap\b", r"arrays, sorting", r"graph problem"]),
    "python_data": ("Coding", "Python data manipulation: dicts, lists, parsing", [r"dictionar", r"\blists?\b", r"\bsets\b", r"strings", r"pars(e|ing)", r"pandas", r"polars", r"filling missing"]),
    "pyspark": ("Coding", "Spark and PySpark coding", [r"pyspark", r"spark coding", r"spark sql", r"\bspark\b", r"dataframe"]),
    "spark_internals": ("Coding", "Spark internals and tuning: shuffles, joins, skew, OOM", [r"spark tuning", r"shuffle", r"\bskew", r"\boom", r"hash join", r"broadcast", r"internals and optimization", r"physical joins", r"dpu allocation", r"executor"]),
    "testing_cicd": ("Coding", "Testing, CI/CD, code review", [r"unit test", r"pytest", r"integration test", r"ci/cd", r"code review", r"well-tested", r"testing strategy", r"testing code"]),
    "ai_assisted": ("Coding", "AI-assisted coding (Copilot, Claude Code, Cursor)", [r"ai coding", r"claude code", r"cursor", r"copilot", r"ai assistant", r"ai-assisted", r"ai-first"]),
    # Data modeling
    "dimensional": ("Data modeling", "Dimensional modeling: grain, facts, dimensions, star schema", [r"dimensional", r"\bfacts?\b", r"star schema", r"\bgrain\b", r"fact and dimension", r"fact/dimension", r"dimension types"]),
    "scd": ("Data modeling", "Slowly changing dimensions and history", [r"slowly changing", r"\bscd\b", r"historical data"]),
    "modeling_general": ("Data modeling", "Data modeling and schema design (general)", [r"data model", r"schema", r"modell?ing"]),
    "schema_evolution": ("Data modeling", "Schema evolution and drift", [r"schema evolution", r"schema drift", r"schema changes"]),
    "metrics_product": ("Data modeling", "Metrics and product sense (KPIs, metric drops)", [r"\bmetrics?\b", r"\bkpis?\b", r"product sense", r"product discussion", r"\bctr\b", r"unit economics"]),
    "semantic_layer": ("Data modeling", "Semantic layer and shared metric definitions", [r"semantic layer", r"metric versioning", r"logical abstraction layer"]),
    # System design
    "pipeline_design": ("System design", "End-to-end pipeline / system design", [r"system design", r"pipeline design", r"etl design", r"design\w* (a |an )?(data )?pipeline", r"data architecture", r"architecture", r"design docs?"]),
    "etl_elt": ("System design", "ETL vs ELT and batch pipelines", [r"\betl\b", r"\belt\b", r"etl/elt", r"batch"]),
    "streaming": ("System design", "Streaming systems: Kafka, Flink, Kinesis", [r"(?<!up)(?<!down)stream", r"kafka", r"flink", r"kinesis", r"pub/sub", r"real-time", r"near-real-time", r"event-driven"]),
    "stream_semantics": ("System design", "Streaming semantics: delivery guarantees, event time, watermarks, late data", [r"exactly-once", r"at-least-once", r"watermark", r"late[- ]arriv", r"late data", r"windowing", r"event time", r"delivery guarantee", r"out of order"]),
    "incremental_idempotent": ("System design", "Incremental loads, idempotency, MERGE/upsert, backfills", [r"idempot", r"incremental", r"upsert", r"\bmerge\b", r"backfill", r"reconcil", r"replay", r"retries", r"reruns"]),
    "cdc": ("System design", "Change data capture", [r"\bcdc\b", r"change data capture", r"aws dms"]),
    "orchestration": ("System design", "Orchestration: Airflow, Dagster, Step Functions", [r"airflow", r"dagster", r"orchestrat", r"step functions", r"mwaa", r"scheduling"]),
    "lakehouse": ("System design", "Lakehouse and open table formats (Iceberg, Delta, Hudi)", [r"iceberg", r"delta lake", r"\bdelta\b", r"\bhudi\b", r"lakehouse", r"table format", r"medallion", r"bronze"]),
    "storage_layout": ("System design", "File formats, partitioning, file sizing, compaction", [r"parquet", r"\borc\b", r"avro", r"partition", r"file siz", r"compaction", r"clustering", r"storage"]),
    "warehouse": ("System design", "Cloud warehouses (Snowflake, BigQuery, Redshift, Databricks)", [r"snowflake", r"bigquery", r"redshift", r"databricks", r"warehous"]),
    "data_quality": ("System design", "Data quality checks and validation", [r"data quality", r"quality checks", r"great expectations", r"validation", r"data integrity", r"quality filter", r"integrity checks"]),
    "data_contracts": ("System design", "Data contracts", [r"data contracts?", r"source contracts?"]),
    "observability": ("System design", "Observability: freshness, SLAs, lineage, alerting", [r"observability", r"monitoring", r"alert", r"freshness", r"\bslas?\b", r"lineage"]),
    "governance": ("System design", "Governance, privacy, PII, access control", [r"governance", r"\bpii\b", r"gdpr", r"privacy", r"access control", r"compliance", r"\bsecurity\b", r"\biam\b", r"access polic"]),
    "cost": ("System design", "Cost reasoning and optimization", [r"\bcost"]),
    "cloud_iac": ("System design", "Cloud services and infrastructure as code", [r"\baws\b", r"\bgcp\b", r"azure", r"terraform", r"infrastructure[- ]as[- ]code", r"kubernetes", r"\bk8s\b", r"docker", r"\bs3\b"]),
    "elt_tools": ("System design", "dbt and ELT tooling", [r"\bdbt\b", r"sqlmesh", r"fivetran", r"airbyte", r"dlthub"]),
    "rag_embeddings": ("System design", "RAG and embedding pipelines, vector stores", [r"\brag\b", r"retrieval-augmented", r"embedding", r"vector", r"chunking", r"hnsw", r"hybrid search", r"rerank"]),
    "llm_training_data": ("System design", "LLM training data: curation, dedup, filtering, synthetic data", [r"llm training", r"pretraining", r"minhash", r"synthetic data", r"synthetically", r"tokeniz", r"training data", r"data mixture", r"curat", r"commoncrawl", r"web datasets"]),
    "ml_features": ("System design", "ML data: feature stores, training-serving skew", [r"feature store", r"feature (pipelines|generation|serving)", r"training-serving", r"point-in-time", r"mlops", r"model inputs", r"machine learning"]),
    "llm_eval": ("System design", "LLM and retrieval evaluation", [r"llm-as-judge", r"ragas", r"golden dataset", r"evaluation (harness|framework)", r"faithfulness", r"recall@k", r"retrieval performance"]),
    "agents_mcp": ("System design", "Data for agents: MCP, tool calling", [r"\bmcp\b", r"model context protocol", r"agents?\b", r"tool and function calling"]),
    # Behavioral
    "communication": ("Behavioral", "Communication with technical and non-technical partners", [r"communicat", r"explain", r"non-technical", r"stakeholder"]),
    "ownership_leadership": ("Behavioral", "Ownership, leadership, mentoring, conflict", [r"ownership", r"mentor", r"leadership", r"conflict", r"influenc", r"why (meta|linkedin)", r"tell me about", r"culture", r"behavioral", r"bar-raiser"]),
    "incidents_debugging": ("Behavioral", "Production incidents, on-call and debugging", [r"incident", r"on-call", r"debugging", r"troubleshoot", r"stale, wrong", r"production failures", r"\boom", r"metric drop", r"dau drop"]),
    "ambiguity": ("Behavioral", "Ambiguity and trade-offs", [r"ambigu", r"trade-?offs?", r"prioritiz"]),
}
