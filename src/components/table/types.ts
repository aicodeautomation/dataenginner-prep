/**
 * A table scene: one or more small tables plus an optional clause strip,
 * redrawn per step. Rows keep their key across frames, so a row that appears,
 * drops out or changes tone animates instead of the table being replaced.
 */

export type Cell = string | number | null

export type RowState = 'normal' | 'new' | 'drop' | 'dim' | 'hl' | 'danger'

export type TableRow = {
  key: string
  cells: Cell[]
  state?: RowState
  /** Group id. Consecutive rows with the same group share a tinted band. */
  group?: string
  /** A short badge at the end of the row, such as "kept" or "dup". */
  tag?: string
  /** Per-cell emphasis by column index. */
  mark?: Record<number, 'hl' | 'danger' | 'new'>
}

export type SceneTable = {
  id: string
  title: string
  sub?: string
  columns: string[]
  rows: TableRow[]
  /** Column indexes to underline as the subject of this step. */
  focusCols?: number[]
  /** Column indexes that were just added. */
  newCols?: number[]
  /** Labels for row groups, keyed by group id, in band order. */
  groups?: Record<string, string>
}

export type TableFrame = {
  /** Clause strip across the top, such as FROM → WHERE → SELECT. */
  clauses?: { label: string; state: 'todo' | 'active' | 'done' }[]
  tables: SceneTable[]
  /** Label on the arrow drawn between consecutive tables. */
  arrows?: string[]
  note?: { text: string; tone?: 'default' | 'accent' | 'danger' }
}
