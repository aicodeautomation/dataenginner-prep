def test_top_k(impl):
    counts = {"a": 50, "b": 12, "c": 31, "d": 7, "e": 44}
    assert impl.top_k(counts, 2) == [("a", 50), ("e", 44)]
    assert impl.top_k(counts, 10)[-1] == ("d", 7)


def test_top_k_ties_by_key(impl):
    assert impl.top_k({"x": 5, "b": 5, "m": 5, "z": 1}, 2) == [("b", 5), ("m", 5)]


def test_top_k_zero(impl):
    assert impl.top_k({"a": 1}, 0) == []


def test_merge_intervals(impl):
    assert impl.merge_intervals([(8, 10), (1, 3), (2, 6), (9, 12), (15, 18)]) == [(1, 6), (8, 12), (15, 18)]
    assert impl.merge_intervals([(1, 3), (3, 5)]) == [(1, 5)]
    assert impl.merge_intervals([]) == []
    assert impl.merge_intervals([(1, 10), (2, 3)]) == [(1, 10)]


def test_max_concurrent(impl):
    assert impl.max_concurrent([(1, 3), (2, 6), (8, 10), (9, 12), (15, 18)]) == 2
    assert impl.max_concurrent([(1, 3), (3, 5)]) == 1
    assert impl.max_concurrent([(0, 10), (1, 9), (2, 8)]) == 3
    assert impl.max_concurrent([]) == 0
