"""A quality gate that fails the job before bad rows are published."""

from pyspark.sql import DataFrame


class QualityError(Exception):
    pass


def check(df: DataFrame, key: str, not_null: list[str], min_rows: int) -> list[str]:
    """Return failures: f"{key}: {n} duplicate keys", f"{col}: {n} nulls" for each not_null column,
    and f"rows: {n} < {min_rows}". Empty list means the batch passes. Do it in as few jobs as you can."""
    raise NotImplementedError


def publish_if_clean(df: DataFrame, key: str, not_null: list[str], min_rows: int, publish) -> None:
    """Call publish(df) only if check() finds nothing; otherwise raise QualityError with the failures."""
    raise NotImplementedError
