"""Compact a folder of many small Parquet files into a few right-sized ones."""

from pyspark.sql import SparkSession


def compact(spark: SparkSession, src: str, dst: str, target_rows_per_file: int) -> int:
    """Read src, write it to dst as ceil(rows / target_rows_per_file) files (at least 1),
    and return the number of files written. Row count must not change."""
    raise NotImplementedError
