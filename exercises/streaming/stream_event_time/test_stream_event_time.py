# A phone goes offline at 10:03 and uploads two purchases at 10:07.
EVENTS = [
    {"event_ts": 0, "arrival_ts": 1},
    {"event_ts": 120, "arrival_ts": 125},
    {"event_ts": 180, "arrival_ts": 420},
    {"event_ts": 200, "arrival_ts": 421},
    {"event_ts": 310, "arrival_ts": 312},
]


def test_event_time_puts_late_events_where_they_happened(impl):
    assert impl.counts_by_event_time(EVENTS, 300) == {0: 4, 300: 1}


def test_arrival_time_moves_them(impl):
    assert impl.counts_by_arrival_time(EVENTS, 300) == {0: 2, 300: 3}
