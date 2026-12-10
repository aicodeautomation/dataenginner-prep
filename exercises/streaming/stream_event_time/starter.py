"""Count events per window by event time, not by arrival time."""


def counts_by_event_time(events: list[dict], window_s: int) -> dict[int, int]:
    """events have "event_ts" and "arrival_ts" in epoch seconds. Return {window_start: count}
    where window_start = event_ts rounded down to a multiple of window_s."""
    raise NotImplementedError


def counts_by_arrival_time(events: list[dict], window_s: int) -> dict[int, int]:
    """The same, by arrival time. Used to show the difference."""
    raise NotImplementedError
