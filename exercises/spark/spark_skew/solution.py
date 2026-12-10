"""Salt a skewed join key so one hot key is spread over several tasks."""

from pyspark.sql import DataFrame
from pyspark.sql import functions as F


def salted_join(facts: DataFrame, dims: DataFrame, buckets: int) -> DataFrame:
    # The big, skewed side gets a random salt: the hot key now hashes to `buckets` partitions.
    salted_facts = facts.withColumn("salt", (F.rand(seed=7) * buckets).cast("int"))
    # The small side is copied once per salt so every (key, salt) still finds its match.
    salted_dims = dims.crossJoin(spark_range(dims, buckets))
    return salted_facts.join(salted_dims, ["key", "salt"]).select("key", "value", "label")


def spark_range(df: DataFrame, buckets: int) -> DataFrame:
    return df.sparkSession.range(buckets).select(F.col("id").cast("int").alias("salt"))
