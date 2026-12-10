"""Tumbling, sliding and session windows over event timestamps (seconds)."""


def tumbling(ts: list[int], size: int) -> dict[int, int]:
    """{window_start: count} for fixed, non-overlapping windows [start, start + size)."""
    raise NotImplementedError


def sliding(ts: list[int], size: int, slide: int) -> dict[int, int]:
    """{window_start: count} for windows [start, start + size) starting every `slide` seconds.
    Only windows that contain at least one event appear. Window starts are multiples of slide."""
    raise NotImplementedError


def sessions(ts: list[int], gap: int) -> list[tuple[int, int, int]]:
    """Session windows: a new session starts when the gap since the previous event is MORE than `gap`.
    Return (first_ts, last_ts, count) per session, in time order. Input may be unsorted."""
    raise NotImplementedError
