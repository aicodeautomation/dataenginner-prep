def _tokens(batch):
    return sum(len(t.split()) for t in batch)


def test_respects_both_limits_and_order(impl):
    texts = ["a b c", "d e", "f", "g h i j", "k"]
    batches, truncated = impl.make_batches(texts, max_items=2, max_tokens=5)
    assert batches == [["a b c", "d e"], ["f", "g h i j"], ["k"]]
    assert truncated == []
    assert all(len(b) <= 2 and _tokens(b) <= 5 for b in batches)


def test_truncates_oversized_text(impl):
    batches, truncated = impl.make_batches(["one two three four five six", "x"], max_items=8, max_tokens=4)
    assert truncated == [0]
    assert batches[0][0] == "one two three four"
    assert all(_tokens(b) <= 4 for b in batches)


def test_empty(impl):
    assert impl.make_batches([], 4, 10) == ([], [])
