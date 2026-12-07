import type { LessonVisualProps } from '../types'
import './Visual.css'

const ROWS = [
  { id: 'r1', label: 'order 100', amount: '20.00', ok: true },
  { id: 'r2', label: 'order 101', amount: '40.00', ok: true },
  { id: 'r3', label: 'order null', amount: '-5.00', ok: false },
]

const CAPTIONS = [
  'Bronze keeps the file as it landed',
  'Silver gives the rows a type',
  'The gate holds a row that fails the check',
  'Gold sums only the rows that passed',
]

export function MedallionVisual({ stepIndex, playing }: LessonVisualProps) {
  const silverOn = stepIndex >= 1
  const gateOn = stepIndex >= 2
  const goldOn = stepIndex >= 3
  const gateLabel = !gateOn ? 'Gate idle' : goldOn ? 'Passed 2, held 1' : 'Blocked 1 row'

  return (
    <div className={`medal-visual phase-${stepIndex} ${playing ? 'playing' : ''}`}>
      <p className="medal-caption">{CAPTIONS[stepIndex] ?? CAPTIONS[0]}</p>

      <section className="layer bronze" aria-label="Bronze">
        <h3>Bronze</h3>
        <div className="chips">
          <span className="chip file">orders_2026_03_01.json</span>
          <span className="chip file">orders_2026_03_02.json</span>
        </div>
      </section>

      <div className="hop" aria-hidden="true" />

      <section className={`layer silver ${silverOn ? 'on' : 'idle'}`} aria-label="Silver">
        <h3>Silver</h3>
        {silverOn ? (
          <div className="chips">
            {ROWS.map((row) => (
              <span key={row.id} className={`chip ${row.ok ? 'ok' : 'bad'} ${gateOn && !row.ok ? 'held' : ''}`}>
                {row.label} · {row.amount}
              </span>
            ))}
          </div>
        ) : (
          <p className="empty">Waiting on bronze</p>
        )}
      </section>

      <div className={`gate ${gateOn ? 'closed' : ''}`} role="status">
        <span>Quality gate</span>
        <strong>{gateLabel}</strong>
      </div>

      <section className={`layer gold ${goldOn ? 'on' : 'idle'}`} aria-label="Gold">
        <h3>Gold</h3>
        {goldOn ? (
          <p className="metric">
            revenue <strong>60.00</strong>
          </p>
        ) : (
          <p className="empty">Nothing served yet</p>
        )}
      </section>
    </div>
  )
}
