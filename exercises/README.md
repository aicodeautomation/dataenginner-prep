# Runnable exercises

Every lesson in the app ends with a timed interview exercise. SQL exercises run
in the browser against Postgres (PGlite) and are checked by `npm test`. The
Python and PySpark exercises live here and run with pytest.

```bash
python -m venv .venv && . .venv/bin/activate
pip install -r exercises/requirements.txt   # PySpark needs Java 17 or 21
pytest exercises                            # checks every model answer
EXERCISE_IMPL=starter pytest exercises/spark/spark_skew   # checks your attempt
```

Each folder has `starter.py` (edit this), `solution.py` (the model answer) and a
`test_*.py` file. The app shows the same starter and tests on the exercise page.
