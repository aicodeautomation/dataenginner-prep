B1 = [{"event_id": "e1", "account": "a", "amount": 10.0}, {"event_id": "e2", "account": "b", "amount": 5.0}]
B2 = [{"event_id": "e3", "account": "a", "amount": 1.0}, {"event_id": "e2", "account": "b", "amount": 5.0}]


def test_applies_a_batch(impl):
    sink = impl.IdempotentSink()
    sink.apply(B1)
    assert sink.totals == {"a": 10.0, "b": 5.0}


def test_redelivered_batch_does_not_double_count(impl):
    sink = impl.IdempotentSink()
    sink.apply(B1)
    sink.apply(B1)  # crash before the offset commit: the whole batch comes again
    sink.apply(B2)  # e2 is a duplicate inside a later batch too
    assert sink.totals == {"a": 11.0, "b": 5.0}
