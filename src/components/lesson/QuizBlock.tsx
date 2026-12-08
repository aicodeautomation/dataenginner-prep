import { useState } from 'react'
import type { QuizItem } from '../../lessons/types'
import './QuizBlock.css'

/**
 * Retrieval practice: the learner commits to an answer before the explanation
 * shows. Remounts per step, so answers reset when the step changes.
 */
export function QuizBlock({ items }: { items: QuizItem[] }) {
  return (
    <div className="quiz">
      {items.map((item, index) => (
        <QuizQuestion key={item.prompt} item={item} number={items.length > 1 ? index + 1 : undefined} />
      ))}
    </div>
  )
}

function QuizQuestion({ item, number }: { item: QuizItem; number?: number }) {
  const [picked, setPicked] = useState<number | null>(null)
  const answered = picked !== null
  const right = picked === item.answer

  return (
    <fieldset className="quiz-q">
      <legend>
        {number ? <span className="quiz-num">{number}</span> : null}
        {item.prompt}
      </legend>
      <div className="quiz-choices">
        {item.choices.map((choice, index) => {
          const state = !answered
            ? ''
            : index === item.answer
              ? ' is-answer'
              : index === picked
                ? ' is-wrong'
                : ' is-other'
          return (
            <button
              key={choice}
              type="button"
              className={`quiz-choice${state}`}
              aria-pressed={picked === index}
              disabled={answered}
              onClick={() => setPicked(index)}
            >
              <span className="quiz-letter" aria-hidden="true">
                {String.fromCharCode(65 + index)}
              </span>
              <span>{choice}</span>
            </button>
          )
        })}
      </div>
      {answered ? (
        <div className={right ? 'quiz-feedback is-right' : 'quiz-feedback is-wrong'} role="status">
          <strong>{right ? 'Right.' : 'Not quite.'}</strong> {item.explain}
        </div>
      ) : (
        <p className="quiz-hint">Answer from memory. Recalling it is what makes it stick.</p>
      )}
    </fieldset>
  )
}
