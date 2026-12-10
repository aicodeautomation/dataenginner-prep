"""Write a table partitioned by date and read one day with partition pruning."""

from pyspark.sql import DataFrame, SparkSession
from pyspark.sql import functions as F


def write_by_day(events: DataFrame, path: str) -> None:
    (
        events.withColumn("event_date", F.to_date("event_ts"))
        .write.mode("overwrite")
        .partitionBy("event_date")
        .parquet(path)
    )


def read_day(spark: SparkSession, path: str, day: str) -> DataFrame:
    # Filter on the partition column itself (not a function of it) so pruning applies.
    return spark.read.parquet(path).where(F.col("event_date") == F.lit(day).cast("date"))
