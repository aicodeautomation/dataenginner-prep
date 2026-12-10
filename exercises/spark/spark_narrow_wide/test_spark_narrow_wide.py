import datetime as dt


def _plan(df):
    return df._jdf.queryExecution().executedPlan().toString()


def test_result_and_one_shuffle(spark, impl):
    spark.conf.set("spark.sql.adaptive.enabled", "false")
    try:
        events = spark.createDataFrame(
            [
                (dt.datetime(2026, 3, 1, 9), 10.0, True),
                (dt.datetime(2026, 3, 1, 23), 5.0, True),
                (dt.datetime(2026, 3, 2, 1), 7.0, True),
                (dt.datetime(2026, 3, 2, 2), 99.0, False),
            ],
            "ts timestamp, amount double, valid boolean",
        ).repartition(3)
        out = impl.daily_totals(events)
        rows = sorted((r["day"].isoformat(), r["total"]) for r in out.collect())
        assert rows == [("2026-03-01", 15.0), ("2026-03-02", 7.0)]
        plan = _plan(out)
        # The input repartition(3) adds one Exchange of its own; the function may add exactly one more.
        assert plan.count("Exchange") - _plan(events).count("Exchange") == 1, plan
    finally:
        spark.conf.set("spark.sql.adaptive.enabled", "true")
