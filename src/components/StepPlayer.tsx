import { flowTitle } from '../lessons/shuffle-join/flows'
import type { LessonStep } from '../lessons/types'
import './StepPlayer.css'

function flowKicker(steps: LessonStep[], index: number): string | null {
  const flowId = steps[index]?.flowId
  const title = flowTitle(flowId)
  if (!flowId || !title) return null

  let start = index
  while (start > 0 && steps[start - 1]?.flowId === flowId) start -= 1
  let end = index
  while (end < steps.length - 1 && steps[end + 1]?.flowId === flowId) end += 1

  return `${title} · ${index - start + 1} of ${end - start + 1}`
}

type Props = {
  steps: LessonStep[]
  stepIndex: number
  playing: boolean
  onPrev: () => void
  onNext: () => void
  onToggle: () => void
  onSelect: (index: number) => void
}

export function StepPlayer({
  steps,
  stepIndex,
  playing,
  onPrev,
  onNext,
  onToggle,
  onSelect,
}: Props) {
  const step = steps[stepIndex]
  const kicker = flowKicker(steps, stepIndex) ?? `Step ${stepIndex + 1} of ${steps.length}`

  return (
    <div className="step-player">
      <div className="step-copy">
        <p className="step-kicker">{kicker}</p>
        <h2>{step.title}</h2>
        <p className="step-body">{step.body}</p>
      </div>

      <div className="step-controls" role="group" aria-label="Lesson playback">
        <button type="button" onClick={onPrev} disabled={stepIndex === 0}>
          Prev
        </button>
        <button type="button" className="primary" onClick={onToggle}>
          {playing ? 'Pause' : 'Play'}
        </button>
        <button type="button" onClick={onNext} disabled={stepIndex === steps.length - 1}>
          Next
        </button>
      </div>

      <ol className="step-dots">
        {steps.map((item, index) => {
          const startsFlow =
            index > 0 && Boolean(item.flowId) && item.flowId !== steps[index - 1]?.flowId
          const title = flowTitle(item.flowId)
          const label = title
            ? `Go to ${title}: ${item.title}`
            : `Go to step ${index + 1}: ${item.title}`
          return (
            <li key={item.id} className={startsFlow ? 'flow-gap' : undefined}>
              <button
                type="button"
                className={index === stepIndex ? 'dot active' : 'dot'}
                aria-label={label}
                aria-current={index === stepIndex ? 'step' : undefined}
                onClick={() => onSelect(index)}
              />
            </li>
          )
        })}
      </ol>
    </div>
  )
}
