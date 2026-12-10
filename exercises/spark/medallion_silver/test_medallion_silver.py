import datetime as dt


def test_to_silver(spark, impl):
    t = lambda h: dt.datetime(2026, 3, 1, h)  # noqa: E731
    bronze = spark.createDataFrame(
        [("o1", "10.5", t(1)), ("o1", "11.0", t(2)), ("o2", "abc", t(1)), (None, "3", t(1)), ("o3", "7", t(3))],
        "order_id string, amount string, ingested_at timestamp",
    )
    out = impl.to_silver(bronze)
    assert dict(out.schema.fields and [(f.name, f.dataType.simpleString()) for f in out.schema.fields])["amount"] == "double"
    rows = sorted((r["order_id"], r["amount"]) for r in out.collect())
    assert rows == [("o1", 11.0), ("o3", 7.0)]
