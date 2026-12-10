"""Compare the matrix with the app's lessons and write the gap table.

Usage: python research/build_gaps.py   (after build_matrix.py)
Writes research/gaps.md and research/gaps.json.

Rules, applied in this order:
  MERGE  the lesson is listed in lesson_map.MERGED: interview reports ask the two as one question.
  CUT    a built lesson with no direct mention in any source, whose topic weight is under 0.30,
         and that no kept lesson needs as a prerequisite.
  KEEP   any other built lesson.
  ADD    a new lesson for a topic with weight >= 0.10, or >= 2 direct mentions, that no built lesson covers.
Roadmap (planned, unbuilt) items with no direct mention are cut from the roadmap as well.
"""

from __future__ import annotations

import json
import re
from pathlib import Path

from build_matrix import build
from lesson_map import ADDED, BUILT, BUILT_FROM_ROADMAP, MERGED, PLANNED

ROOT = Path(__file__).parent
# Prerequisites in the app (lesson -> lessons it builds on), copied from src/lessons/tracks.
PREREQS = json.loads((ROOT / "prereqs.json").read_text())


def mentions(sources: list[dict], pats: list[str]) -> list[str]:
    return [s["id"] for s in sources if any(re.search(p, s["body"].lower()) for p in pats)]


# How the curriculum handles topics that have no lesson of their own.
OPEN_TOPIC_STATUS = {
    "python": "taught by the Python coding track and practiced in 17 pytest exercises",
    "pyspark": "practiced in the 11 PySpark exercises of the Spark, pipelines and storage tracks",
    "communication": "practiced in behavioral-incident and behavioral-tradeoffs",
    "ambiguity": "practiced in design-framework (clarify first) and behavioral-tradeoffs",
    "schema_evolution": "practiced in quality-contracts (breaking changes); roadmap P1 item",
    "metrics_product": "roadmap P1: retention and cohorts, funnels and conversion rates",
    "sql_perf": "roadmap P1: reading a plan, pruning and pushdown",
    "ai_assisted": "roadmap P1: coding with an AI assistant",
    "agents_mcp": "roadmap P1: data access for agents, MCP and governed tools",
    "semantic_layer": "roadmap P1: semantic layers and shared metric definitions",
    "governance": "roadmap P1: PII, masking, access control and GDPR deletes; needs a lesson",
}


def main() -> None:
    from build_matrix import load

    matrix = build()
    weights = {r["topic"]: r["weight"] for r in matrix["topics"]}
    labels = {r["topic"]: r["label"] for r in matrix["topics"]}
    sources = load(ROOT / "sources")
    rows = []
    evidence = {lid: mentions(sources, pats) for lid, (_, pats) in BUILT.items()}
    needed = {p for lid, ps in PREREQS.items() for p in ps if evidence.get(lid)}
    for lid, (topic, _) in BUILT.items():
        ev = evidence[lid]
        if lid in MERGED:
            action, why = "merge", f"into `{MERGED[lid]}`: asked as one question"
        elif not ev and weights[topic] < 0.30 and lid not in needed:
            action, why = "cut", "no direct mention, low topic weight, not a prerequisite"
        else:
            action = "keep"
            why = f"{len(ev)} direct mentions" if ev else "prerequisite of a lesson with evidence"
        rows.append({"lesson": lid, "action": action, "topic": topic, "label": labels[topic], "weight": weights[topic], "n": len(ev), "ids": ev, "why": why})
    for lid, (topic, pats) in ADDED.items():
        ev = mentions(sources, pats)
        rows.append({"lesson": lid, "action": "add", "topic": topic, "label": labels[topic], "weight": weights[topic], "n": len(ev), "ids": ev, "why": f"topic weight {weights[topic]:.2f}, no lesson before"})
    order = {"add": 0, "keep": 1, "merge": 2, "cut": 3}
    rows.sort(key=lambda r: (order[r["action"]], -r["weight"], -r["n"]))
    (ROOT / "gaps.json").write_text(json.dumps(rows, indent=2) + "\n")
    out = [
        "# Gap table",
        "",
        "Weight is the topic's interview weight from the matrix. Evidence is the number of the 36 sources that mention the lesson's own idea, with their ids (see matrix.md for links).",
        "",
        "| Action | Lesson | Topic | Weight | Evidence | Sources | Why |",
        "|---|---|---|---|---|---|---|",
    ]
    for r in rows:
        ids = ", ".join(r["ids"][:8]) + (" …" if len(r["ids"]) > 8 else "")
        out.append(f"| **{r['action']}** | `{r['lesson']}` | {r['label']} | {r['weight']:.2f} | {r['n']}/36 | {ids or '–'} | {r['why']} |")
    (ROOT / "gaps.md").write_text("\n".join(out) + "\n")
    planned = {t: mentions(sources, p) for t, p in PLANNED.items()}
    out += ["", "## Roadmap (lessons not built yet)", "", "Roadmap items with no direct mention are cut. One mention makes an item P2, two or more P1.", "",
            "| Action | Roadmap item | Evidence | Sources |", "|---|---|---|---|"]
    for t, ids in sorted(planned.items(), key=lambda kv: (len(kv[1]) == 0, -len(kv[1]))):
        act = f"built as `{BUILT_FROM_ROADMAP[t]}`" if t in BUILT_FROM_ROADMAP else "cut" if not ids else ("keep P1" if len(ids) >= 2 else "keep P2")
        out.append(f"| **{act}** | {t} | {len(ids)}/36 | {', '.join(ids) or '–'} |")
    taught = {topic for topic, _ in BUILT.values()} | {topic for topic, _ in ADDED.values()}
    open_topics = sorted((t for t in weights if t not in taught), key=lambda t: -weights[t])
    out += ["", "## Topics with no lesson of their own", "",
            "Topics from the matrix that no lesson has as its main topic, by weight. Some are practiced inside other",
            "lessons (noted); the rest are the next candidates to add.", "",
            "| Topic | Weight | Status |", "|---|---|---|"]
    for t in open_topics:
        out.append(f"| {labels[t]} | {weights[t]:.2f} | {OPEN_TOPIC_STATUS.get(t, 'not taught yet: next to add')} |")
    (ROOT / "gaps.md").write_text("\n".join(out) + "\n")
    write_ts(matrix, rows, planned)
    for r in rows:
        print(f"{r['action']:<5} {r['lesson']:<28} w={r['weight']:.2f} n={r['n']:>2}  {r['why']}")


# Which codebook topics set each track's weight (the highest of them).
TRACK_TOPICS = {
    "sql": ["sql_core", "sql_windows", "sql_patterns", "sql_perf"],
    "python": ["python", "python_data", "dsa"],
    "pipelines": ["etl_elt", "incremental_idempotent", "orchestration", "cdc", "elt_tools", "data_quality", "data_contracts", "observability"],
    "modeling": ["modeling_general", "dimensional", "scd", "metrics_product", "schema_evolution"],
    "streaming": ["streaming", "stream_semantics"],
    "spark": ["pyspark", "spark_internals"],
    "system-design": ["pipeline_design", "cost", "cloud_iac"],
    "storage": ["warehouse", "storage_layout", "lakehouse"],
    "behavioral": ["ownership_leadership", "incidents_debugging", "communication", "ambiguity"],
    "ai": ["rag_embeddings", "llm_training_data", "ml_features", "llm_eval", "agents_mcp"],
}


def write_ts(matrix: dict, rows: list[dict], planned: dict[str, list[str]]) -> None:
    weights = {r["topic"]: r["weight"] for r in matrix["topics"]}
    track = {t: max(weights[x] for x in xs) for t, xs in TRACK_TOPICS.items()}
    lessons = {r["lesson"]: r for r in rows if r["action"] in ("keep", "add")}
    lines = [
        "// Generated by research/build_gaps.py from the interview study. Do not edit by hand.",
        "",
        "export type LessonEvidence = { topic: string; weight: number; sources: number; ids: string[] }",
        "",
        f"export const STUDY = {json.dumps(matrix['counts']['sources'])} as const",
        "",
        "/** Interview weight per track: the highest weight among the topics the track teaches. */",
        "export const TRACK_WEIGHT: Record<string, number> = " + json.dumps({k: round(v, 3) for k, v in track.items()}, indent=2),
        "",
        "/** Per lesson: the topic it answers, that topic's weight, and the sources that mention the lesson's idea. */",
        "export const LESSON_EVIDENCE: Record<string, LessonEvidence> = {",
    ]
    for lid, r in lessons.items():
        lines.append(f"  '{lid}': {{ topic: {json.dumps(r['label'])}, weight: {r['weight']}, sources: {r['n']}, ids: {json.dumps(r['ids'])} }},")
    lines += ["}", "", "/** Lessons folded into another lesson, so old links still land. */", "export const MERGED_INTO: Record<string, string> = " + json.dumps(MERGED, indent=2), "",
              "/** Roadmap items and how many sources mention them. Zero means cut. */", "export const PLANNED_EVIDENCE: Record<string, number> = {"]
    for t, ids in planned.items():
        lines.append(f"  {json.dumps(t)}: {len(ids)},")
    lines += ["}", ""]
    (ROOT.parent / "src" / "lessons" / "evidence.generated.ts").write_text("\n".join(lines))


if __name__ == "__main__":
    main()
