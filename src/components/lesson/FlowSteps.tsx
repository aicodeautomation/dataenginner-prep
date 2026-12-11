import { Link } from 'react-router-dom'
import './FlowSteps.css'

type Stage = 'learn' | 'practice' | 'score'

type Props = {
  lessonId: string
  current: Stage
  /** Steps in the lesson and how far the learner is, for the Learn item. */
  steps?: { at: number; count: number }
  minutes?: number
  /** Rubric score once the learner has ticked anything. */
  score?: { got: number; max: number }
}

/**
 * The lesson's three stages, on the lesson and on its exercise: learn the idea,
 * practise it against the clock, score it with the rubric. Each is a link, so a
 * learner who knows the idea can go straight to the exercise.
 */
export function FlowSteps({ lessonId, current, steps, minutes, score }: Props) {
  const items: { id: Stage; label: string; detail: string; to: string }[] = [
    {
      id: 'learn',
      label: 'Learn',
      detail: steps ? `Step ${steps.at} of ${steps.count}` : 'Animated lesson',
      to: `/lessons/${lessonId}`,
    },
    {
      id: 'practice',
      label: 'Practice',
      detail: minutes ? `Timed, ${minutes} min` : 'Timed exercise',
      to: `/lessons/${lessonId}/exercise`,
    },
    {
      id: 'score',
      label: 'Score',
      detail: score && score.got > 0 ? `${score.got} / ${score.max}` : 'Rubric',
      to: `/lessons/${lessonId}/exercise#rubric`,
    },
  ]
  const at = items.findIndex((item) => item.id === current)
  return (
    <nav className="flow-steps" aria-label="Lesson stages">
      <ol>
        {items.map((item, i) => (
          <li key={item.id} className={i < at ? 'is-done' : i === at ? 'is-current' : undefined}>
            <Link to={item.to} aria-current={i === at ? 'step' : undefined}>
              <span className="flow-num" aria-hidden="true">
                {i + 1}
              </span>
              <span className="flow-text">
                <span className="flow-label">{item.label}</span>
                <span className="flow-detail">{item.detail}</span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  )
}
