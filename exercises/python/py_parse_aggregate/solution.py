"""Parse raw purchase log lines and aggregate revenue."""

from collections import defaultdict


def parse_line(line: str) -> dict | None:
    parts = line.split()
    if len(parts) != 4:
        return None
    ts, user, action, amount = parts
    if len(ts) < 10:
        return None
    try:
        return {"day": ts[:10], "user": user, "action": action, "amount": float(amount)}
    except ValueError:
        return None


def revenue_per_day_user(lines: list[str]) -> tuple[list[tuple[str, str, float]], int]:
    seen: set[str] = set()
    revenue: dict[tuple[str, str], float] = defaultdict(float)
    skipped = 0
    for line in lines:
        line = line.strip()
        if line in seen:          # an exact repeat is a retry
            continue
        seen.add(line)
        rec = parse_line(line)
        if rec is None:
            skipped += 1
            continue
        if rec["action"] == "purchase":
            revenue[(rec["day"], rec["user"])] += rec["amount"]
    rows = [(day, user, round(total, 2)) for (day, user), total in sorted(revenue.items())]
    return rows, skipped


def forward_fill(values: list) -> list:
    last, out = None, []
    for v in values:
        if v is not None:
            last = v
        out.append(last)
    return out
