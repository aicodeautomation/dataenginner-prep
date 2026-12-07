import type { LessonVisualProps } from '../types'
import './CdcMergeVisual.css'

const EVENTS = [
  { id: 'e1', kind: 'insert', text: 'INSERT cust 9 plan=basic' },
  { id: 'e2', kind: 'update', text: 'UPDATE cust 9 plan=pro' },
  { id: 'e3', kind: 'update', text: 'UPDATE cust 9 region=EU' },
]

export function CdcMergeVisual({ stepIndex }: LessonVisualProps) {
  const showInsert = stepIndex >= 1
  const closeBasic = stepIndex >= 2
  const openPro = stepIndex >= 2
  const closePro = stepIndex >= 3
  const openEu = stepIndex >= 3

  return (
    <div className="cdc-visual">
      <div className="cdc-stream">
        <h3>Changelog</h3>
        <ul>
          {EVENTS.map((event, index) => (
            <li
              key={event.id}
              className={[
                'event',
                event.kind,
                index <= stepIndex ? 'visible' : 'hidden',
                index === stepIndex ? 'current' : '',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              {event.text}
            </li>
          ))}
        </ul>
      </div>

      <div className="cdc-dim">
        <h3>dim_customer (SCD2)</h3>
        <div className="versions">
          {showInsert ? (
            <article className={`version ${closeBasic ? 'closed' : 'current-row'}`}>
              <header>
                <strong>sk=101</strong>
                <span>{closeBasic ? 'closed' : 'current'}</span>
              </header>
              <p>plan=basic · region=US</p>
              <footer>
                <span>valid_from 01-01</span>
                <span>{closeBasic ? 'valid_to 03-12' : 'valid_to ∞'}</span>
              </footer>
            </article>
          ) : (
            <p className="empty">No versions yet</p>
          )}

          {openPro ? (
            <article className={`version ${closePro ? 'closed' : 'current-row'} enter`}>
              <header>
                <strong>sk=102</strong>
                <span>{closePro ? 'closed' : 'current'}</span>
              </header>
              <p>plan=pro · region=US</p>
              <footer>
                <span>valid_from 03-12</span>
                <span>{closePro ? 'valid_to 06-01' : 'valid_to ∞'}</span>
              </footer>
            </article>
          ) : null}

          {openEu ? (
            <article className="version current-row enter">
              <header>
                <strong>sk=103</strong>
                <span>current</span>
              </header>
              <p>plan=pro · region=EU</p>
              <footer>
                <span>valid_from 06-01</span>
                <span>valid_to ∞</span>
              </footer>
            </article>
          ) : null}
        </div>
      </div>
    </div>
  )
}
