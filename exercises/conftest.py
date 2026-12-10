"""Shared fixtures for the runnable exercises.

Each exercise folder holds starter.py (what you edit), solution.py (the model
answer) and a test file. Tests run against the solution by default, so CI
proves the model answers pass. To check your own attempt:

    EXERCISE_IMPL=starter pytest exercises/pyspark/spark_skew
"""

from __future__ import annotations

import importlib.util
import os
from pathlib import Path

import pytest


@pytest.fixture
def impl(request):
    """The module under test: solution.py, or starter.py when EXERCISE_IMPL=starter."""
    which = os.environ.get("EXERCISE_IMPL", "solution")
    path = Path(request.node.path).parent / f"{which}.py"
    spec = importlib.util.spec_from_file_location(f"{path.parent.name}_{which}", path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


@pytest.fixture(scope="session")
def spark():
    """A small local Spark session, shared by every PySpark exercise."""
    pyspark = pytest.importorskip("pyspark.sql")
    session = (
        pyspark.SparkSession.builder.master("local[2]")
        .appName("dataenginner-prep-exercises")
        .config("spark.sql.shuffle.partitions", "4")
        .config("spark.ui.enabled", "false")
        .config("spark.sql.session.timeZone", "UTC")
        .getOrCreate()
    )
    session.sparkContext.setLogLevel("ERROR")
    yield session
    session.stop()
