"""Chunk documents for retrieval."""


def fixed_chunks(words: list[str], size: int, overlap: int) -> list[list[str]]:
    if not 0 <= overlap < size:
        raise ValueError("need 0 <= overlap < size")
    step = size - overlap
    out = []
    for start in range(0, len(words), step):
        out.append(words[start : start + size])
        if start + size >= len(words):
            break
    return out


def heading_chunks(markdown: str, max_words: int) -> list[dict]:
    sections: list[tuple[str, list[str]]] = [("", [])]
    for line in markdown.splitlines():
        if line.startswith("# ") or line.startswith("## "):
            sections.append((line.lstrip("#").strip(), []))
        else:
            sections[-1][1].extend(line.split())
    out = []
    for heading, words in sections:
        for start in range(0, len(words), max_words):
            out.append({"heading": heading, "text": " ".join(words[start : start + max_words])})
    return out
