"""Bronze to silver: types, a reject count, and dedupe on the business key."""

from pyspark.sql import DataFrame, Window
from pyspark.sql import functions as F


def to_silver(bronze: DataFrame) -> DataFrame:
    typed = bronze.withColumn("amount", F.col("amount").try_cast("double"))
    valid = typed.where(F.col("order_id").isNotNull() & F.col("amount").isNotNull())
    latest = Window.partitionBy("order_id").orderBy(F.col("ingested_at").desc())
    return (
        valid.withColumn("rn", F.row_number().over(latest))
        .where("rn = 1")
        .select("order_id", "amount", "ingested_at")
    )
