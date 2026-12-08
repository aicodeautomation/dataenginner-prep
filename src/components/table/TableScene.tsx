import type { Cell, SceneTable, TableFrame } from './types'
import './TableScene.css'

function show(cell: Cell) {
  if (cell === null) return <span className="ts-null">NULL</span>
  return cell
}

function Table({ table }: { table: SceneTable }) {
  const groupIds = Object.keys(table.groups ?? {})
  const hasTags = table.rows.some((r) => r.tag)
  const template = `repeat(${table.columns.length}, minmax(3.2rem, auto))${hasTags ? ' minmax(0, auto)' : ''}`
  return (
    <figure className="ts-table" aria-label={table.title}>
      <figcaption>
        <span className="ts-title">{table.title}</span>
        {table.sub ? <span className="ts-sub">{table.sub}</span> : null}
      </figcaption>
      <div className="ts-grid" role="table">
        <div className="ts-row ts-head" role="row" style={{ gridTemplateColumns: template }}>
          {table.columns.map((col, i) => (
            <span
              key={col + i}
              role="columnheader"
              className={[
                table.focusCols?.includes(i) ? 'is-focus' : '',
                table.newCols?.includes(i) ? 'is-new-col' : '',
              ].join(' ')}
            >
              {col}
            </span>
          ))}
          {hasTags ? <span aria-hidden="true" /> : null}
        </div>
        {table.rows.map((row, r) => {
          const prev = table.rows[r - 1]
          const startsGroup = row.group !== undefined && row.group !== prev?.group
          const band = row.group !== undefined ? groupIds.indexOf(row.group) % 2 : -1
          return (
            <div key={row.key} className="ts-row-wrap">
              {startsGroup && table.groups?.[row.group!] ? (
                <p className={`ts-group-label band-${band}`}>{table.groups[row.group!]}</p>
              ) : null}
              <div
                role="row"
                className={`ts-row state-${row.state ?? 'normal'}${band >= 0 ? ` band-${band}` : ''}`}
                style={{ gridTemplateColumns: template }}
              >
                {row.cells.map((cell, c) => (
                  <span
                    key={c}
                    role="cell"
                    className={[
                      row.mark?.[c] ? `mark-${row.mark[c]}` : '',
                      table.newCols?.includes(c) ? 'is-new-col' : '',
                      table.focusCols?.includes(c) ? 'is-focus' : '',
                    ].join(' ')}
                  >
                    {show(cell)}
                  </span>
                ))}
                {hasTags ? <span className="ts-tag-cell">{row.tag ? <span className="ts-tag">{row.tag}</span> : null}</span> : null}
              </div>
            </div>
          )
        })}
        {table.rows.length === 0 ? <p className="ts-empty">no rows</p> : null}
      </div>
    </figure>
  )
}

export function TableScene({ frame, label }: { frame: TableFrame; label: string }) {
  return (
    <div className="table-scene" aria-label={label}>
      {frame.clauses ? (
        <ol className="ts-clauses">
          {frame.clauses.map((clause) => (
            <li key={clause.label} className={`clause-${clause.state}`}>
              {clause.label}
            </li>
          ))}
        </ol>
      ) : null}
      <div className="ts-tables">
        {frame.tables.map((table, i) => (
          <div key={table.id} className="ts-cell">
            {i > 0 && frame.arrows?.[i - 1] !== undefined ? (
              <span className="ts-arrow" aria-hidden="true">
                <span>{frame.arrows[i - 1]}</span>→
              </span>
            ) : null}
            <Table table={table} />
          </div>
        ))}
      </div>
      {frame.note ? (
        <p className={`ts-note tone-${frame.note.tone ?? 'default'}`} key={frame.note.text}>
          {frame.note.text}
        </p>
      ) : null}
    </div>
  )
}
