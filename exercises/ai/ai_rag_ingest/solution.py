"""Plan the upserts and deletes that keep a vector index in sync with a document store."""

import hashlib


def content_hash(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def plan_sync(docs: dict[str, list[str]], index: dict[str, str]) -> tuple[dict[str, str], list[str]]:
    wanted: dict[str, str] = {}
    for doc_id, chunks in docs.items():
        for n, text in enumerate(chunks):
            wanted[f"{doc_id}#{n}"] = text
    upserts = {cid: text for cid, text in wanted.items() if index.get(cid) != content_hash(text)}
    deletes = sorted(cid for cid in index if cid not in wanted)
    return upserts, deletes
