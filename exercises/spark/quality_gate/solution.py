"""A quality gate that fails the job before bad rows are published."""

from pyspark.sql import DataFrame
from pyspark.sql import functions as F


class QualityError(Exception):
    pass


def check(df: DataFrame, key: str, not_null: list[str], min_rows: int) -> list[str]:
    # One aggregation job computes every metric at once.
    aggs = [F.count(F.lit(1)).alias("rows"), F.countDistinct(key).alias("distinct_keys"), F.count(key).alias("non_null_keys")]
    aggs += [F.sum(F.col(c).isNull().cast("int")).alias(f"nulls_{c}") for c in not_null]
    m = df.agg(*aggs).first()
    failures = []
    dupes = m["non_null_keys"] - m["distinct_keys"]
    if dupes:
        failures.append(f"{key}: {dupes} duplicate keys")
    for c in not_null:
        if m[f"nulls_{c}"]:
            failures.append(f"{c}: {m[f'nulls_{c}']} nulls")
    if m["rows"] < min_rows:
        failures.append(f"rows: {m['rows']} < {min_rows}")
    return failures


def publish_if_clean(df: DataFrame, key: str, not_null: list[str], min_rows: int, publish) -> None:
    failures = check(df, key, not_null, min_rows)
    if failures:
        raise QualityError("; ".join(failures))
    publish(df)
