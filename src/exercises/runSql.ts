import type { SqlCheck } from '../lessons/types'

export type SqlRows = { columns: string[]; rows: Record<string, unknown>[] }
export type SqlResult = ({ ok: true } & SqlRows) | { ok: false; error: string }

/** Postgres in WebAssembly, loaded on first use so lessons stay light. */
async function freshDb() {
  const { PGlite } = await import('@electric-sql/pglite')
  // Dates and timestamps come back as Postgres text, so results do not depend on the browser's time zone.
  const asText = (value: string) => value
  return new PGlite({ parsers: { 1082: asText, 1114: asText, 1184: asText } })
}

/** Builds the exercise tables in a fresh database, runs the learner's query, and returns the last result. */
export async function runSql(setup: string, query: string, repeat = 1): Promise<SqlResult> {
  const db = await freshDb()
  try {
    await db.exec(setup)
    let results = await db.exec(query)
    for (let i = 1; i < repeat; i += 1) results = await db.exec(query)
    const last = [...results].reverse().find((r) => r.fields.length)
    if (!last) return { ok: false, error: 'The query returned no rows to check. End with a SELECT.' }
    return { ok: true, columns: last.fields.map((f) => f.name), rows: last.rows as Record<string, unknown>[] }
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) }
  } finally {
    await db.close()
  }
}

/** One cell as comparable text: numbers to at most 2 decimals, dates as YYYY-MM-DD, NULL as "NULL". */
export function norm(value: unknown): string {
  if (value === null || value === undefined) return 'NULL'
  if (typeof value === 'bigint') return value.toString()
  if (value instanceof Date) {
    const iso = value.toISOString()
    return iso.endsWith('T00:00:00.000Z') ? iso.slice(0, 10) : iso.replace('.000Z', 'Z')
  }
  if (typeof value === 'boolean') return value ? 'true' : 'false'
  const text = String(value).trim()
  if (/^-?\d+(\.\d+)?$/.test(text)) return String(Math.round(Number(text) * 100) / 100)
  return text
}

export type CheckReport = {
  pass: boolean
  /** Human-readable reasons, empty when it passes. */
  problems: string[]
}

const rowKey = (row: Record<string, unknown>, cols: string[]) => cols.map((c) => norm(row[c])).join(' | ')

/** Compares a result with the expected rows: same columns, same rows (and same order when it matters). */
export function checkRows(result: SqlRows, check: Pick<SqlCheck, 'expected' | 'ordered'>): CheckReport {
  const want = Object.keys(check.expected[0] ?? {})
  const have = result.columns.map((c) => c.toLowerCase())
  const missingCols = want.filter((c) => !have.includes(c.toLowerCase()))
  if (missingCols.length) return { pass: false, problems: [`Missing column${missingCols.length > 1 ? 's' : ''}: ${missingCols.join(', ')}`] }
  const lower = (row: Record<string, unknown>) => Object.fromEntries(Object.entries(row).map(([k, v]) => [k.toLowerCase(), v]))
  const cols = want.map((c) => c.toLowerCase())
  const got = result.rows.map((r) => rowKey(lower(r), cols))
  const exp = check.expected.map((r) => rowKey(lower(r), cols))
  const problems: string[] = []
  if (got.length !== exp.length) problems.push(`Expected ${exp.length} rows, got ${got.length}.`)
  if (check.ordered) {
    exp.forEach((row, i) => {
      if (got[i] !== row && problems.length < 4) problems.push(`Row ${i + 1}: expected ${row}, got ${got[i] ?? 'nothing'}.`)
    })
  } else {
    const pool = [...got]
    for (const row of exp) {
      const at = pool.indexOf(row)
      if (at >= 0) pool.splice(at, 1)
      else if (problems.length < 4) problems.push(`Missing row: ${row}`)
    }
    for (const row of pool.slice(0, 3)) problems.push(`Unexpected row: ${row}`)
  }
  return { pass: problems.length === 0, problems }
}
