import type { Cell, RowState, TableRow } from './types'

/** Shorthand for a table row. */
export function row(
  key: string,
  cells: Cell[],
  opts: { state?: RowState; group?: string; tag?: string; mark?: TableRow['mark'] } = {},
): TableRow {
  return { key, cells, ...opts }
}

/** Clause strip with the first `done` clauses done and the next one active. */
export function clauses(labels: string[], done: number, active = true) {
  return labels.map((label, i) => ({
    label,
    state: i < done ? ('done' as const) : i === done && active ? ('active' as const) : ('todo' as const),
  }))
}
