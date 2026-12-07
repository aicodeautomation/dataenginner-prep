import type { StepCode } from '../lessons/types'
import './CodePanel.css'

const LANGUAGE_LABEL: Record<StepCode['language'], string> = {
  sql: 'SQL',
  python: 'Python',
  text: 'Text',
}

type Props = {
  code: StepCode
}

export function CodePanel({ code }: Props) {
  const label = LANGUAGE_LABEL[code.language]
  const name = code.title ?? `${label} snippet`

  return (
    <figure className="code-panel">
      <figcaption>
        <span className="code-lang">{label}</span>
        {code.title ? <span className="code-title">{code.title}</span> : null}
      </figcaption>
      <pre tabIndex={0}>
        <code aria-label={name}>{code.source}</code>
      </pre>
    </figure>
  )
}
