DOCS = [
    "How to reset your password in three easy steps.",
    "How to reset your  password in three easy steps!",
    "buy now buy now buy now buy now cheap pills",
    "Contact support to request a refund for an order.",
    "HOW TO RESET YOUR PASSWORD IN THREE EASY STEPS.",
    "Too short.",
]


def test_normalize(impl):
    assert impl.normalize("  A  b\nC ") == "a b c"


def test_shingles_and_jaccard(impl):
    a = impl.shingles("the cat sat on the mat")
    assert ("the", "cat", "sat") in a and len(a) == 4
    assert impl.jaccard(a, a) == 1.0
    assert impl.jaccard({1, 2}, {2, 3}) == 1 / 3


def test_quality(impl):
    assert impl.passes_quality(DOCS[0])
    assert not impl.passes_quality(DOCS[2])
    assert not impl.passes_quality(DOCS[5])


def test_clean(impl):
    assert impl.clean(DOCS) == [0, 3]
