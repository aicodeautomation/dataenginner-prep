"""Salt a skewed join key so one hot key is spread over several tasks."""

from pyspark.sql import DataFrame


def salted_join(facts: DataFrame, dims: DataFrame, buckets: int) -> DataFrame:
    """facts(key, value) is skewed: one key holds most rows. dims(key, label) has one row per key.
    Return the same rows as facts.join(dims, "key") with columns key, value, label, but join on
    (key, salt) where facts get a random salt in [0, buckets) and dims are replicated per salt."""
    raise NotImplementedError
