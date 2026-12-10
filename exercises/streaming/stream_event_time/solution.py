"""Count events per window by event time, not by arrival time."""

from collections import Counter


def _bucket(ts: int, window_s: int) -> int:
    return ts - ts % window_s


def counts_by_event_time(events: list[dict], window_s: int) -> dict[int, int]:
    return dict(Counter(_bucket(e["event_ts"], window_s) for e in events))


def counts_by_arrival_time(events: list[dict], window_s: int) -> dict[int, int]:
    return dict(Counter(_bucket(e["arrival_ts"], window_s) for e in events))
