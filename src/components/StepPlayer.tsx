import type { LessonStep } from '../lessons/types'
import './StepPlayer.css'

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

  return (
    <div className="step-player">
      <div className="step-copy">
        <p className="step-kicker">
          Step {stepIndex + 1} of {steps.length}
        </p>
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
        {steps.map((item, index) => (
          <li key={item.id}>
            <button
              type="button"
              className={index === stepIndex ? 'dot active' : 'dot'}
              aria-label={`Go to step ${index + 1}: ${item.title}`}
              aria-current={index === stepIndex ? 'step' : undefined}
              onClick={() => onSelect(index)}
            />
          </li>
        ))}
      </ol>
    </div>
  )
}
