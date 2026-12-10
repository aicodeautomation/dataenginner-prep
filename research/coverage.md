# Coverage of the 10 held-out postings

The 10 postings were picked at random (seed 2026) before any source was coded, and were not read
until the curriculum was built. Each is coded with the same frozen codebook as the matrix.
Coverage of a posting is the share of the topics it asks for that a lesson teaches.

**Score after this change: 85%** (mean of the 10 postings; pooled over all mentions 84%).
The curriculum before this change scores 51% on the same postings (pooled 49%).
Counting only each lesson's primary topic (no secondary coverage below), the score is 62%.

Two held-out postings did not load and were replaced by rule before their text was read:
P07 (Workable, page error) by the first loadable single data engineering posting from a new company in a
search for '"data engineer" job posting 2026 greenhouse' (Cortex; the Greenhouse result above it failed to load),
and P21 (Index Ventures, empty template) by the first such result for '"senior data engineer" job 2026 lever.co' (H1).

| Posting | Seniority | Role | Topics asked | Covered after | Before | Not covered |
|---|---|---|---|---|---|---|
| [Cortex, Senior Data Engineer](https://www.wearedevelopers.com/jobs/ext/1992476-data-engineer) | senior | DE | 12 | 92% | 58% | Metrics and product sense (KPIs, metric drops) |
| [R Systems, AI Data Engineer](https://wellfound.com/jobs/5227922-ai-data-engineer) | unspecified | AI-DE | 21 | 76% | 48% | Data for agents: MCP, tool calling, AI-assisted coding (Copilot, Claude Code, Cursor), Cloud services and infrastructure as code, Governance, privacy, PII, access control, Testing, CI/CD, code review |
| [Moonvalley, AI Data Engineer](https://www.workatastartup.com/jobs/75104) | mid | AI-DE | 6 | 83% | 50% | Cloud services and infrastructure as code |
| [Kong, Data Platform Engineer, Business Intelligence](https://jobs.lever.co/kong/f38b99d3-143c-4780-b103-3139744d3635) | unspecified | DE | 14 | 79% | 57% | Cloud services and infrastructure as code, Governance, privacy, PII, access control, Query performance tuning and plans |
| [Snowplow, Data Engineer](https://jobs.lever.co/snowplow/bce4f802-3d2e-403f-b7bd-79d4b474ed32) | unspecified | DE | 9 | 89% | 67% | Testing, CI/CD, code review |
| [H1, Staff Data Engineer, Real World Evidence](https://www.wearedevelopers.com/en/jobs/ext/6351134/data-engineering) | staff+ | DE | 15 | 80% | 33% | AI-assisted coding (Copilot, Claude Code, Cursor), Cloud services and infrastructure as code, Testing, CI/CD, code review |
| [C the Signs, AI Data Engineer](https://apply.workable.com/c-the-signs/jobs/view/0BC90FBDB6) | unspecified | AI-DE | 17 | 88% | 41% | Cloud services and infrastructure as code, Governance, privacy, PII, access control |
| [Moonvalley, AI Data Engineering Lead](https://www.workatastartup.com/jobs/75017) | senior | AI-DE | 9 | 78% | 33% | Cloud services and infrastructure as code, Governance, privacy, PII, access control |
| [Netflix, Data Engineer (L6), Ads Signals and Measurement](https://portfoliojobs.tcv.com/companies/netflix/jobs/92526376-data-engineer-l6-ads-signals-and-measurement) | staff+ | DE | 9 | 89% | 56% | Governance, privacy, PII, access control |
| [Amazon, Data Engineer I](https://jobs.anitab.org/companies/amazon-3-60ad394d-c673-4474-9694-344b0cae748f/jobs/78510813-data-engineer-i-amazon) | entry | DE | 8 | 100% | 62% | none |

## Topics the held-out postings ask for that no lesson teaches yet

- Cloud services and infrastructure as code: 6 of 10 postings
- Governance, privacy, PII, access control: 5 of 10 postings
- Testing, CI/CD, code review: 3 of 10 postings
- AI-assisted coding (Copilot, Claude Code, Cursor): 2 of 10 postings
- Data for agents: MCP, tool calling: 1 of 10 postings
- Metrics and product sense (KPIs, metric drops): 1 of 10 postings
- Query performance tuning and plans: 1 of 10 postings

## Topics counted as taught outside a lesson's primary topic

- Python for data work: py-collections, py-parse-aggregate, py-heaps-intervals, 17 Python exercises run with pytest
- Spark and PySpark coding: spark-lazy ... storage-small-files: 11 PySpark exercises run with pytest, spark track
- Communication with technical and non-technical partners: behavioral-tradeoffs, behavioral-incident
- Ambiguity and trade-offs: design-framework (clarify requirements first), behavioral-tradeoffs
- Schema evolution and drift: quality-contracts (breaking schema changes), storage-table-formats exercise (schema evolution)
