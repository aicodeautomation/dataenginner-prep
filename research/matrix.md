# Topic frequency matrix

36 sources: 22 job postings and 14 interview reports or guides (9 AI data engineer). Seniority: entry 5, mid 6, senior 12, staff+ 3, unspecified 10.

Each cell is the share of sources in that column that mention the topic. **Weight** is the mean of the posting share and the interview share, and is the order the curriculum follows.

## Stage weight

| Stage | Interview reports | Postings |
|---|---|---|
| SQL | 86% | 82% |
| Coding | 93% | 95% |
| Data modeling | 64% | 73% |
| System design | 71% | 100% |
| Behavioral | 71% | 64% |

## Topics by stage and seniority

| Stage | Topic | Weight | Interviews | Postings | Entry | Mid | Senior | Staff+ | AI-DE |
|---|---|---|---|---|---|---|---|---|---|
| SQL | SQL querying: joins, GROUP BY, CTEs | **84%** | 86% | 82% | 80% | 83% | 92% | 100% | 56% |
| SQL | Window functions, ranking, top-N, LAG/LEAD | **25%** | 50% | 0% | 20% | 17% | 8% | 0% | 11% |
| SQL | Query performance tuning and plans | **18%** | 14% | 23% | 40% | 17% | 25% | 33% | 0% |
| SQL | Analytics patterns: funnels, sessions, consecutive days, dedupe | **15%** | 21% | 9% | 40% | 0% | 0% | 33% | 0% |
| Coding | Python for data work | **73%** | 50% | 95% | 60% | 100% | 75% | 100% | 78% |
| Coding | Spark and PySpark coding | **58%** | 43% | 73% | 40% | 67% | 75% | 67% | 67% |
| Coding | Testing, CI/CD, code review | **34%** | 14% | 55% | 60% | 50% | 17% | 100% | 33% |
| Coding | Algorithms and data structures (LeetCode-style) | **23%** | 29% | 18% | 60% | 17% | 25% | 0% | 11% |
| Coding | Python data manipulation: dicts, lists, parsing | **22%** | 36% | 9% | 20% | 17% | 17% | 0% | 11% |
| Coding | Spark internals and tuning: shuffles, joins, skew, OOM | **22%** | 36% | 9% | 20% | 0% | 17% | 33% | 22% |
| Coding | AI-assisted coding (Copilot, Claude Code, Cursor) | **14%** | 14% | 14% | 0% | 0% | 17% | 33% | 11% |
| Data modeling | Data modeling and schema design (general) | **68%** | 64% | 73% | 80% | 67% | 67% | 100% | 44% |
| Data modeling | Dimensional modeling: grain, facts, dimensions, star schema | **32%** | 36% | 27% | 20% | 17% | 33% | 67% | 0% |
| Data modeling | Metrics and product sense (KPIs, metric drops) | **25%** | 36% | 14% | 0% | 50% | 25% | 0% | 0% |
| Data modeling | Schema evolution and drift | **20%** | 21% | 18% | 0% | 33% | 17% | 33% | 0% |
| Data modeling | Slowly changing dimensions and history | **9%** | 14% | 5% | 20% | 17% | 0% | 0% | 0% |
| Data modeling | Semantic layer and shared metric definitions | **6%** | 7% | 5% | 0% | 17% | 0% | 0% | 11% |
| System design | ETL vs ELT and batch pipelines | **73%** | 64% | 82% | 80% | 50% | 83% | 100% | 78% |
| System design | Streaming systems: Kafka, Flink, Kinesis | **60%** | 57% | 64% | 40% | 50% | 67% | 67% | 78% |
| System design | End-to-end pipeline / system design | **55%** | 64% | 45% | 60% | 33% | 58% | 67% | 56% |
| System design | Data quality checks and validation | **47%** | 21% | 73% | 40% | 67% | 42% | 100% | 67% |
| System design | Cloud warehouses (Snowflake, BigQuery, Redshift, Databricks) | **46%** | 29% | 64% | 40% | 50% | 50% | 100% | 56% |
| System design | Cloud services and infrastructure as code | **41%** | 14% | 68% | 60% | 50% | 33% | 100% | 67% |
| System design | Observability: freshness, SLAs, lineage, alerting | **38%** | 21% | 55% | 20% | 50% | 25% | 100% | 56% |
| System design | Incremental loads, idempotency, MERGE/upsert, backfills | **37%** | 43% | 32% | 40% | 33% | 25% | 67% | 22% |
| System design | File formats, partitioning, file sizing, compaction | **35%** | 29% | 41% | 40% | 33% | 25% | 67% | 33% |
| System design | Governance, privacy, PII, access control | **30%** | 14% | 45% | 60% | 17% | 25% | 100% | 11% |
| System design | Orchestration: Airflow, Dagster, Step Functions | **29%** | 7% | 50% | 20% | 67% | 25% | 100% | 44% |
| System design | Cost reasoning and optimization | **22%** | 21% | 23% | 0% | 17% | 17% | 67% | 22% |
| System design | Lakehouse and open table formats (Iceberg, Delta, Hudi) | **21%** | 14% | 27% | 40% | 17% | 25% | 33% | 11% |
| System design | ML data: feature stores, training-serving skew | **18%** | 14% | 23% | 0% | 33% | 17% | 0% | 56% |
| System design | dbt and ELT tooling | **17%** | 7% | 27% | 0% | 17% | 17% | 100% | 11% |
| System design | RAG and embedding pipelines, vector stores | **14%** | 14% | 14% | 0% | 33% | 8% | 0% | 56% |
| System design | Change data capture | **13%** | 21% | 5% | 20% | 0% | 17% | 0% | 11% |
| System design | Streaming semantics: delivery guarantees, event time, watermarks, late data | **11%** | 21% | 0% | 0% | 0% | 8% | 0% | 0% |
| System design | LLM and retrieval evaluation | **9%** | 14% | 5% | 0% | 17% | 0% | 0% | 33% |
| System design | Data contracts | **9%** | 0% | 18% | 0% | 33% | 8% | 33% | 11% |
| System design | LLM training data: curation, dedup, filtering, synthetic data | **9%** | 0% | 18% | 0% | 33% | 0% | 0% | 33% |
| System design | Data for agents: MCP, tool calling | **9%** | 0% | 18% | 0% | 33% | 8% | 33% | 33% |
| Behavioral | Ownership, leadership, mentoring, conflict | **44%** | 57% | 32% | 40% | 17% | 58% | 33% | 0% |
| Behavioral | Production incidents, on-call and debugging | **44%** | 43% | 45% | 40% | 67% | 33% | 67% | 22% |
| Behavioral | Communication with technical and non-technical partners | **31%** | 7% | 55% | 40% | 33% | 42% | 67% | 22% |
| Behavioral | Ambiguity and trade-offs | **29%** | 36% | 23% | 0% | 17% | 42% | 0% | 22% |

## Sources

| ID | Kind | Company | Title | Seniority | Date |
|---|---|---|---|---|---|
| I01 | interview | Meta, Netflix, Apple (Europe) | [State of Data Engineer Interviews, Europe 2025](https://leetcode.com/discuss/post/7264613/state-of-data-engineer-interviews-europe-6zh6/) | senior | 2025-10-10 |
| I02 | interview | LinkedIn | [Senior Data Engineer (IC3) onsite](https://leetcode.com/discuss/interview-experience/6480181/) | senior | 2025-03-01 |
| I03 | interview | Myntra | [SDE-1 Data interview](https://leetcode.com/discuss/interview-experience/6602394) | entry | 2025-04-01 |
| I04 | interview | Tekion | [Senior Data Engineer interview](https://leetcode.com/discuss/post/8481423/) | senior | 2026-08-25 |
| I05 | interview | Meta | [Meta Senior Data Engineer interview (Blind)](https://www.teamblind.com/post/meta-senior-data-engineer-interview-bwbdmywp) | senior | 2025-01-16 |
| I06 | interview | Reddit | [Reddit Data Engineer interview (DataInterview)](https://www.datainterview.com/blog/reddit-data-engineer-interview) | unspecified | 2025-01-28 (updated 2026-12-01) |
| I07 | interview | multiple (Databricks, Meta, Anthropic, Google) | [Data Engineer System Design Interview 2026: What's Tested (DataDriven)](https://datadriven.io/blog/data-engineer-system-design-interview-2026-whats-tested) | unspecified | 2025-12-08 |
| I08 | interview | Meta | [Meta Data Engineer L4 interview (Exponent/Aced)](https://www.aced.io/experiences/meta-facebook-data-engineer-interview-6679f7) | mid | ~2025 |
| I09 | interview | Amazon | [Amazon Data Engineer interview 2026](https://leetcode.com/discuss/post/8401103/amazon-data-engineer-interview-experienc-ubdx/) | entry | 2026 |
| I10 | interview | multiple | [Data Engineering Interview 2026: What's Actually Tested Now (DataDriven)](https://www.datadriven.io/blog/data-engineering-interview-2026-whats-actually-tested-now) | unspecified | 2026-01-19 |
| I11 | interview | Meta | [Meta Data Engineer interview (Glassdoor review)](https://www.glassdoor.co.in/Interview/Meta-Interview-E40772-RVW102984801.htm) | unspecified | 2026-02-27 |
| I12 | interview | aggregate (21,776 candidate reports) | [Dataford Data Engineer Interview Guide 2026](https://dataford.io/roles/data-engineer) | unspecified | 2026-12-09 |
| I13 | interview | PwC | [PwC Data Engineer interview (Medium)](https://medium.com/@mahajansd/my-pwc-data-engineer-interview-experience-40c5cd329be3) | unspecified | 2025-12-03 |
| I14 | interview | multiple | [AI Data Engineer Interview: What's Actually Being Tested (DataDriven)](https://datadriven.io/blog/ai-data-engineer-interview-skills) | unspecified | 2026-01-01 |
| P01 | posting | Afresh | [Senior Data Engineer](https://job-boards.greenhouse.io/afresh/jobs/5829281004) | senior | – |
| P02 | posting | Flywheel Digital | [Senior Data Engineer](https://job-boards.greenhouse.io/flywheeldigital/jobs/5012222008) | senior | – |
| P03 | posting | Iterable | [Data Engineer II](https://job-boards.greenhouse.io/iterable/jobs/8094300) | mid | – |
| P09 | posting | Apple | [AI Data Engineer](https://jobs.anitab.org/companies/apple/jobs/77775359-ai-data-engineer) | mid | 2026-05-07 |
| P11 | posting | Stream | [Lead Data Engineer, Revenue Operations](https://jobs.techstars.com/companies/stream/jobs/92505227-senior-data-engineer) | staff+ | 2026-09-08 |
| P12 | posting | Duetto | [Staff Data Engineer, Data Platform (Lakehouse & Streaming)](https://jobs.accel.com/companies/duetto/jobs/75820384-staff-software-engineer-python) | staff+ | – |
| P13 | posting | Aetion | [Senior Engineer - Ingestion & Streaming Frameworks](https://careers.flarecapital.com/companies/aetion/jobs/84130133-senior-engineer-ingestion-streaming-frameworks) | senior | 2026-06-25 |
| P14 | posting | Arcee AI | [Data Engineer: LLM Training Data](https://talent.emcap.com/companies/arcee-ai-2/jobs/38899641-data-engineer-llm-training-data) | unspecified | – |
| P16 | posting | poolside | [Member of Engineering, Data](https://poolside.ai/careers/engineer-data) | unspecified | – |
| P17 | posting | Cohere | [Member of Technical Staff, Data Engineering](https://jobgether.com/offer/69286ec211d3dca7d9dd01dc-member-of-technical-staff-data-engineering) | unspecified | – |
| P22 | posting | Oracle | [Data Engineer - New Grad](https://www.tealhq.com/job/data-engineer-new-grad_7ea1a5c63561c174a69823d38b41ea949fac0) | entry | – |
| P23 | posting | Applied Materials | [2026 Data Engineer New College Grad](https://www.themuse.com/jobs/appliedmaterials/2026-data-engineer-new-college-grad-bachelorsmasters-austin-tx) | entry | 2026-05-14 |
| P24 | posting | Data and AI consultancy (via BigTalent) | [Graduate Data Engineer, 2026 BEng Graduates](https://careers-page.com/bigtalent/job/Y689W6WV) | entry | – |
| P28 | posting | New Relic (per board URL) | [Lead Data Engineer](https://outerjoin.us/remote-jobs/lead-data-engineer-1-at-new-relic) | staff+ | – |
| P30 | posting | Aldea | [Data Engineer](https://ats.rippling.com/aldea-inc/jobs/d1db8648-f6a8-4ec6-a781-7691081bb452) | mid | – |
| P32 | posting | Netflix | [Data Engineer (L5)](https://builtin.com/job/data-engineer-l5/8042419) | senior | – |
| P34 | posting | Airbnb | [Data Engineer, Enterprise Core Datasets, Tech Foundations](https://jobs.anitab.org/companies/airbnb-2-ee227800-5d2f-4911-86e7-b603090f411d/jobs/100091511-senior-data-engineer-tech-foundations) | mid | 2026-11-18 |
| P35 | posting | Amazon Web Services | [Senior Data Engineer, Analytics & Data Engineering](https://amazon.jobs/de/jobs/2911893/senior-data-engineer-analytics-data-engineering) | senior | – |
| P37 | posting | Amazon | [Senior Data Engineer, Applied AI Solutions](https://jobs.anitab.org/companies/amazon-3-60ad394d-c673-4474-9694-344b0cae748f/jobs/94806659-senior-data-engineer-applied-ai-solutions) | senior | 2026-09-25 |
| P38 | posting | Netflix | [Data Engineer (L5) - Ads](https://builtin.com/job/data-engineer-l5-ads/8166423) | senior | – |
| P39 | posting | Google | [Senior Data Engineer, gTech Users and Products](https://google.com/about/careers/applications/jobs/results/120374375760175814-senior-data-engineer) | senior | – |
| P40 | posting | Google Cloud | [AI Data Engineer I, Professional Services](https://google.com/about/careers/applications/jobs/results/90752211805446854-ai-data-engineer-i) | mid | – |
