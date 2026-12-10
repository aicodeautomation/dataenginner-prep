"""Daily totals with exactly one shuffle."""

from pyspark.sql import DataFrame


def daily_totals(events: DataFrame) -> DataFrame:
    """events(ts timestamp, amount double, valid boolean). Keep valid rows, add day = to_date(ts),
    and return day, total (sum of amount). The plan must contain exactly one shuffle (Exchange)."""
    raise NotImplementedError
