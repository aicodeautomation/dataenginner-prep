import subprocess
import sys

EVENTS = [{"key": k, "seq": i} for i, k in enumerate(["u1", "u2", "u1", "u3", "u2", "u1", "u4", "u3"])]


def test_partition_in_range(impl):
    for key in ["a", "b", "user-123", ""]:
        assert 0 <= impl.partition_for(key, 3) < 3


def test_same_key_same_partition_and_order(impl):
    routed = impl.route(EVENTS, 3)
    seen: dict[str, int] = {}
    for p, events in routed.items():
        for e in events:
            assert seen.setdefault(e["key"], p) == p, "a key landed on two partitions"
        for key in {e["key"] for e in events}:
            seqs = [e["seq"] for e in events if e["key"] == key]
            assert seqs == sorted(seqs), "order within a key was lost"
    assert sum(len(v) for v in routed.values()) == len(EVENTS)


def test_stable_across_processes(impl):
    # A new interpreter gets a new hash() salt. The partition must not change.
    code = (
        "import importlib.util,sys;"
        f"s=importlib.util.spec_from_file_location('m', {impl.__file__!r});"
        "m=importlib.util.module_from_spec(s);s.loader.exec_module(m);"
        "print(m.partition_for('user-42', 12))"
    )
    other = subprocess.run([sys.executable, "-c", code], capture_output=True, text=True, check=True).stdout.strip()
    assert int(other) == impl.partition_for("user-42", 12)
