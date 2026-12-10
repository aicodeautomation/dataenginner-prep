"""Tumbling, sliding and session windows over event timestamps (seconds)."""

from collections import Counter


def tumbling(ts: list[int], size: int) -> dict[int, int]:
    return dict(Counter(t - t % size for t in ts))


def sliding(ts: list[int], size: int, slide: int) -> dict[int, int]:
    counts: Counter[int] = Counter()
    for t in ts:
        # Every window start s (a multiple of slide) with s <= t < s + size.
        last = t - t % slide
        start = last
        while start > t - size:
            counts[start] += 1
            start -= slide
    return dict(counts)


def sessions(ts: list[int], gap: int) -> list[tuple[int, int, int]]:
    out: list[list[int]] = []
    for t in sorted(ts):
        if out and t - out[-1][1] <= gap:
            out[-1][1] = t
            out[-1][2] += 1
        else:
            out.append([t, t, 1])
    return [tuple(s) for s in out]
