"""Write a small result as a fixed number of files without a full shuffle."""

from pyspark.sql import DataFrame


def write_as(df: DataFrame, path: str, files: int) -> None:
    """Write df as Parquet to path in exactly `files` files (files is smaller than the
    current partition count). Avoid a full shuffle."""
    raise NotImplementedError
