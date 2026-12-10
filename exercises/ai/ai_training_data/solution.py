"""Clean a text corpus for training: exact dedupe, near-duplicate removal, a quality filter."""

import re
from collections import Counter


def normalize(text: str) -> str:
    return " ".join(text.lower().split())


def shingles(text: str, n: int = 3) -> set[tuple[str, ...]]:
    words = re.sub(r"[^\w\s]", "", normalize(text)).split()
    if not words:
        return set()
    if len(words) < n:
        return {tuple(words)}
    return {tuple(words[i : i + n]) for i in range(len(words) - n + 1)}


def jaccard(a: set, b: set) -> float:
    if not a and not b:
        return 1.0
    return len(a & b) / len(a | b)


def passes_quality(text: str, min_words: int = 5, max_top_word_share: float = 0.3) -> bool:
    words = normalize(text).split()
    if len(words) < min_words:
        return False
    top = Counter(words).most_common(1)[0][1]
    return top / len(words) <= max_top_word_share


def clean(docs: list[str], threshold: float = 0.6) -> list[int]:
    # Exact dedupe is a set lookup. Near-dedupe here compares with every kept doc,
    # O(n^2); at scale MinHash signatures + LSH buckets find candidate pairs instead.
    seen_exact: set[str] = set()
    kept: list[tuple[int, set]] = []
    for i, text in enumerate(docs):
        if not passes_quality(text):
            continue
        key = normalize(text)
        if key in seen_exact:
            continue
        sh = shingles(text)
        if any(jaccard(sh, other) >= threshold for _, other in kept):
            continue
        seen_exact.add(key)
        kept.append((i, sh))
    return [i for i, _ in kept]
