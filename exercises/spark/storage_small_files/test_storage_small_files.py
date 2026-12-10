from pathlib import Path


def test_compacts(spark, impl, tmp_path):
    src, dst = str(tmp_path / "small"), str(tmp_path / "compact")
    spark.range(5000).repartition(50).write.parquet(src)
    assert len(list(Path(src).glob("part-*.parquet"))) == 50
    n = impl.compact(spark, src, dst, 2000)
    written = list(Path(dst).glob("part-*.parquet"))
    assert n == 3 and len(written) == 3
    assert spark.read.parquet(dst).count() == 5000
