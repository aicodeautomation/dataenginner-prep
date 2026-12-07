import { Link, Navigate, useParams } from 'react-router-dom'
import { StepPlayer } from '../components/StepPlayer'
import { useStepPlayer } from '../hooks/useStepPlayer'
import { getLesson } from '../lessons/registry'
import './LessonPage.css'

export function LessonPage() {
  const { id = '' } = useParams()
  const lesson = getLesson(id)
  const player = useStepPlayer({ stepCount: lesson?.steps.length ?? 1 })

  if (!lesson) {
    return <Navigate to="/lessons" replace />
  }

  const Visual = lesson.Visual

  return (
    <main className="lesson-page">
      <div className="lesson-top">
        <Link className="back" to="/lessons">
          All lessons
        </Link>
        <p className="topic">{lesson.topic}</p>
        <h1>{lesson.title}</h1>
        <p className="summary">{lesson.summary}</p>
      </div>

      <div className="lesson-layout">
        <section className="lesson-visual-panel" aria-label="Animated diagram">
          <Visual stepIndex={player.stepIndex} playing={player.playing} />
        </section>
        <section className="lesson-guide" aria-label="Step guide">
          <StepPlayer
            steps={lesson.steps}
            stepIndex={player.stepIndex}
            playing={player.playing}
            onPrev={player.prev}
            onNext={player.next}
            onToggle={player.toggle}
            onSelect={(index) => {
              player.pause()
              player.setStepIndex(index)
            }}
          />
        </section>
      </div>
    </main>
  )
}
