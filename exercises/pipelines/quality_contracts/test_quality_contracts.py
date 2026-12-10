V2 = {
    "fields": {
        "order_id": {"type": "str", "required": True},
        "amount_cents": {"type": "int", "required": True, "min": 0},
        "currency": {"type": "str", "required": True, "allowed": ["USD", "EUR"]},
        "coupon": {"type": "str", "required": False},
    }
}


def test_valid_record(impl):
    assert impl.violations({"order_id": "o1", "amount_cents": 1999, "currency": "USD", "extra": 1}, V2) == []


def test_violations(impl):
    got = impl.violations({"order_id": "o1", "amount": "19.99", "currency": "GBP"}, V2)
    assert sorted(got) == ["amount_cents: missing", "currency: 'GBP' not allowed"]
    assert impl.violations({"order_id": "o1", "amount_cents": -5, "currency": "EUR"}, V2) == ["amount_cents: -5 < min 0"]
    assert impl.violations({"order_id": "o1", "amount_cents": "5", "currency": "EUR"}, V2) == ["amount_cents: expected int"]


def test_breaking_changes(impl):
    v3 = {"fields": {**V2["fields"], "coupon": {"type": "str", "required": False}, "channel": {"type": "str", "required": False}}}
    assert impl.breaking_changes(V2, v3) == []
    renamed = {"fields": {k: v for k, v in V2["fields"].items() if k != "amount_cents"} | {"amount": {"type": "str", "required": True}}}
    assert impl.breaking_changes(V2, renamed) == ["new required: amount", "removed: amount_cents"]
    retyped = {"fields": {**V2["fields"], "amount_cents": {"type": "float", "required": True}}}
    assert impl.breaking_changes(V2, retyped) == ["type changed: amount_cents"]
