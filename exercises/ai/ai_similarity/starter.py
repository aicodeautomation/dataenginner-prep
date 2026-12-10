"""Vector similarity without numpy, as you would write it on a whiteboard."""


def dot(a: list[float], b: list[float]) -> float:
    raise NotImplementedError


def cosine(a: list[float], b: list[float]) -> float:
    """Cosine similarity. Raise ValueError for a zero vector or mismatched dimensions."""
    raise NotImplementedError


def top_k(query: list[float], docs: dict[str, list[float]], k: int) -> list[str]:
    """Ids of the k docs most cosine-similar to the query, best first; ties by id."""
    raise NotImplementedError
