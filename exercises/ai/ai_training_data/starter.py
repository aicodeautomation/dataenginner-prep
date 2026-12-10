"""Clean a text corpus for training: exact dedupe, near-duplicate removal, a quality filter."""


def normalize(text: str) -> str:
    """Lowercase and collapse whitespace."""
    raise NotImplementedError


def shingles(text: str, n: int = 3) -> set[tuple[str, ...]]:
    """Word n-grams of the normalized text with punctuation removed. A text shorter than n words
    gives a single shingle of all its words (or an empty set for empty text)."""
    raise NotImplementedError


def jaccard(a: set, b: set) -> float:
    raise NotImplementedError


def passes_quality(text: str, min_words: int = 5, max_top_word_share: float = 0.3) -> bool:
    """False if the text has fewer than min_words words, or one word makes up more than
    max_top_word_share of all words (repetitive spam)."""
    raise NotImplementedError


def clean(docs: list[str], threshold: float = 0.6) -> list[int]:
    """Indexes of the docs to keep, in order: drop docs failing quality, exact duplicates (after
    normalize) and near duplicates (Jaccard of 3-word shingles >= threshold) of an earlier kept doc."""
    raise NotImplementedError
