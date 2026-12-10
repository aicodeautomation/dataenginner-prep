import { Link } from 'react-router-dom'
import type { CalloutKind, LessonModule, LessonStep, StepKind } from '../../lessons/types'
import { QuizBlock } from './QuizBlock'
import './StoryCard.css'

const KIND_LABEL: Record<StepKind, string> = {
  recall: 'Recall',
  check: 'Check yourself',
  problem: 'Problem',
  concept: 'Concept',
  technique: 'Technique',
  pitfall: 'Pitfall',
  result: 'Result',
  interview: 'Interview',
}

const CALLOUT_LABEL: Record<CalloutKind, string> = {
  key: 'Key idea',
  notice: 'Notice',
  pitfall: 'Watch out',
  interview: 'Say it in the interview',
}

type Props = {
  step: LessonStep
  stepIndex: number
  stepCount: number
  nextStep: LessonStep | undefined
  playing: boolean
  onPrev: () => void
  onNext: () => void
  onToggle: () => void
  onReplay: () => void
  /** Shown on the last step so the learner can climb the track. */
  nextLesson?: Pick<LessonModule, 'id' | 'title'>
  /** On the last step the lesson hands over to its timed exercise. */
  exercise?: { to: string; minutes: number }
}

/** The story beside the stage: tag, title, a short body, one callout, and the way forward. */
export function StoryCard({
  step,
  stepIndex,
  stepCount,
  nextStep,
  playing,
  onPrev,
  onNext,
  onToggle,
  onReplay,
  nextLesson,
  exercise,
}: Props) {
  const kind = step.kind ?? 'concept'
  return (
    <article className="story-card" aria-live="polite">
      <header className="story-head">
        <span className="story-count">
          Step {stepIndex + 1} / {stepCount}
        </span>
        <span className={`story-kind kind-${kind}`}>{KIND_LABEL[kind]}</span>
      </header>

      <div className="story-scroll" key={step.id}>
        <h2>{step.title}</h2>
        {step.body.split('\n\n').map((para, i) => (
          <p key={i} className="story-body">
            {para}
          </p>
        ))}
        {step.quiz?.length ? <QuizBlock items={step.quiz} /> : null}
        {step.callout ? (
          <aside className={`story-callout callout-${step.callout.kind}`}>
            <span className="callout-label">{CALLOUT_LABEL[step.callout.kind]}</span>
            <p>{step.callout.text}</p>
          </aside>
        ) : null}
      </div>

      <div className="story-nav">
        <button type="button" className="story-back" onClick={onPrev} disabled={stepIndex === 0}>
          <span aria-hidden="true">←</span> Back
        </button>
        {nextStep ? (
          <button type="button" className="story-next" onClick={onNext}>
            <span className="story-next-label">Next: {nextStep.short ?? nextStep.title}</span>
            <span aria-hidden="true">→</span>
          </button>
        ) : exercise ? (
          <Link className="story-next" to={exercise.to}>
            <span className="story-next-label">Next: timed interview exercise, {exercise.minutes} min</span>
            <span aria-hidden="true">→</span>
          </Link>
        ) : nextLesson ? (
          <Link className="story-next" to={`/lessons/${nextLesson.id}`}>
            <span className="story-next-label">Next lesson: {nextLesson.title}</span>
            <span aria-hidden="true">→</span>
          </Link>
        ) : (
          <button type="button" className="story-next" disabled>
            Track complete
          </button>
        )}
      </div>

      <div className="story-tools">
        <button type="button" onClick={onReplay} title="Replay this step (R)">
          ↻ Replay
        </button>
        <button type="button" onClick={onToggle} aria-pressed={playing} title="Autoplay (Space)">
          {playing ? '❚❚ Pause' : '▶ Autoplay'}
        </button>
        <span className="story-keys" aria-hidden="true">
          <kbd>←</kbd>
          <kbd>→</kbd> step · <kbd>R</kbd> replay · <kbd>Space</kbd> play
        </span>
      </div>
    </article>
  )
}
