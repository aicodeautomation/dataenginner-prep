def test_revenue_by_category(spark, impl):
    orders = spark.createDataFrame([(1, "p1", 2), (2, "p2", 1), (3, "p1", 1), (4, "p9", 5)], "order_id int, product_id string, qty int")
    products = spark.createDataFrame([("p1", "books", 10.0), ("p2", "games", 30.0)], "product_id string, category string, price double")
    out = impl.revenue_by_category(orders, products)
    assert sorted(map(tuple, out.collect())) == [("books", 30.0), ("games", 30.0)]
