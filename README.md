# Conduit

Animated interview prep for data engineers. Lessons are grouped by topic. A step with code shows that snippet under the diagram.

## Run locally

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

## Build

```bash
npm run build
npm run preview
```

Static assets land in `dist/` and are ready for any static host or Vercel.

## Lessons

1. SQL window functions (`sql-windows`, SQL)
2. Shuffle and distributed join (`shuffle-join`, Spark)
3. CDC merge into SCD Type 2 (`cdc-merge`, Pipelines)
4. Star schema grain (`star-grain`, Data modeling)
5. Medallion with a quality gate (`medallion-flow`, Pipelines)
6. Skew and a salted join (`skew-salt`, Spark)

Warehousing, streaming, system design, and behavioral are on the index as Coming soon.
