from pyspark.sql import functions as F


def test_each_user_in_one_partition(spark, impl):
    events = spark.range(1000).select((F.col("id") % 37).alias("user_id"), F.col("id").alias("event_id"))
    out = impl.by_user(events, 8)
    assert out.rdd.getNumPartitions() == 8
    users_per_part = out.withColumn("p", F.spark_partition_id()).groupBy("user_id").agg(F.countDistinct("p").alias("parts"))
    assert users_per_part.where("parts > 1").count() == 0
    counts = impl.rows_per_partition(out)
    assert len(counts) == 8 and sum(counts) == 1000
