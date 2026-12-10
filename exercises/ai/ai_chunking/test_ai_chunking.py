import pytest

DOC = """Intro line.
# Refunds
Refunds take five days to reach your card.
## Exceptions
Gift cards cannot be refunded at all, ever, under any policy we have.
# Empty
"""


def test_fixed_chunks_overlap(impl):
    words = list("abcdefg")
    assert impl.fixed_chunks(words, 3, 1) == [["a", "b", "c"], ["c", "d", "e"], ["e", "f", "g"]]
    assert impl.fixed_chunks(words, 4, 0) == [["a", "b", "c", "d"], ["e", "f", "g"]]
    assert impl.fixed_chunks([], 3, 1) == []


def test_fixed_chunks_rejects_bad_overlap(impl):
    with pytest.raises(ValueError):
        impl.fixed_chunks(list("abc"), 3, 3)


def test_heading_chunks(impl):
    chunks = impl.heading_chunks(DOC, max_words=8)
    assert chunks[0] == {"heading": "", "text": "Intro line."}
    assert chunks[1] == {"heading": "Refunds", "text": "Refunds take five days to reach your card."}
    exceptions = [c for c in chunks if c["heading"] == "Exceptions"]
    assert len(exceptions) == 2 and all(len(c["text"].split()) <= 8 for c in exceptions)
    assert not any(c["heading"] == "Empty" for c in chunks)
