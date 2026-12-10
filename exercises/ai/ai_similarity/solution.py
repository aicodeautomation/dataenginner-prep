"""Vector similarity without numpy."""

import heapq
import math


def dot(a: list[float], b: list[float]) -> float:
    if len(a) != len(b):
        raise ValueError("dimension mismatch")
    return sum(x * y for x, y in zip(a, b))


def cosine(a: list[float], b: list[float]) -> float:
    na, nb = math.sqrt(dot(a, a)), math.sqrt(dot(b, b))
    if na == 0 or nb == 0:
        raise ValueError("zero vector")
    return dot(a, b) / (na * nb)


def top_k(query: list[float], docs: dict[str, list[float]], k: int) -> list[str]:
    scored = ((cosine(query, vec), doc_id) for doc_id, vec in docs.items())
    return [doc_id for _, doc_id in heapq.nsmallest(k, scored, key=lambda s: (-s[0], s[1]))]
