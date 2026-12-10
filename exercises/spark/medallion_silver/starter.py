"""Bronze to silver: types, a reject count, and dedupe on the business key."""

from pyspark.sql import DataFrame


def to_silver(bronze: DataFrame) -> DataFrame:
    """bronze(order_id string, amount string, ingested_at timestamp) holds raw rows, including
    retries and junk. Return order_id, amount (double), ingested_at with: rows whose amount does not
    parse or whose order_id is null removed, and one row per order_id, the latest ingested_at."""
    raise NotImplementedError
