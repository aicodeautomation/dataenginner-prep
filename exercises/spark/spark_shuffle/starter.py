"""Join orders to products and aggregate: a shuffle join plus a shuffle aggregate."""

from pyspark.sql import DataFrame


def revenue_by_category(orders: DataFrame, products: DataFrame) -> DataFrame:
    """orders(order_id, product_id, qty), products(product_id, category, price).
    Return category, revenue (sum of qty * price). Orders whose product is unknown are ignored."""
    raise NotImplementedError
