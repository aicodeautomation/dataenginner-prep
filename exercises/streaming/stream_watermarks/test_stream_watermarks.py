def test_late_but_within_watermark_is_counted(impl):
    # Window 0-60. Event at 50 arrives after 70, but the watermark is 70 - 30 = 40 < 60: still open.
    emitted, dropped = impl.run([10, 70, 50], size=60, lateness=30)
    assert emitted == {0: 2, 60: 1}
    assert dropped == []


def test_too_late_is_dropped(impl):
    # 100 moves the watermark to 70, closing window 0-60. Then 55 arrives: dropped.
    emitted, dropped = impl.run([10, 70, 100, 55, 110], size=60, lateness=30)
    assert emitted == {0: 1, 60: 3}
    assert dropped == [55]


def test_bigger_lateness_keeps_more(impl):
    emitted, dropped = impl.run([10, 70, 100, 55, 110], size=60, lateness=60)
    assert emitted == {0: 2, 60: 3}
    assert dropped == []
