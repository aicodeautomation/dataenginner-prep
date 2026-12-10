import math

GOLDEN = {"q1": {"d1"}, "q2": {"d4", "d5"}, "q3": {"d9"}}
RESULTS = {"q1": ["d1", "d2", "d3"], "q2": ["d6", "d5", "d7"], "q3": ["d8", "d7", "d6"]}


def test_recall_at_k(impl):
    assert math.isclose(impl.recall_at_k(GOLDEN, RESULTS, 3), (1 + 0.5 + 0) / 3)
    assert math.isclose(impl.recall_at_k(GOLDEN, RESULTS, 1), (1 + 0 + 0) / 3)


def test_mrr(impl):
    assert math.isclose(impl.mrr(GOLDEN, RESULTS), (1 + 1 / 2 + 0) / 3)


def test_missing_results_score_zero(impl):
    assert impl.recall_at_k({"q": {"d"}}, {}, 5) == 0
    assert impl.mrr({"q": {"d"}}, {}) == 0
