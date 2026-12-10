"""Clickstream counting with dicts and sets. Events are dicts: {"user": str, "action": "view" | "click"}."""


def views_per_user(events: list[dict]) -> dict[str, int]:
    """Number of 'view' events per user. Users with no views are absent."""
    raise NotImplementedError


def never_clicked(events: list[dict]) -> set[str]:
    """Users who viewed at least once and never clicked."""
    raise NotImplementedError


def top_users(events: list[dict], k: int) -> list[tuple[str, int]]:
    """The k users with the most events of any kind, as (user, count), most first; ties by user id."""
    raise NotImplementedError
