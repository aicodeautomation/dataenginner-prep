"""Enrich a large fact with a small dimension without shuffling the fact."""

from pyspark.sql import DataFrame
from pyspark.sql import functions as F


def enrich(events: DataFrame, countries: DataFrame) -> DataFrame:
    # Ship the small side to every executor; the big side stays where it is.
    # A left join can broadcast only the right side, which is the small one here.
    return events.join(F.broadcast(countries), "country_code", "left")
