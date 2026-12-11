import type { LessonStep } from '../../lessons/types'
import './StepTimeline.css'

type Props = {
  steps: LessonStep[]
  stepIndex: number
  onSelect: (index: number) => void
  flowTitle?: (flowId: string | undefined) => string | undefined
}

/** Every step by name, with the done ones filled in. */
export function StepTimeline({ steps, stepIndex, onSelect, flowTitle }: Props) {
  return (
    <nav className="step-timeline" aria-label="Lesson steps">
      <div className="step-timeline-head">
        <span>In this lesson</span>
        <span>
          Step {stepIndex + 1} of {steps.length}
        </span>
      </div>
      <ol>
        {steps.map((step, index) => {
          const state = index < stepIndex ? 'done' : index === stepIndex ? 'current' : 'todo'
          const startsFlow =
            Boolean(step.flowId) && (index === 0 || step.flowId !== steps[index - 1]?.flowId)
          const flow = startsFlow ? flowTitle?.(step.flowId) : undefined
          return (
            <li key={step.id} className={`is-${state}${startsFlow && index > 0 ? ' flow-start' : ''}`}>
              {flow ? <span className="step-flow">{flow}</span> : null}
              <button
                type="button"
                onClick={() => onSelect(index)}
                aria-current={state === 'current' ? 'step' : undefined}
                title={step.title}
              >
                <span className="sr-only">Step </span>
                <span className="step-num">{index + 1}</span>
                <span className="step-short">{step.short ?? step.title}</span>
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
