import type { SceneBar } from './types'
import './SceneBars.css'

/** A small comparison chart pinned to the stage, for the "so what" step. */
export function SceneBars({ title, items }: { title: string; items: SceneBar[] }) {
  const max = Math.max(...items.map((item) => item.value), 1)
  return (
    <figure className="scene-bars">
      <figcaption>{title}</figcaption>
      {items.map((item) => (
        <div key={item.label} className={`scene-bar tone-${item.tone}`}>
          <span className="scene-bar-label">{item.label}</span>
          <span className="scene-bar-track">
            <span
              className="scene-bar-fill"
              style={{ width: `${Math.max(1.2, (item.value / max) * 100)}%` }}
            />
          </span>
          <span className="scene-bar-value">{item.display}</span>
        </div>
      ))}
    </figure>
  )
}
