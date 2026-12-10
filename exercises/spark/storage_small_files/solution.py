"""Compact a folder of many small Parquet files into a few right-sized ones."""

import math

from pyspark.sql import SparkSession


def compact(spark: SparkSession, src: str, dst: str, target_rows_per_file: int) -> int:
    df = spark.read.parquet(src)
    rows = df.count()
    files = max(1, math.ceil(rows / target_rows_per_file))
    # repartition (not coalesce) so the files come out evenly sized.
    df.repartition(files).write.mode("overwrite").parquet(dst)
    return files
