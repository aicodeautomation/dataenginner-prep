import type { LessonVisualProps } from '../types'
import './SqlWindowsVisual.css'

const ROWS = [
  { id: 'a1', region: 'West', amount: 40 },
  { id: 'a2', region: 'West', amount: 55 },
  { id: 'a3', region: 'West', amount: 55 },
  { id: 'b1', region: 'East', amount: 30 },
  { id: 'b2', region: 'East', amount: 70 },
]

function rankFor(stepIndex: number, index: number) {
  if (stepIndex < 2) return null
  if (stepIndex === 2) {
    // ROW_NUMBER within region, ORDER BY amount DESC, id
    const order = [3, 1, 2, 2, 1]
    return order[index]
  }
  if (stepIndex === 3) {
    // RANK: ties share, then skip
    const order = [3, 1, 1, 2, 1]
    return order[index]
  }
  // DENSE_RANK: ties share, no skip
  const order = [2, 1, 1, 2, 1]
  return order[index]
}

export function SqlWindowsVisual({ stepIndex }: LessonVisualProps) {
  const focusWest = stepIndex >= 1
  const showFrame = stepIndex >= 2
  const label =
    stepIndex <= 1 ? 'table scan' : stepIndex === 2 ? 'ROW_NUMBER' : stepIndex === 3 ? 'RANK' : 'DENSE_RANK'

  return (
    <div className="sql-visual">
      <div className="sql-caption">{label}</div>
      <div className={`sql-table ${showFrame ? 'framed' : ''}`}>
        <div className="sql-head">
          <span>region</span>
          <span>amount</span>
          <span>window</span>
        </div>
        {ROWS.map((row, index) => {
          const inWest = row.region === 'West'
          const dimmed = focusWest && !inWest && stepIndex === 1
          const active = showFrame && ((stepIndex >= 2 && inWest) || (stepIndex >= 2 && !inWest && stepIndex > 1))
          const rank = rankFor(stepIndex, index)
          return (
            <div
              key={row.id}
              className={[
                'sql-row',
                dimmed ? 'dim' : '',
                active && inWest ? 'active-west' : '',
                active && !inWest && stepIndex >= 4 ? 'active-east' : '',
                stepIndex >= 3 && !inWest ? 'active-east' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              style={{ animationDelay: `${index * 60}ms` }}
            >
              <span>{row.region}</span>
              <span>{row.amount}</span>
              <span className="rank">{rank ?? '—'}</span>
            </div>
          )
        })}
        {showFrame ? <div className={`frame-slider step-${stepIndex}`} /> : null}
      </div>
    </div>
  )
}
