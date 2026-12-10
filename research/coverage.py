"""Score how well the curriculum covers the 10 held-out postings.

Usage: python research/coverage.py
Reads research/holdout/*.txt, codes each posting with the same frozen codebook
used for the matrix, and checks every topic it asks for against the topics the
curriculum teaches. Writes research/coverage.json and research/coverage.md.

Coverage of a posting = topics it mentions that a lesson teaches / topics it mentions.
The headline score is the mean over the 10 postings. The same score is computed
for the curriculum as it was before this change, using the same rules.
"""

from __future__ import annotations

import json
from pathlib import Path

from build_matrix import code, parse
from codebook import TOPICS
from lesson_map import ADDED, BUILT

ROOT = Path(__file__).parent

# Topics a lesson teaches beyond its primary topic, each with the lessons that do it.
# Only listed where the lesson or its exercise teaches the topic directly.
SECONDARY_AFTER: dict[str, list[str]] = {
    "python": ["py-collections", "py-parse-aggregate", "py-heaps-intervals", "17 Python exercises run with pytest"],
    "pyspark": ["spark-lazy ... storage-small-files: 11 PySpark exercises run with pytest", "spark track"],
    "communication": ["behavioral-tradeoffs", "behavioral-incident"],
    "ambiguity": ["design-framework (clarify requirements first)", "behavioral-tradeoffs"],
    "schema_evolution": ["quality-contracts (breaking schema changes)", "storage-table-formats exercise (schema evolution)"],
}
SECONDARY_BEFORE: dict[str, list[str]] = {
    # The Spark track taught Spark before this change, without runnable PySpark code.
    "pyspark": ["spark track"],
}


def taught(after: bool) -> set[str]:
    # Merged lessons still teach their topic inside the lesson they were folded into.
    topics = {topic for topic, _ in BUILT.values()}
    if after:
        return topics | {topic for topic, _ in ADDED.values()} | set(SECONDARY_AFTER)
    return topics | set(SECONDARY_BEFORE)


def load_holdout() -> list[dict]:
    postings = []
    for path in sorted((ROOT / "holdout").glob("*.txt")):
        p = parse(path)
        # The "replaces:" line records which held-out posting failed to load; it is not posting text.
        p["body"] = "\n".join(line for line in p["body"].splitlines() if not line.startswith("replaces:"))
        p["topics"] = sorted(code(p["body"]))
        postings.append(p)
    return postings


def score(postings: list[dict], covered: set[str]) -> dict:
    rows = []
    for p in postings:
        hit = [t for t in p["topics"] if t in covered]
        miss = [t for t in p["topics"] if t not in covered]
        rows.append({"id": p["id"], "company": p["company"], "title": p["title"], "seniority": p["seniority"],
                     "role": p["role"], "url": p["url"], "mentioned": len(p["topics"]), "covered": hit, "missing": miss,
                     "coverage": len(hit) / len(p["topics"]) if p["topics"] else 1.0})
    total = sum(r["mentioned"] for r in rows)
    return {
        "mean": sum(r["coverage"] for r in rows) / len(rows),
        "pooled": sum(len(r["covered"]) for r in rows) / total,
        "rows": rows,
    }


def main() -> None:
    postings = load_holdout()
    assert len(postings) == 10, f"expected 10 held-out postings, found {len(postings)}"
    after = score(postings, taught(after=True))
    before = score(postings, taught(after=False))
    strict = score(postings, {topic for topic, _ in BUILT.values()} | {topic for topic, _ in ADDED.values()})
    misses: dict[str, int] = {}
    for r in after["rows"]:
        for t in r["missing"]:
            misses[t] = misses.get(t, 0) + 1
    out = {"after": after, "before": before, "strict_after": {"mean": strict["mean"], "pooled": strict["pooled"]}, "missing_after": dict(sorted(misses.items(), key=lambda kv: (-kv[1], kv[0])))}
    (ROOT / "coverage.json").write_text(json.dumps(out, indent=2) + "\n")

    lines = [
        "# Coverage of the 10 held-out postings",
        "",
        "The 10 postings were picked at random (seed 2026) before any source was coded, and were not read",
        "until the curriculum was built. Each is coded with the same frozen codebook as the matrix.",
        "Coverage of a posting is the share of the topics it asks for that a lesson teaches.",
        "",
        f"**Score after this change: {after['mean']:.0%}** (mean of the 10 postings; pooled over all mentions {after['pooled']:.0%}).",
        f"The curriculum before this change scores {before['mean']:.0%} on the same postings (pooled {before['pooled']:.0%}).",
        f"Counting only each lesson's primary topic (no secondary coverage below), the score is {strict['mean']:.0%}.",
        "",
        "Two held-out postings did not load and were replaced by rule before their text was read:",
        "P07 (Workable, page error) by the first loadable single data engineering posting from a new company in a",
        "search for '\"data engineer\" job posting 2026 greenhouse' (Cortex; the Greenhouse result above it failed to load),",
        "and P21 (Index Ventures, empty template) by the first such result for '\"senior data engineer\" job 2026 lever.co' (H1).",
        "",
        "| Posting | Seniority | Role | Topics asked | Covered after | Before | Not covered |",
        "|---|---|---|---|---|---|---|",
    ]
    for a, b in zip(after["rows"], before["rows"]):
        missing = ", ".join(TOPICS[t][1] for t in a["missing"]) or "none"
        lines.append(f"| [{a['company']}, {a['title']}]({a['url']}) | {a['seniority']} | {a['role']} | {a['mentioned']} | "
                     f"{a['coverage']:.0%} | {b['coverage']:.0%} | {missing} |")
    lines += ["", "## Topics the held-out postings ask for that no lesson teaches yet", ""]
    lines += [f"- {TOPICS[t][1]}: {n} of 10 postings" for t, n in out["missing_after"].items()]
    lines += ["", "## Topics counted as taught outside a lesson's primary topic", ""]
    lines += [f"- {TOPICS[t][1]}: {', '.join(ls)}" for t, ls in SECONDARY_AFTER.items()]
    (ROOT / "coverage.md").write_text("\n".join(lines) + "\n")
    print("\n".join(lines))


if __name__ == "__main__":
    main()
