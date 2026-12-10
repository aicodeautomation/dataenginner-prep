import { useCallback, useEffect } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { CodePanel } from '../components/CodePanel'
import { LearnList } from '../components/lesson/LearnList'
import { MetricStrip } from '../components/lesson/MetricStrip'
import { StepTimeline } from '../components/lesson/StepTimeline'
import { StoryCard } from '../components/lesson/StoryCard'
import { FolderIcon } from '../components/nav/icons'
import { positionInTrack, trackNumber } from '../components/nav/tracks'
import { readingDwellMs, useStepPlayer } from '../hooks/useStepPlayer'
import { flowTitle } from '../lessons/flowTitles'
import { LEGACY_LESSON_IDS, getLesson, nextLessonInTrack } from '../lessons/registry'
import { LEVEL_LABEL } from '../lessons/roadmap'
import type { LessonModule, LessonStep } from '../lessons/types'
import { markDone, markOpened } from '../progress/progress'
import './LessonPage.css'

export function LessonPage() {
  const { id = '', step } = useParams()
  const lesson = getLesson(id)

  const legacy = LEGACY_LESSON_IDS[id]
  if (!lesson && legacy) {
    return <Navigate to={`/lessons/${legacy}`} replace />
  }
  if (!lesson) {
    return <Navigate to="/lessons" replace />
  }

  const parsed = Number.parseInt(step ?? '1', 10)
  const stepNumber = Number.isFinite(parsed) ? parsed : 1
  if (stepNumber < 1 || stepNumber > lesson.steps.length) {
    return <Navigate to={`/lessons/${lesson.id}/1`} replace />
  }

  return <LessonPlayer key={lesson.id} lesson={lesson} stepIndex={stepNumber - 1} />
}

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  return target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
}

function lastCodeUpTo(steps: LessonStep[], stepIndex: number) {
  for (let i = stepIndex; i >= 0; i -= 1) {
    const code = steps[i]?.code
    if (code) return { code, stale: i !== stepIndex }
  }
  return null
}

function LessonPlayer({ lesson, stepIndex }: { lesson: LessonModule; stepIndex: number }) {
  const navigate = useNavigate()
  const { steps } = lesson

  const goTo = useCallback(
    (index: number) => navigate(`/lessons/${lesson.id}/${index + 1}`, { replace: true }),
    [lesson.id, navigate],
  )
  const dwellMs = useCallback(
    (index: number) => readingDwellMs(`${steps[index]?.body ?? ''} ${steps[index]?.callout?.text ?? ''}`),
    [steps],
  )
  const holds = useCallback((index: number) => Boolean(steps[index]?.quiz?.length), [steps])
  const player = useStepPlayer({ stepCount: steps.length, stepIndex, goTo, dwellMs, holds })

  const step = steps[stepIndex]
  const place = positionInTrack(lesson.id)

  useEffect(() => markOpened(lesson.id), [lesson.id])
  useEffect(() => {
    if (stepIndex === steps.length - 1) markDone(lesson.id)
  }, [lesson.id, stepIndex, steps.length])
  const visualStep = steps[player.visualIndex]
  const Visual = lesson.Visual
  const nextLesson = nextLessonInTrack(lesson)
  const prereqs = (lesson.prereqs ?? []).map((pid) => getLesson(pid)).filter((item) => item !== undefined)

  // Keep the last code the lesson showed, dimmed, so the side panel does not jump.
  const codeShown = lastCodeUpTo(steps, stepIndex)

  const { next, prev, replay, toggle } = player
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.metaKey || event.ctrlKey || event.altKey || isTypingTarget(event.target)) return
      if (event.key === 'ArrowRight') next()
      else if (event.key === 'ArrowLeft') prev()
      else if (event.key === 'r' || event.key === 'R') replay()
      else if (event.key === ' ') {
        if (event.target instanceof HTMLButtonElement) return
        event.preventDefault()
        toggle()
      } else return
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [next, prev, replay, toggle])

  return (
    <main className="lesson-page">
      <header className="lesson-top">
        <nav className="lesson-crumbs" aria-label="Where you are">
          {place ? (
            <>
              <Link className="track" to={`/lessons#group-${place.track.id}`}>
                <FolderIcon color={place.track.hue} size={16} />
                {trackNumber(place.track.number)}. {place.track.title}
              </Link>
              <span aria-hidden="true">/</span>
              <span>
                Lesson {place.index + 1} of {place.count}
              </span>
            </>
          ) : (
            <span className="track">{lesson.eyebrow}</span>
          )}
        </nav>
        <div className="lesson-title-row">
          <h1>{lesson.title}</h1>
          <ul className="lesson-meta">
            <li className={`level level-${lesson.level}`}>{LEVEL_LABEL[lesson.level]}</li>
            <li>{lesson.durationMin} min</li>
            <li>{steps.length} steps</li>
          </ul>
        </div>
        <p className="summary">{lesson.summary}</p>
        {prereqs.length ? (
          <p className="lesson-prereqs">
            Builds on{' '}
            {prereqs.map((item, i) => (
              <span key={item.id}>
                {i > 0 ? ', ' : null}
                <Link to={`/lessons/${item.id}`}>{item.title}</Link>
              </span>
            ))}
          </p>
        ) : null}
      </header>

      <div className="lesson-shell">
        <div className="lesson-layout">
          <div className="lesson-stage-col">
            <section className="lesson-stage" aria-label="Animated diagram">
              {lesson.metrics?.length ? (
                <MetricStrip
                  metrics={lesson.metrics}
                  values={visualStep?.metrics}
                  focus={visualStep?.metricFocus}
                />
              ) : null}
              <div className="lesson-visual">
                <Visual
                  key={player.replayKey}
                  stepIndex={player.visualIndex}
                  playing={player.playing}
                  stepId={visualStep?.scene ?? visualStep?.id}
                  flowId={visualStep?.flowId}
                />
              </div>
            </section>
            <section className="lesson-timeline">
              <StepTimeline
                steps={steps}
                stepIndex={stepIndex}
                onSelect={player.select}
                flowTitle={flowTitle}
              />
            </section>
          </div>

          <div className="lesson-side-col">
            <section className="lesson-story" aria-label="Step guide">
              <StoryCard
                step={step}
                stepIndex={stepIndex}
                stepCount={steps.length}
                nextStep={steps[stepIndex + 1]}
                playing={player.playing}
                onPrev={player.prev}
                onNext={player.next}
                onToggle={player.toggle}
                onReplay={player.replay}
                nextLesson={nextLesson}
                exercise={lesson.exercise ? { to: `/lessons/${lesson.id}/exercise`, minutes: lesson.exercise.minutes } : undefined}
              />
            </section>
            {codeShown ? (
              <section className="lesson-code" aria-label="Code for this step">
                <CodePanel code={codeShown.code} stale={codeShown.stale} />
              </section>
            ) : null}
            {lesson.learn?.length ? (
              <section className="lesson-learn">
                <LearnList items={lesson.learn} steps={steps} stepIndex={stepIndex} />
              </section>
            ) : null}
          </div>
        </div>
      </div>
    </main>
  )
}
