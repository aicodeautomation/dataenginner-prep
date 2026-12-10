import pytest

DAG = {
    "extract_orders": [],
    "extract_users": [],
    "transform": ["extract_orders", "extract_users"],
    "test": ["transform"],
    "publish": ["test"],
}


def test_order(impl):
    assert impl.run_order(DAG) == ["extract_orders", "extract_users", "transform", "test", "publish"]


def test_cycle(impl):
    with pytest.raises(ValueError):
        impl.run_order({"a": ["b"], "b": ["a"]})


def test_retries_then_success(impl):
    calls = {}

    def flaky(task):
        calls[task] = calls.get(task, 0) + 1
        return task != "transform" or calls[task] >= 2   # transform fails once

    assert set(impl.run(DAG, flaky).values()) == {"success"}
    assert calls["transform"] == 2


def test_failure_blocks_downstream(impl):
    calls = []

    def fails_test(task):
        calls.append(task)
        return task != "test"

    state = impl.run(DAG, fails_test, retries=1)
    assert state["test"] == "failed" and state["publish"] == "upstream_failed"
    assert calls.count("test") == 2 and "publish" not in calls
