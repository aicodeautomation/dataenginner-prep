import math


def test_doc_in_both_lists_wins(impl):
    bm25 = ["sku-123", "refunds", "shipping"]
    vector = ["refunds", "returns", "sku-123"]
    fused = impl.rrf([bm25, vector], k=60)
    assert [d for d, _ in fused[:2]] == ["refunds", "sku-123"]
    assert math.isclose(dict(fused)["refunds"], 1 / 62 + 1 / 61)


def test_top_n_and_single_list(impl):
    assert [d for d, _ in impl.rrf([["a", "b", "c"]], top_n=2)] == ["a", "b"]


def test_ties_by_id(impl):
    assert [d for d, _ in impl.rrf([["b"], ["a"]])] == ["a", "b"]
