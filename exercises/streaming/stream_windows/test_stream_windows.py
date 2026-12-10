CLICKS = [5, 50, 65, 130, 400]


def test_tumbling(impl):
    assert impl.tumbling(CLICKS, 60) == {0: 2, 60: 1, 120: 1, 360: 1}


def test_sliding_counts_an_event_in_every_window_it_falls_in(impl):
    got = impl.sliding(CLICKS, 120, 60)
    assert got == {-60: 2, 0: 3, 60: 2, 120: 1, 300: 1, 360: 1}
    # Each event is in size / slide = 2 windows.
    assert sum(got.values()) == 2 * len(CLICKS)


def test_sessions(impl):
    assert impl.sessions([400, 5, 65, 50, 130], 60) == [(5, 65, 3), (130, 130, 1), (400, 400, 1)]
    assert impl.sessions([], 60) == []
    assert impl.sessions([0, 60, 121], 60) == [(0, 60, 2), (121, 121, 1)]
