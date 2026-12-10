"""Chunk documents for retrieval."""


def fixed_chunks(words: list[str], size: int, overlap: int) -> list[list[str]]:
    """Windows of `size` words, each starting `size - overlap` after the previous.
    The last chunk may be shorter. Raise ValueError unless 0 <= overlap < size."""
    raise NotImplementedError


def heading_chunks(markdown: str, max_words: int) -> list[dict]:
    """Split on markdown headings ('# ' or '## '). Each chunk is {"heading", "text"}.
    A section longer than max_words is split into consecutive pieces with the same heading.
    Text before the first heading gets heading ''. Empty sections are skipped."""
    raise NotImplementedError
