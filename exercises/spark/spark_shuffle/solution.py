"""Join orders to products and aggregate: a shuffle join plus a shuffle aggregate."""

from pyspark.sql import DataFrame
from pyspark.sql import functions as F


def revenue_by_category(orders: DataFrame, products: DataFrame) -> DataFrame:
    return (
        orders.join(products, "product_id", "inner")
        .groupBy("category")
        .agg(F.sum(F.col("qty") * F.col("price")).alias("revenue"))
    )
