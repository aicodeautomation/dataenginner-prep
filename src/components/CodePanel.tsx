import type { StepCode } from '../lessons/types'
import './CodePanel.css'

const LANGUAGE_LABEL: Record<StepCode['language'], string> = {
  sql: 'SQL',
  python: 'PySpark',
  text: 'Text',
}

type Props = {
  code: StepCode
  /** Code carried over from an earlier step: shown dimmed so the panel does not jump. */
  stale?: boolean
}

export function CodePanel({ code, stale = false }: Props) {
  const label = LANGUAGE_LABEL[code.language]
  const name = code.title ?? `${label} snippet`
  const highlight = new Set(code.highlight ?? [])
  const lines = code.source.split('\n')

  return (
    <figure className={stale ? 'code-panel is-stale' : 'code-panel'}>
      <figcaption>
        <span className="code-lang">{label}</span>
        {code.title ? <span className="code-title">{code.title}</span> : null}
        {stale ? <span className="code-stale-note">From an earlier step</span> : null}
      </figcaption>
      <pre tabIndex={0}>
        <code aria-label={name}>
          {lines.map((line, i) => (
            <span
              key={i}
              className={
                highlight.size === 0 ? 'code-line' : highlight.has(i + 1) ? 'code-line is-hot' : 'code-line is-cold'
              }
            >
              <span className="code-ln" aria-hidden="true">
                {i + 1}
              </span>
              {line || ' '}
              {'\n'}
            </span>
          ))}
        </code>
      </pre>
    </figure>
  )
}
