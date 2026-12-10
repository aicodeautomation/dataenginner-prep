"""Batch texts for an embedding API.

The API takes at most `max_items` texts and `max_tokens` tokens per request.
Approximate tokens as len(text.split()). A single text over max_tokens must be
truncated to its first max_tokens words (and reported), never sent whole.
"""


def make_batches(texts: list[str], max_items: int, max_tokens: int) -> tuple[list[list[str]], list[int]]:
    """Return (batches, truncated): batches keep input order and respect both limits;
    truncated lists the input indexes that were cut."""
    raise NotImplementedError
