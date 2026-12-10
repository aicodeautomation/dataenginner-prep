"""Parse raw purchase log lines and aggregate revenue.

A line looks like: "2026-03-01T10:02Z u1 purchase 19.99". Anything else is junk.
An identical line seen twice is a producer retry and counts once.
"""


def parse_line(line: str) -> dict | None:
    """Return {"day", "user", "action", "amount"} or None if the line is malformed."""
    raise NotImplementedError


def revenue_per_day_user(lines: list[str]) -> tuple[list[tuple[str, str, float]], int]:
    """Return (rows, skipped): rows are (day, user, revenue) sorted by day then user,
    revenue rounded to 2 decimals, only 'purchase' actions; skipped counts malformed lines."""
    raise NotImplementedError


def forward_fill(values: list) -> list:
    """Replace each None with the last non-None value before it. Leading Nones stay None."""
    raise NotImplementedError
