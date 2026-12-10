"""Hash-partition events by user so each user's events sit in one partition."""

from pyspark.sql import DataFrame


def by_user(events: DataFrame, n: int) -> DataFrame:
    """Return events repartitioned into exactly n partitions by user_id."""
    raise NotImplementedError


def rows_per_partition(df: DataFrame) -> list[int]:
    """Number of rows in each partition, in partition order."""
    raise NotImplementedError
