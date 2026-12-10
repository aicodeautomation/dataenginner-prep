"""Clickstream counting with dicts and sets. Events are dicts: {"user": str, "action": "view" | "click"}."""

from collections import Counter


def views_per_user(events: list[dict]) -> dict[str, int]:
    """Number of 'view' events per user. One pass, O(n)."""
    return dict(Counter(e["user"] for e in events if e["action"] == "view"))


def never_clicked(events: list[dict]) -> set[str]:
    """Set difference: viewers minus clickers. Two passes, O(n)."""
    viewers = {e["user"] for e in events if e["action"] == "view"}
    clickers = {e["user"] for e in events if e["action"] == "click"}
    return viewers - clickers


def top_users(events: list[dict], k: int) -> list[tuple[str, int]]:
    """Count once, then sort the (much smaller) per-user counts. Ties broken by user id."""
    counts = Counter(e["user"] for e in events)
    return sorted(counts.items(), key=lambda kv: (-kv[1], kv[0]))[:k]
