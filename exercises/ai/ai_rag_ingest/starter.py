"""Plan the upserts and deletes that keep a vector index in sync with a document store.

index maps chunk_id -> content_hash for what is already embedded.
A chunk id is f"{doc_id}#{n}" for the n-th chunk of a doc. Only changed chunks
should be re-embedded (embedding costs money); chunks that disappeared must be deleted.
"""


def plan_sync(docs: dict[str, list[str]], index: dict[str, str]) -> tuple[dict[str, str], list[str]]:
    """docs maps doc_id -> list of chunk texts. Return (upserts, deletes):
    upserts maps chunk_id -> text for new or changed chunks; deletes is a sorted list of chunk_ids."""
    raise NotImplementedError


def content_hash(text: str) -> str:
    """A stable hash of the chunk text, used to detect changes."""
    raise NotImplementedError
