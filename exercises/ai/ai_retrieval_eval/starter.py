"""Score a retriever against a golden set.

golden maps question -> set of relevant doc ids. results maps question -> ranked list of doc ids.
"""


def recall_at_k(golden: dict[str, set[str]], results: dict[str, list[str]], k: int) -> float:
    """Mean over questions of |relevant in top k| / |relevant|. A question with no results scores 0."""
    raise NotImplementedError


def mrr(golden: dict[str, set[str]], results: dict[str, list[str]]) -> float:
    """Mean reciprocal rank of the first relevant doc (0 when none is retrieved)."""
    raise NotImplementedError
