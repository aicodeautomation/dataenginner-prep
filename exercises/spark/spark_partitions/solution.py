"""Hash-partition events by user so each user's events sit in one partition."""

from pyspark.sql import DataFrame


def by_user(events: DataFrame, n: int) -> DataFrame:
    # repartition(n, col) hash-partitions: same user_id -> same partition. It is a shuffle.
    return events.repartition(n, "user_id")


def rows_per_partition(df: DataFrame) -> list[int]:
    # One task per partition counts its own rows; glom would pull rows to the driver.
    return df.rdd.mapPartitions(lambda rows: [sum(1 for _ in rows)]).collect()
