from pathlib import Path


def test_writes_exact_file_count(spark, impl, tmp_path):
    df = spark.range(10_000).repartition(16)
    out = tmp_path / "out"
    impl.write_as(df, str(out), 2)
    parts = list(Path(out).glob("part-*.parquet"))
    assert len(parts) == 2
    assert spark.read.parquet(str(out)).count() == 10_000
