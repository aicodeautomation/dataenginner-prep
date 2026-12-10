from pyspark.sql import DataFrame


def _orders(spark):
    return spark.createDataFrame(
        [(1, "US", "paid", 10.0), (2, "US", "refunded", 5.0), (3, "DE", "paid", 7.0), (4, "US", "paid", 3.0)],
        "order_id int, country string, status string, amount double",
    )


def test_returns_a_lazy_dataframe_with_the_right_result(spark, impl):
    out = impl.paid_revenue_by_country(_orders(spark))
    assert isinstance(out, DataFrame), "return the DataFrame, not collected rows"
    assert sorted(map(tuple, out.collect())) == [("DE", 7.0), ("US", 13.0)]


def test_no_job_runs_until_an_action(spark, impl):
    tracker = spark.sparkContext.statusTracker()
    df = _orders(spark)
    before = len(tracker.getJobIdsForGroup(None))
    impl.paid_revenue_by_country(df)
    assert len(tracker.getJobIdsForGroup(None)) == before, "an action ran inside the function"
