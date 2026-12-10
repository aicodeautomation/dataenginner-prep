"""Write a table partitioned by date and read one day with partition pruning."""

from pyspark.sql import DataFrame, SparkSession


def write_by_day(events: DataFrame, path: str) -> None:
    """events(event_id, event_ts timestamp, ...). Add event_date = to_date(event_ts) and write
    Parquet partitioned by event_date (one folder per day), overwriting the path."""
    raise NotImplementedError


def read_day(spark: SparkSession, path: str, day: str) -> DataFrame:
    """Read only the rows for day (YYYY-MM-DD) so Spark prunes the other folders."""
    raise NotImplementedError
