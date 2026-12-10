"""Enrich a large fact with a small dimension without shuffling the fact."""

from pyspark.sql import DataFrame


def enrich(events: DataFrame, countries: DataFrame) -> DataFrame:
    """events(event_id, country_code), countries(country_code, country_name).
    Left join so every event is kept. The plan must use a broadcast hash join."""
    raise NotImplementedError
