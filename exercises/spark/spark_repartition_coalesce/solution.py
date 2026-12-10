"""Write a small result as a fixed number of files without a full shuffle."""

from pyspark.sql import DataFrame


def write_as(df: DataFrame, path: str, files: int) -> None:
    # coalesce merges existing partitions without a shuffle; it can only reduce.
    # repartition(files) would also work but shuffles every row.
    df.coalesce(files).write.mode("overwrite").parquet(path)
