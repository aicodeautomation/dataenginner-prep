"""Batch texts for an embedding API under item and token limits."""


def make_batches(texts: list[str], max_items: int, max_tokens: int) -> tuple[list[list[str]], list[int]]:
    batches: list[list[str]] = []
    truncated: list[int] = []
    current: list[str] = []
    tokens = 0
    for i, text in enumerate(texts):
        words = text.split()
        if len(words) > max_tokens:
            words = words[:max_tokens]
            text = " ".join(words)
            truncated.append(i)
        n = len(words)
        if current and (len(current) == max_items or tokens + n > max_tokens):
            batches.append(current)
            current, tokens = [], 0
        current.append(text)
        tokens += n
    if current:
        batches.append(current)
    return batches, truncated
