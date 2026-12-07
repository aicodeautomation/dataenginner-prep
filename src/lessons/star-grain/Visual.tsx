import type { LessonVisualProps } from '../types'
import './Visual.css'

const LINES = [
  { id: 'l1', order: '100', line: '1', customer: 'c9', sku: 'Mug', qty: '2', amount: '20', discount: '5' },
  { id: 'l2', order: '100', line: '2', customer: 'c9', sku: 'Tray', qty: '1', amount: '15', discount: '5' },
  { id: 'l3', order: '101', line: '1', customer: 'c4', sku: 'Mug', qty: '4', amount: '40', discount: '0' },
]

const CAPTIONS = [
  'Grain: one row is one order line',
  'Facts hold measures you can add',
  'Dimensions describe the line',
  'Join on surrogate keys at this grain',
  'The order discount was copied onto both lines',
]

export function StarGrainVisual({ stepIndex, playing }: LessonVisualProps) {
  return (
    <div className={`star-visual phase-${stepIndex} ${playing ? 'playing' : ''}`}>
      <p className="grain-caption">{CAPTIONS[stepIndex] ?? CAPTIONS[0]}</p>
      <div className="grain-scroll">
        <div className="grain-table" role="table" aria-label="fact_order_line">
          <div className="grain-row head" role="row">
            <span role="columnheader">order</span>
            <span role="columnheader">line</span>
            <span role="columnheader">cust</span>
            <span role="columnheader">sku</span>
            <span role="columnheader">qty</span>
            <span role="columnheader">amt</span>
            <span role="columnheader">disc</span>
          </div>
          {LINES.map((row) => (
            <div key={row.id} className="grain-row" role="row">
              <span className="cell" role="cell">{row.order}</span>
              <span className="cell" role="cell">{row.line}</span>
              <span className="cell attr key" role="cell">{row.customer}</span>
              <span className="cell attr" role="cell">{row.sku}</span>
              <span className="cell measure" role="cell">{row.qty}</span>
              <span className="cell measure" role="cell">{row.amount}</span>
              <span className="cell trap" role="cell">{row.discount}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="dim-row">
        <article className="dim-card customer">
          <h3>dim_customer</h3>
          <p><strong>sk 501</strong> Maya, growth</p>
          <p><strong>sk 502</strong> Luis, core</p>
        </article>
        <article className="dim-card product">
          <h3>dim_product</h3>
          <p><strong>sk 11</strong> Mug</p>
          <p><strong>sk 12</strong> Tray</p>
        </article>
      </div>
      {stepIndex >= 4 ? (
        <p className="grain-trap" role="status">
          SUM(discount) for order 100 is 10. The order discount is 5.
        </p>
      ) : null}
    </div>
  )
}
