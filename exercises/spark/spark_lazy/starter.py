"""Build a lazy transformation pipeline. Return a DataFrame; do not call an action inside."""

from pyspark.sql import DataFrame


def paid_revenue_by_country(orders: DataFrame) -> DataFrame:
    """orders(order_id, country, status, amount). Keep status == 'paid', then return
    country and revenue (sum of amount), one row per country."""
    raise NotImplementedError
