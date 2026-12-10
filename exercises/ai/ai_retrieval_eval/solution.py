"""Score a retriever against a golden set."""


def recall_at_k(golden: dict[str, set[str]], results: dict[str, list[str]], k: int) -> float:
    if not golden:
        return 0.0
    total = 0.0
    for q, relevant in golden.items():
        top = results.get(q, [])[:k]
        total += len(relevant.intersection(top)) / len(relevant) if relevant else 0.0
    return total / len(golden)


def mrr(golden: dict[str, set[str]], results: dict[str, list[str]]) -> float:
    if not golden:
        return 0.0
    total = 0.0
    for q, relevant in golden.items():
        for rank, doc_id in enumerate(results.get(q, []), start=1):
            if doc_id in relevant:
                total += 1.0 / rank
                break
    return total / len(golden)
