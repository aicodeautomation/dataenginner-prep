import type { LessonMetric, MetricValue } from '../../lessons/types'
import { AnimatedNumber } from './AnimatedNumber'
import './MetricStrip.css'

type Props = {
  metrics: LessonMetric[]
  values: Record<string, MetricValue> | undefined
  focus: string[] | undefined
}

function formatCompact(value: number): string {
  const abs = Math.abs(value)
  if (abs >= 1e9) return `${(value / 1e9).toFixed(abs >= 1e10 ? 0 : 1)}B`
  if (abs >= 1e6) return `${(value / 1e6).toFixed(abs >= 1e7 ? 0 : 1)}M`
  if (abs >= 1e4) return `${(value / 1e3).toFixed(0)}k`
  return Math.round(value).toLocaleString('en-US')
}

/** A row of live counters above the stage: the cost or result of each step, as a number. */
export function MetricStrip({ metrics, values, focus }: Props) {
  return (
    <dl className="metric-strip" aria-label="Live counters">
      {metrics.map((metric) => {
        const value = values?.[metric.id] ?? null
        const isFocus = focus?.includes(metric.id) ?? false
        const empty = value === null || value === undefined
        return (
          <div
            key={metric.id}
            className={['metric', isFocus ? 'is-focus' : '', empty ? 'is-empty' : ''].join(' ').trim()}
          >
            <dt>{metric.label}</dt>
            <dd aria-live="polite">
              {empty ? (
                '—'
              ) : typeof value === 'number' ? (
                <AnimatedNumber value={value} format={formatCompact} />
              ) : (
                value
              )}
              {!empty && metric.unit ? <span className="metric-unit">{metric.unit}</span> : null}
            </dd>
          </div>
        )
      })}
    </dl>
  )
}
