EVENTS = [
    {"user": "u1", "action": "view"},
    {"user": "u2", "action": "view"},
    {"user": "u1", "action": "click"},
    {"user": "u3", "action": "view"},
    {"user": "u1", "action": "view"},
    {"user": "u2", "action": "click"},
    {"user": "u4", "action": "click"},
]


def test_views_per_user(impl):
    assert impl.views_per_user(EVENTS) == {"u1": 2, "u2": 1, "u3": 1}


def test_views_per_user_empty(impl):
    assert impl.views_per_user([]) == {}


def test_never_clicked(impl):
    assert impl.never_clicked(EVENTS) == {"u3"}


def test_top_users_breaks_ties_by_id(impl):
    assert impl.top_users(EVENTS, 2) == [("u1", 3), ("u2", 2)]
    assert impl.top_users(EVENTS, 4)[2:] == [("u3", 1), ("u4", 1)]


def test_top_users_is_linear_enough(impl):
    big = [{"user": f"u{i % 1000}", "action": "view"} for i in range(200_000)]
    assert len(impl.top_users(big, 3)) == 3
