import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { track } from '../analytics/track'
import { CodePanel } from '../components/CodePanel'
import { LearnList } from '../components/lesson/LearnList'
import { LessonAnimation } from '../components/anim/LessonAnimation'
import { useMotion } from '../components/anim/useMotion'
import { useSceneTimeline } from '../components/anim/useSceneTimeline'
import { FlowSteps } from '../components/lesson/FlowSteps'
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
import { rubricScore } from '../progress/rubric'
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
  const stageRef = useRef<HTMLElement>(null)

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
  const motion = useMotion()
  const [rate, setRate] = useState(1)
  const timeline = useSceneTimeline({ target: stepIndex, count: steps.length, reduced: motion.reduced, rate })

  const step = steps[stepIndex]
  const place = positionInTrack(lesson.id)

  useEffect(() => markOpened(lesson.id), [lesson.id])
  useEffect(() => {
    if (stepIndex !== steps.length - 1) return
    markDone(lesson.id)
    track('Lesson finished', { lesson: lesson.id })
  }, [lesson.id, stepIndex, steps.length])
  const nextLesson = nextLessonInTrack(lesson)
  const prereqs = (lesson.prereqs ?? []).map((pid) => getLesson(pid)).filter((item) => item !== undefined)
  const score = lesson.exercise ? rubricScore(lesson.id, lesson.exercise) : undefined

  // Keep the last code the lesson showed, dimmed, so the side panel does not jump.
  const codeShown = lastCodeUpTo(steps, stepIndex)

  const { next, prev, toggle, pause, select } = player
  const { replay, frozen, resume, pause: freeze, moving } = timeline

  /** Play runs the steps; pause stops autoplay and freezes a move where it is. */
  const playPause = useCallback(() => {
    if (player.playing || (moving && !frozen)) {
      pause()
      freeze()
    } else if (frozen) {
      resume()
    } else {
      toggle()
    }
  }, [player.playing, moving, frozen, pause, freeze, resume, toggle])

  // On a single-column layout, a step change brings the animation back into view.
  const followStage = useCallback(() => {
    const el = stageRef.current
    if (!el || window.matchMedia('(min-width: 961px)').matches) return
    const top = el.getBoundingClientRect().top
    if (top < 0 || top > window.innerHeight * 0.5) {
      el.scrollIntoView({ block: 'start', behavior: motion.reduced ? 'auto' : 'smooth' })
    }
  }, [motion.reduced])
  const nextAndFollow = useCallback(() => {
    next()
    followStage()
  }, [next, followStage])
  const prevAndFollow = useCallback(() => {
    prev()
    followStage()
  }, [prev, followStage])

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.metaKey || event.ctrlKey || event.altKey || isTypingTarget(event.target)) return
      if (event.key === 'ArrowRight') next()
      else if (event.key === 'ArrowLeft') prev()
      else if (event.key === 'r' || event.key === 'R') replay()
      else if (event.key === ' ') {
        if (event.target instanceof HTMLButtonElement) return
        event.preventDefault()
        playPause()
      } else return
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [next, prev, replay, playPause])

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
        {lesson.exercise ? (
          <FlowSteps
            lessonId={lesson.id}
            current="learn"
            steps={{ at: stepIndex + 1, count: steps.length }}
            minutes={lesson.exercise.minutes}
            score={score}
          />
        ) : null}
      </header>

      <div className="lesson-layout">
        <div className="lesson-stage-col">
          <section className="lesson-stage" aria-label="Animated diagram" ref={stageRef}>
            <LessonAnimation
              lesson={lesson}
              stepIndex={stepIndex}
              timeline={timeline}
              autoplay={player.playing}
              onPlayPause={playPause}
              onPrev={prev}
              onNext={next}
              onSelect={select}
              rate={rate}
              onRate={setRate}
              reduced={motion.reduced}
              motionChoice={motion.choice}
              onMotion={motion.setChoice}
            />
          </section>
          <section className="lesson-timeline">
            <StepTimeline steps={steps} stepIndex={stepIndex} onSelect={select} flowTitle={flowTitle} />
          </section>
        </div>

        <div className="lesson-side-col">
          <section className="lesson-story" aria-label="Step guide">
            <StoryCard
              step={step}
              stepIndex={stepIndex}
              stepCount={steps.length}
              nextStep={steps[stepIndex + 1]}
              onPrev={prevAndFollow}
              onNext={nextAndFollow}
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
    </main>
  )
}
