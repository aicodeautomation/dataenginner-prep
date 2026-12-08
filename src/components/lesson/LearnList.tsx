import type { LearnItem, LessonStep } from '../../lessons/types'
import './LearnList.css'

type Props = {
  items: LearnItem[]
  steps: LessonStep[]
  stepIndex: number
}

/** What the lesson promises, ticked off as the learner reaches the step that teaches each item. */
export function LearnList({ items, steps, stepIndex }: Props) {
  return (
    <section className="learn-list" aria-label="You'll learn">
      <h3>You'll learn</h3>
      <ul>
        {items.map((item) => {
          const at = steps.findIndex((step) => step.id === item.stepId)
          const done = at >= 0 && stepIndex >= at
          return (
            <li key={item.text} className={done ? 'is-done' : undefined}>
              <span className="learn-box" aria-hidden="true">
                {done ? '✓' : ''}
              </span>
              <span>
                {item.text}
                <span className="visually-hidden">{done ? ' (covered)' : ''}</span>
              </span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
