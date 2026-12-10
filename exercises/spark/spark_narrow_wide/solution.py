"""Daily totals with exactly one shuffle."""

from pyspark.sql import DataFrame
from pyspark.sql import functions as F


def daily_totals(events: DataFrame) -> DataFrame:
    # where and withColumn are narrow: each partition works alone.
    # groupBy is wide: rows for a day must meet, so it is the one shuffle.
    return (
        events.where("valid")
        .withColumn("day", F.to_date("ts"))
        .groupBy("day")
        .agg(F.sum("amount").alias("total"))
    )
