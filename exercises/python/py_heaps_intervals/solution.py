"""Top k and intervals: the two algorithm shapes DE loops ask most."""

import heapq


def top_k(counts: dict[str, int], k: int) -> list[tuple[str, int]]:
    # heapq keeps a heap of size k while it scans: O(n log k), not a full sort.
    # Sorting key (-count, key): biggest count first, then the smaller key on ties.
    return heapq.nsmallest(k, counts.items(), key=lambda kv: (-kv[1], kv[0]))


def merge_intervals(intervals: list[tuple[int, int]]) -> list[tuple[int, int]]:
    out: list[list[int]] = []
    for start, end in sorted(intervals):
        if out and start <= out[-1][1]:
            out[-1][1] = max(out[-1][1], end)
        else:
            out.append([start, end])
    return [(s, e) for s, e in out]


def max_concurrent(intervals: list[tuple[int, int]]) -> int:
    events = [(s, 1) for s, _ in intervals] + [(e, -1) for _, e in intervals]
    running = best = 0
    for _, delta in sorted(events):  # at equal times -1 sorts before +1
        running += delta
        best = max(best, running)
    return best
