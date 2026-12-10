import { HUE } from './hue'
import type { SceneFrame } from './types'

type Item = NonNullable<SceneFrame['legend']>[number]

export function SceneLegend({ items }: { items: Item[] }) {
  return (
    <ul className="scene-legend">
      {items.map((item) => {
        const hue = HUE[item.hue]
        const filled = item.shape === 'filled'
        return (
          <li key={item.label}>
            <span
              className="scene-legend-swatch"
              style={{
                background: filled ? hue.dark : 'var(--white)',
                borderColor: filled ? hue.dark : hue.base,
              }}
            />
            {item.label}
          </li>
        )
      })}
    </ul>
  )
}
