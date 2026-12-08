import { useCallback, useEffect, useState } from 'react'
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { CodePanel } from '../components/CodePanel'
import { LearnList } from '../components/lesson/LearnList'
import { MetricStrip } from '../components/lesson/MetricStrip'
import { StepTimeline } from '../components/lesson/StepTimeline'
import { StoryCard } from '../components/lesson/StoryCard'
import { TopicRail } from '../components/TopicRail'
import { readingDwellMs, useStepPlayer } from '../hooks/useStepPlayer'
import { flowTitle } from '../lessons/flowTitles'
import { getLesson } from '../lessons/registry'
import type { LessonModule, LessonStep, VisualVariant } from '../lessons/types'
import './LessonPage.css'

export function LessonPage() {
  const { id = '', step } = useParams()
  const lesson = getLesson(id)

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
  const [searchParams, setSearchParams] = useSearchParams()
  const [showTopics, setShowTopics] = useState(false)
  const { steps } = lesson

  const variants = lesson.variants ?? []
  const asked = searchParams.get('style') as VisualVariant | null
  const variant: VisualVariant | undefined = asked && variants.includes(asked) ? asked : variants[0]
  const search = searchParams.toString()

  const goTo = useCallback(
    (index: number) =>
      navigate(
        { pathname: `/lessons/${lesson.id}/${index + 1}`, search: search ? `?${search}` : '' },
        { replace: true },
      ),
    [lesson.id, navigate, search],
  )
  const dwellMs = useCallback(
    (index: number) => readingDwellMs(`${steps[index]?.body ?? ''} ${steps[index]?.callout?.text ?? ''}`),
    [steps],
  )
  const player = useStepPlayer({ stepCount: steps.length, stepIndex, goTo, dwellMs })

  const step = steps[stepIndex]
  const visualStep = steps[player.visualIndex]
  const Visual = lesson.Visual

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
    <main className={showTopics ? 'lesson-page with-topics' : 'lesson-page'}>
      <header className="lesson-top">
        <div className="lesson-crumbs">
          <Link className="back" to="/lessons">
            All lessons
          </Link>
          <span aria-hidden="true">/</span>
          <span className="topic">{lesson.eyebrow}</span>
          <button
            type="button"
            className="topics-toggle"
            aria-expanded={showTopics}
            onClick={() => setShowTopics((value) => !value)}
          >
            {showTopics ? 'Hide topics' : 'Topics'}
          </button>
        </div>
        <div className="lesson-title-row">
          <h1>{lesson.title}</h1>
          <ul className="lesson-meta">
            <li>{lesson.durationMin} min</li>
            <li>{steps.length} steps</li>
          </ul>
        </div>
        <p className="summary">{lesson.summary}</p>
      </header>

      <div className="lesson-shell">
        {showTopics ? (
          <TopicRail currentLessonId={lesson.id} currentGroupId={lesson.topicGroupId} />
        ) : null}

        <div className="lesson-layout">
          <div className="lesson-stage-col">
            <section className="lesson-stage" aria-label="Animated diagram">
              {variants.length > 1 ? (
                <div className="variant-switch" role="group" aria-label="Illustration style">
                  {variants.map((option) => (
                    <button
                      key={option}
                      type="button"
                      aria-pressed={option === variant}
                      onClick={() =>
                        setSearchParams(
                          (params) => {
                            params.set('style', option)
                            return params
                          },
                          { replace: true },
                        )
                      }
                    >
                      {option === 'iso' ? 'Isometric' : 'Flat'}
                    </button>
                  ))}
                </div>
              ) : null}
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
                  variant={variant}
                  playing={player.playing}
                  stepId={visualStep?.id}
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
