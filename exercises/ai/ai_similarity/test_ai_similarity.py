import math

import pytest


def test_dot_and_cosine(impl):
    assert impl.dot([1, 2], [3, 4]) == 11
    assert math.isclose(impl.cosine([1, 0], [0, 1]), 0.0)
    assert math.isclose(impl.cosine([1, 1], [2, 2]), 1.0)


def test_cosine_ignores_length_but_dot_does_not(impl):
    assert impl.dot([10, 0], [1, 0]) > impl.dot([1, 0], [1, 0])
    assert math.isclose(impl.cosine([10, 0], [1, 0]), impl.cosine([1, 0], [1, 0]))


def test_errors(impl):
    with pytest.raises(ValueError):
        impl.cosine([0, 0], [1, 1])
    with pytest.raises(ValueError):
        impl.dot([1, 2, 3], [1, 2])


def test_top_k(impl):
    docs = {"refunds": [0.9, 0.1], "shipping": [0.1, 0.9], "returns": [0.8, 0.3], "dup": [1.8, 0.2]}
    assert impl.top_k([1.0, 0.1], docs, 2) == ["dup", "refunds"]
