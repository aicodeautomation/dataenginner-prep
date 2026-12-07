import type { LessonVisualProps } from '../types'
import './ShuffleJoinVisual.css'

const LEFT = [
  { id: 'o1', key: '42', label: 'order 42' },
  { id: 'o2', key: '7', label: 'order 7' },
  { id: 'o3', key: '42', label: 'order 42b' },
]

const RIGHT = [
  { id: 'c1', key: '7', label: 'cust 7' },
  { id: 'c2', key: '42', label: 'cust 42' },
]

export function ShuffleJoinVisual({ stepIndex, playing }: LessonVisualProps) {
  const phase =
    stepIndex === 0 ? 'map' : stepIndex === 1 ? 'shuffle' : stepIndex === 2 ? 'reduce' : 'joined'

  return (
    <div className={`shuffle-visual phase-${phase} ${playing ? 'playing' : ''}`}>
      <div className="lane-col">
        <h3>Orders partitions</h3>
        <div className="lanes">
          <div className="lane">
            <span className="lane-label">P0</span>
            {LEFT.filter((_, i) => i !== 1).map((item) => (
              <div key={item.id} className={`packet key-${item.key}`} data-key={item.key}>
                {item.label}
              </div>
            ))}
          </div>
          <div className="lane">
            <span className="lane-label">P1</span>
            {LEFT.filter((_, i) => i === 1).map((item) => (
              <div key={item.id} className={`packet key-${item.key}`} data-key={item.key}>
                {item.label}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="shuffle-mid" aria-hidden="true">
        <div className="beam beam-a" />
        <div className="beam beam-b" />
        <div className="beam beam-c" />
      </div>

      <div className="lane-col">
        <h3>{stepIndex >= 3 ? 'Joined output' : 'Customers partitions'}</h3>
        <div className="lanes">
          {stepIndex < 3 ? (
            <>
              <div className="lane">
                <span className="lane-label">P0</span>
                {RIGHT.filter((item) => item.key === '7').map((item) => (
                  <div key={item.id} className={`packet key-${item.key}`}>
                    {item.label}
                  </div>
                ))}
              </div>
              <div className="lane">
                <span className="lane-label">P1</span>
                {RIGHT.filter((item) => item.key === '42').map((item) => (
                  <div key={item.id} className={`packet key-${item.key}`}>
                    {item.label}
                  </div>
                ))}
              </div>
            </>
          ) : (
            <>
              <div className="lane result">
                <span className="lane-label">key 7</span>
                <div className="packet joined">order 7 ⋈ cust 7</div>
              </div>
              <div className="lane result">
                <span className="lane-label">key 42</span>
                <div className="packet joined">orders 42 ⋈ cust 42</div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
