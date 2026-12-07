import { Link, Navigate, useParams } from 'react-router-dom'
import { CodePanel } from '../components/CodePanel'
import { StepPlayer } from '../components/StepPlayer'
import { TopicRail } from '../components/TopicRail'
import { useStepPlayer } from '../hooks/useStepPlayer'
import { getLesson } from '../lessons/registry'
import type { LessonModule } from '../lessons/types'
import './LessonPage.css'

export function LessonPage() {
  const { id = '' } = useParams()
  const lesson = getLesson(id)

  if (!lesson) {
    return <Navigate to="/lessons" replace />
  }

  return <LessonPlayer key={lesson.id} lesson={lesson} />
}

function LessonPlayer({ lesson }: { lesson: LessonModule }) {
  const player = useStepPlayer({ stepCount: lesson.steps.length })
  const step = lesson.steps[player.stepIndex]
  const Visual = lesson.Visual

  return (
    <main className="lesson-page">
      <div className="lesson-top">
        <Link className="back" to="/lessons">
          All lessons
        </Link>
        <p className="topic">{lesson.eyebrow}</p>
        <h1>{lesson.title}</h1>
        <p className="summary">{lesson.summary}</p>
      </div>

      <div className="lesson-shell">
        <TopicRail currentLessonId={lesson.id} currentGroupId={lesson.topicGroupId} />
        <div className="lesson-layout">
          <section className="lesson-visual-panel" aria-label="Animated diagram">
            <Visual
              stepIndex={player.stepIndex}
              playing={player.playing}
              stepId={step?.id}
              flowId={step?.flowId}
            />
            {step?.code ? <CodePanel code={step.code} /> : null}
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
      </div>
    </main>
  )
}
