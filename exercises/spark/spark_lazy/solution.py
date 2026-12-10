"""Build a lazy transformation pipeline. Return a DataFrame; do not call an action inside."""

from pyspark.sql import DataFrame
from pyspark.sql import functions as F


def paid_revenue_by_country(orders: DataFrame) -> DataFrame:
    # Every call here only adds to the logical plan. Nothing runs until the
    # caller triggers an action (collect, count, write).
    return (
        orders.where(F.col("status") == "paid")
        .groupBy("country")
        .agg(F.sum("amount").alias("revenue"))
    )
