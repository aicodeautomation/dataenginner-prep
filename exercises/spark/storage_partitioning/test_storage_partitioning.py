import datetime as dt
from pathlib import Path


def test_partition_folders_and_pruning(spark, impl, tmp_path):
    events = spark.createDataFrame(
        [(1, dt.datetime(2026, 3, 1, 8)), (2, dt.datetime(2026, 3, 1, 20)), (3, dt.datetime(2026, 3, 2, 9)), (4, dt.datetime(2026, 3, 3, 9))],
        "event_id int, event_ts timestamp",
    )
    path = str(tmp_path / "events")
    impl.write_by_day(events, path)
    folders = sorted(p.name for p in Path(path).iterdir() if p.is_dir())
    assert folders == ["event_date=2026-03-01", "event_date=2026-03-02", "event_date=2026-03-03"]
    day = impl.read_day(spark, path, "2026-03-01")
    assert sorted(r["event_id"] for r in day.collect()) == [1, 2]
    plan = day._jdf.queryExecution().executedPlan().toString()
    assert "PartitionFilters: [isnotnull(event_date" in plan and "2026-03-01" in plan, plan
