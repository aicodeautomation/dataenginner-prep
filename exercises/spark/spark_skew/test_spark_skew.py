from pyspark.sql import functions as F


def test_same_result_as_plain_join_and_spread(spark, impl):
    spark.conf.set("spark.sql.adaptive.enabled", "false")
    spark.conf.set("spark.sql.autoBroadcastJoinThreshold", "-1")
    try:
        facts = spark.range(4000).select(
            F.when(F.col("id") < 3600, F.lit("hot")).otherwise((F.col("id") % 40).cast("string")).alias("key"),
            F.col("id").alias("value"),
        )
        dims = spark.createDataFrame([("hot", "H")] + [(str(i), f"L{i}") for i in range(40)], "key string, label string")
        expected = sorted(map(tuple, facts.join(dims, "key").select("key", "value", "label").collect()))
        out = impl.salted_join(facts, dims, 8)
        assert sorted(map(tuple, out.collect())) == expected
        # The hot key's rows now land in more than one shuffle partition.
        spark.conf.set("spark.sql.shuffle.partitions", "16")
        parts = impl.salted_join(facts, dims, 8).where("key = 'hot'").select(F.spark_partition_id().alias("p")).distinct().count()
        assert parts > 1
    finally:
        spark.conf.set("spark.sql.shuffle.partitions", "4")
        spark.conf.set("spark.sql.adaptive.enabled", "true")
        spark.conf.unset("spark.sql.autoBroadcastJoinThreshold")
