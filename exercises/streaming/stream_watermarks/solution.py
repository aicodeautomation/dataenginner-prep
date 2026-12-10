"""Tumbling-window counts with a watermark, processed in arrival order."""


def run(events: list[int], size: int, lateness: int) -> tuple[dict[int, int], list[int]]:
    open_windows: dict[int, int] = {}
    emitted: dict[int, int] = {}
    dropped: list[int] = []
    max_ts = None
    for ts in events:
        start = ts - ts % size
        if start in emitted:          # its window is already final
            dropped.append(ts)
            continue
        open_windows[start] = open_windows.get(start, 0) + 1
        max_ts = ts if max_ts is None else max(max_ts, ts)
        watermark = max_ts - lateness
        for s in sorted(open_windows):
            if s + size <= watermark:  # the watermark passed the window end
                emitted[s] = open_windows.pop(s)
    emitted.update(open_windows)       # end of stream: flush what is left
    return emitted, dropped
