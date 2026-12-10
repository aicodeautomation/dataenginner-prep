"""Fuse keyword and vector rankings with reciprocal rank fusion (RRF)."""


def rrf(rankings: list[list[str]], k: int = 60, top_n: int | None = None) -> list[tuple[str, float]]:
    """Each ranking is a list of doc ids, best first. score(d) = sum over rankings of 1 / (k + rank),
    with rank starting at 1. Return (doc_id, score) sorted by score desc, ties by doc_id, cut to top_n."""
    raise NotImplementedError
