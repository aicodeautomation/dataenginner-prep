"""Tumbling-window counts with a watermark, processed in arrival order.

The watermark is the max event time seen so far minus `lateness`. A window
[start, start + size) is emitted (final) once the watermark reaches its end.
An event for a window that has already been emitted is too late and dropped.
"""


def run(events: list[int], size: int, lateness: int) -> tuple[dict[int, int], list[int]]:
    """events are event timestamps in arrival order. Return (emitted, dropped):
    emitted maps window_start -> final count for every window emitted during the stream,
    plus all still-open windows flushed at the end; dropped lists late event timestamps in arrival order."""
    raise NotImplementedError
