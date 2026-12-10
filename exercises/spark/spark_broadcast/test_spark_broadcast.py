def test_broadcast_join(spark, impl):
    # Turn off automatic broadcast so only an explicit hint can produce one.
    spark.conf.set("spark.sql.autoBroadcastJoinThreshold", "-1")
    try:
        events = spark.createDataFrame([(1, "US"), (2, "DE"), (3, "XX")], "event_id int, country_code string")
        countries = spark.createDataFrame([("US", "United States"), ("DE", "Germany")], "country_code string, country_name string")
        out = impl.enrich(events, countries)
        assert sorted((r["event_id"], r["country_name"]) for r in out.collect()) == [(1, "United States"), (2, "Germany"), (3, None)]
        plan = out._jdf.queryExecution().executedPlan().toString()
        assert "BroadcastHashJoin" in plan, plan
    finally:
        spark.conf.unset("spark.sql.autoBroadcastJoinThreshold")
