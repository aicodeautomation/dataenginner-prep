LINES = [
    "2026-03-01T10:02Z u1 purchase 19.99",
    "2026-03-01T10:05Z u2 purchase 5",
    "garbage line",
    "2026-03-01T10:05Z u2 purchase 5",
    "2026-03-02T09:00Z u1 purchase 7.50",
    "2026-03-02T09:01Z u1 refund_request 7.50",
    "2026-03-02T09:03Z u3 purchase not-a-number",
    "2026-03-01T11:00Z u1 purchase 0.01",
]


def test_parse_line(impl):
    assert impl.parse_line("2026-03-01T10:02Z u1 purchase 19.99") == {
        "day": "2026-03-01", "user": "u1", "action": "purchase", "amount": 19.99,
    }
    assert impl.parse_line("garbage line") is None
    assert impl.parse_line("2026-03-02T09:03Z u3 purchase nan-ish") is None


def test_revenue_dedupes_retries_and_counts_skips(impl):
    rows, skipped = impl.revenue_per_day_user(LINES)
    assert rows == [("2026-03-01", "u1", 20.0), ("2026-03-01", "u2", 5.0), ("2026-03-02", "u1", 7.5)]
    assert skipped == 2


def test_revenue_empty(impl):
    assert impl.revenue_per_day_user([]) == ([], 0)


def test_forward_fill(impl):
    assert impl.forward_fill([None, 1, None, None, 4, None]) == [None, 1, 1, 1, 4, 4]
    assert impl.forward_fill([]) == []
    assert impl.forward_fill([0, None]) == [0, 0]
