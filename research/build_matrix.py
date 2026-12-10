"""Code the collected sources into a topic frequency matrix.

Usage: python research/build_matrix.py
Reads research/sources/*.txt, writes research/matrix.json and research/matrix.md.
Held-out postings live in research/holdout/ and are never read here.
"""

from __future__ import annotations

import json
import re
from pathlib import Path

from codebook import STAGES, TOPICS

ROOT = Path(__file__).parent
SENIORITY = ["entry", "mid", "senior", "staff+", "unspecified"]


def parse(path: Path) -> dict:
    lines = path.read_text().splitlines()
    meta = {"id": lines[0].split(": ", 1)[1], "url": lines[1].split(": ", 1)[1]}
    for part in lines[2].split(" | "):
        key, value = part.split(": ", 1)
        meta[key.strip()] = value.strip()
    meta["body"] = "\n".join(lines[3:])
    meta["kind"] = "posting" if meta["type"] == "posting" else "interview"
    return meta


def code(body: str) -> set[str]:
    text = body.lower()
    return {tid for tid, (_, _, pats) in TOPICS.items() if any(re.search(p, text) for p in pats)}


def load(folder: Path) -> list[dict]:
    sources = [parse(p) for p in sorted(folder.glob("*.txt"))]
    for s in sources:
        s["topics"] = sorted(code(s["body"]))
    return sources


def share(sources: list[dict], tid: str) -> float | None:
    if not sources:
        return None
    return sum(tid in s["topics"] for s in sources) / len(sources)


def build() -> dict:
    sources = load(ROOT / "sources")
    postings = [s for s in sources if s["kind"] == "posting"]
    interviews = [s for s in sources if s["kind"] == "interview"]
    rows = []
    for tid, (stage, label, _) in TOPICS.items():
        p, i = share(postings, tid), share(interviews, tid)
        row = {
            "topic": tid,
            "stage": stage,
            "label": label,
            "n": sum(tid in s["topics"] for s in sources),
            "postings": p,
            "interviews": i,
            # Interview weight: what is asked (interview reports) and what is required (postings), equally.
            "weight": round((p + i) / 2, 3),
            "by_seniority": {lvl: share([s for s in sources if s["seniority"] == lvl], tid) for lvl in SENIORITY},
            "ai_de": share([s for s in sources if s["role"] == "AI-DE"], tid),
            "de": share([s for s in sources if s["role"] == "DE"], tid),
        }
        rows.append(row)
    rows.sort(key=lambda r: -r["weight"])
    stage_weight = {}
    for stage in STAGES:
        tids = [t for t, (st, _, _) in TOPICS.items() if st == stage]
        stage_weight[stage] = {
            "interviews": sum(any(t in s["topics"] for t in tids) for s in interviews) / len(interviews),
            "postings": sum(any(t in s["topics"] for t in tids) for s in postings) / len(postings),
        }
    return {
        "counts": {
            "sources": len(sources),
            "postings": len(postings),
            "interviews": len(interviews),
            "seniority": {lvl: sum(s["seniority"] == lvl for s in sources) for lvl in SENIORITY},
            "ai_de": sum(s["role"] == "AI-DE" for s in sources),
        },
        "stage_weight": stage_weight,
        "topics": rows,
        "sources": [{k: s[k] for k in ("id", "url", "kind", "company", "title", "seniority", "role", "date", "topics") if k in s} for s in sources],
    }


def pct(x: float | None) -> str:
    return "–" if x is None else f"{round(x * 100)}%"


def to_markdown(m: dict) -> str:
    c = m["counts"]
    out = [
        "# Topic frequency matrix",
        "",
        f"{c['sources']} sources: {c['postings']} job postings and {c['interviews']} interview reports or guides "
        f"({c['ai_de']} AI data engineer). Seniority: "
        + ", ".join(f"{k} {v}" for k, v in c["seniority"].items())
        + ".",
        "",
        "Each cell is the share of sources in that column that mention the topic. "
        "**Weight** is the mean of the posting share and the interview share, and is the order the curriculum follows.",
        "",
        "## Stage weight",
        "",
        "| Stage | Interview reports | Postings |",
        "|---|---|---|",
    ]
    for stage, w in m["stage_weight"].items():
        out.append(f"| {stage} | {pct(w['interviews'])} | {pct(w['postings'])} |")
    out += [
        "",
        "## Topics by stage and seniority",
        "",
        "| Stage | Topic | Weight | Interviews | Postings | Entry | Mid | Senior | Staff+ | AI-DE |",
        "|---|---|---|---|---|---|---|---|---|---|",
    ]
    for stage in STAGES:
        for r in [r for r in m["topics"] if r["stage"] == stage]:
            s = r["by_seniority"]
            out.append(
                f"| {stage} | {r['label']} | **{pct(r['weight'])}** | {pct(r['interviews'])} | {pct(r['postings'])} | "
                f"{pct(s['entry'])} | {pct(s['mid'])} | {pct(s['senior'])} | {pct(s['staff+'])} | {pct(r['ai_de'])} |"
            )
    out += ["", "## Sources", "", "| ID | Kind | Company | Title | Seniority | Date |", "|---|---|---|---|---|---|"]
    for s in m["sources"]:
        out.append(f"| {s['id']} | {s['kind']} | {s['company']} | [{s['title']}]({s['url']}) | {s['seniority']} | {s.get('date', '–')} |")
    return "\n".join(out) + "\n"


if __name__ == "__main__":
    matrix = build()
    (ROOT / "matrix.json").write_text(json.dumps(matrix, indent=2) + "\n")
    (ROOT / "matrix.md").write_text(to_markdown(matrix))
    for r in matrix["topics"]:
        print(f"{r['weight']:.2f}  {r['stage']:<14} {r['topic']:<24} I={pct(r['interviews']):>4} P={pct(r['postings']):>4}")
