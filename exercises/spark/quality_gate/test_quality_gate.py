import pytest


def _df(spark, rows):
    return spark.createDataFrame(rows, "order_id string, amount double")


def test_clean_batch_publishes(spark, impl):
    published = []
    df = _df(spark, [("o1", 1.0), ("o2", 2.0)])
    impl.publish_if_clean(df, "order_id", ["amount"], 2, published.append)
    assert len(published) == 1


def test_bad_batch_fails_and_does_not_publish(spark, impl):
    published = []
    df = _df(spark, [("o1", 1.0), ("o1", 1.0), ("o2", None)])
    assert sorted(impl.check(df, "order_id", ["amount"], 5)) == ["amount: 1 nulls", "order_id: 1 duplicate keys", "rows: 3 < 5"]
    with pytest.raises(impl.QualityError):
        impl.publish_if_clean(df, "order_id", ["amount"], 1, published.append)
    assert published == []
