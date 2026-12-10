import { type CSSProperties, type KeyboardEvent, useEffect, useMemo, useRef, useState } from 'react'
import type { LessonModule, SceneVisual } from '../../lessons/types'
import { MetricStrip } from '../lesson/MetricStrip'
import { FlatScene } from '../scene/FlatScene'
import type { SceneFrame } from '../scene/types'
import { EMPTY_FRAME, captionOf, changedIds, easeInOut, lerpFrame, sceneOf } from './timeline'
import type { MotionChoice } from './useMotion'
import type { useSceneTimeline } from './useSceneTimeline'
import './LessonAnimation.css'

type Timeline = ReturnType<typeof useSceneTimeline>

type Props = {
  lesson: LessonModule
  stepIndex: number
  timeline: Timeline
  /** Autoplay through the steps is on. */
  autoplay: boolean
  onPlayPause: () => void
  onPrev: () => void
  onNext: () => void
  onSelect: (index: number) => void
  rate: number
  onRate: (rate: number) => void
  reduced: boolean
  motionChoice: MotionChoice
  onMotion: (choice: MotionChoice) => void
}

type TweenVisual = SceneVisual & { frameAt: (sceneId: string) => SceneFrame }

const hasFrames = (v: SceneVisual): v is TweenVisual => typeof (v as Partial<TweenVisual>).frameAt === 'function'

const RATES = [1, 0.5, 1.5]

function useStoredFlag(key: string, initial: boolean): [boolean, (v: boolean) => void] {
  const [value, setValue] = useState(() => {
    try {
      const raw = window.localStorage.getItem(key)
      return raw === null ? initial : raw === '1'
    } catch {
      return initial
    }
  })
  const set = (v: boolean) => {
    setValue(v)
    try {
      window.localStorage.setItem(key, v ? '1' : '0')
    } catch {
      // Storage unavailable: keep it for this page.
    }
  }
  return [value, set]
}

/**
 * The lesson animation as a small media player: the scene, a caption synced to
 * the step, and play, pause, step, scrub, replay, speed, captions and motion
 * controls. Flat scenes are interpolated frame by frame, so pausing or
 * scrubbing stops the picture exactly; other visuals cross-fade between steps.
 */
export function LessonAnimation({
  lesson,
  stepIndex,
  timeline,
  autoplay,
  onPlayPause,
  onPrev,
  onNext,
  onSelect,
  rate,
  onRate,
  reduced,
  motionChoice,
  onMotion,
}: Props) {
  const { steps, Visual } = lesson
  const count = steps.length
  const last = count - 1
  const { seg } = timeline
  const [captions, setCaptions] = useStoredFlag('conduit:captions', true)
  const scrollerRef = useRef<HTMLDivElement>(null)
  const [scrubValue, setScrubValue] = useState<number | null>(null)

  const tween = hasFrames(Visual)
  const frameOf = useMemo(() => {
    if (!hasFrames(Visual)) return null
    const cache = new Map<number, SceneFrame>()
    return (i: number): SceneFrame => {
      if (i < 0) return EMPTY_FRAME
      if (!cache.has(i)) cache.set(i, Visual.frameAt(sceneOf(steps[i]) ?? ''))
      return cache.get(i)!
    }
  }, [Visual, steps])

  // What this move changes: the step's one idea. At rest, what the current step changed.
  const changed = useMemo(() => {
    if (!frameOf) return undefined
    const settled = seg.from === seg.to
    const from = settled ? seg.to - 1 : seg.from
    // The first step has nothing before it to compare with, except on replay.
    if (from === seg.to || (settled && from < 0)) return undefined
    const set = changedIds(frameOf(from), frameOf(seg.to))
    return set.size ? set : undefined
  }, [frameOf, seg.from, seg.to])

  const shown = timeline.shownIndex
  const shownStep = steps[shown]
  const captionStep = timeline.scrubbing ? steps[Math.round(timeline.position)] : steps[seg.to]
  const captionIndex = timeline.scrubbing ? Math.round(timeline.position) : seg.to

  // On a narrow screen the stage scrolls sideways: bring the step's change into view.
  // On page load it jumps there; after a move it glides.
  const [loadedAt] = useState(stepIndex)
  useEffect(() => {
    const el = scrollerRef.current
    if (!el || el.scrollWidth <= el.clientWidth + 4 || timeline.moving) return
    const onLoad = seg.to === loadedAt && seg.from === seg.to
    const marks = el.querySelectorAll<SVGGraphicsElement>('.is-changed')
    if (!marks.length) return
    const box = el.getBoundingClientRect()
    let lo = Infinity
    let hi = -Infinity
    for (const m of marks) {
      const r = m.getBoundingClientRect()
      lo = Math.min(lo, r.left - box.left + el.scrollLeft)
      hi = Math.max(hi, r.right - box.left + el.scrollLeft)
    }
    const centre = (lo + hi) / 2 - el.clientWidth / 2
    el.scrollTo({ left: Math.max(0, centre), behavior: reduced || onLoad ? 'auto' : 'smooth' })
  }, [seg.to, seg.from, loadedAt, timeline.moving, reduced])

  const showPause = autoplay || (timeline.moving && !timeline.frozen)
  const position = scrubValue ?? timeline.position

  function onScrubKey(event: KeyboardEvent<HTMLInputElement>) {
    // The slider moves a whole step per key press, like the step buttons.
    const keys: Record<string, () => void> = {
      ArrowRight: onNext,
      ArrowUp: onNext,
      ArrowLeft: onPrev,
      ArrowDown: onPrev,
      Home: () => onSelect(0),
      End: () => onSelect(last),
      PageUp: () => onSelect(Math.min(last, stepIndex + 2)),
      PageDown: () => onSelect(Math.max(0, stepIndex - 2)),
    }
    const run = keys[event.key]
    if (run) {
      event.preventDefault()
      run()
    }
  }

  function endScrub() {
    if (scrubValue === null) return
    setScrubValue(null)
    const nearest = timeline.release()
    if (nearest !== stepIndex) onSelect(nearest)
  }

  const label = `${lesson.title}: animated diagram`

  let stage
  if (tween && frameOf) {
    const frame = lerpFrame(frameOf(seg.from), frameOf(seg.to), seg.t)
    stage = <FlatScene frame={frame} changed={changed} moving={timeline.moving} label={`${label}. ${captionOf(shownStep)}`} />
  } else {
    const fading = timeline.moving
    const from = Math.max(0, seg.from)
    const mix = easeInOut(seg.t)
    stage = (
      <div className="anim-fade">
        {/* Every step, laid out unseen in the same cell, so the canvas keeps the largest step's size throughout. */}
        {steps.map((s, i) => (
          <div key={s.id} className="anim-layer anim-sizer" aria-hidden="true" inert>
            <Visual stepIndex={i} playing={false} stepId={sceneOf(s)} flowId={s.flowId} />
          </div>
        ))}
        {fading ? (
          <div className="anim-layer" aria-hidden="true" style={{ opacity: 1 - mix }}>
            <Visual stepIndex={from} playing={false} stepId={sceneOf(steps[from])} flowId={steps[from]?.flowId} />
          </div>
        ) : null}
        <div className="anim-layer" style={{ opacity: fading ? mix : 1 }}>
          <Visual stepIndex={seg.to} playing={false} stepId={sceneOf(steps[seg.to])} flowId={steps[seg.to]?.flowId} />
        </div>
      </div>
    )
  }

  return (
    <figure className="anim" aria-label={label} data-moving={timeline.moving || undefined}>
      {lesson.metrics?.length ? (
        <MetricStrip metrics={lesson.metrics} values={shownStep?.metrics} focus={shownStep?.metricFocus} />
      ) : null}

      <div
        className={`anim-stage${tween ? ' is-tween' : ' is-fade'}`}
        ref={scrollerRef}
        tabIndex={0}
        role="group"
        aria-label="Diagram. Scroll sideways on a small screen."
      >
        {stage}
      </div>

      {captions ? (
        <figcaption className="anim-caption" data-caption>
          <span className="anim-caption-step">Step {captionIndex + 1}</span>
          {/* The caption box is as tall as the longest caption, so the controls below never move. */}
          <span className="anim-caption-text">
            <span aria-live="polite">
              {captionOf(captionStep)}
              {reduced ? (
                <span className="anim-caption-note" style={changed ? undefined : { visibility: 'hidden' }}>
                  {' '}
                  What changed is outlined.
                </span>
              ) : null}
            </span>
            {steps.map((s) => (
              <span key={s.id} className="anim-caption-sizer" aria-hidden="true">
                {captionOf(s)}
                {reduced ? <span className="anim-caption-note"> What changed is outlined.</span> : null}
              </span>
            ))}
          </span>
        </figcaption>
      ) : (
        <figcaption className="sr-only" aria-live="polite">
          Step {captionIndex + 1}: {captionOf(captionStep)}
        </figcaption>
      )}

      <div className="anim-controls" role="group" aria-label="Animation controls">
        <div className="anim-buttons">
          <button type="button" className="anim-btn" onClick={onPrev} disabled={stepIndex === 0} aria-label="Previous step" title="Previous step (←)">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 6v12M18 6l-8 6 8 6z" /></svg>
          </button>
          <button
            type="button"
            className="anim-btn anim-play"
            onClick={onPlayPause}
            aria-label={showPause ? 'Pause' : timeline.frozen ? 'Resume' : 'Play all steps'}
            title={showPause ? 'Pause (Space)' : 'Play (Space)'}
          >
            {showPause ? (
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5h3v14H8zM13 5h3v14h-3z" /></svg>
            ) : (
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z" /></svg>
            )}
          </button>
          <button type="button" className="anim-btn" onClick={onNext} disabled={stepIndex >= last} aria-label="Next step" title="Next step (→)">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17 6v12M6 6l8 6-8 6z" /></svg>
          </button>
        </div>

        <div className="anim-scrub" style={{ '--ticks': last } as CSSProperties}>
          <input
            type="range"
            min={0}
            max={last}
            step={0.01}
            value={position}
            aria-label="Scrub through the animation"
            aria-valuetext={`Step ${Math.round(position) + 1} of ${count}: ${captionOf(steps[Math.round(position)])}`}
            onChange={(e) => {
              const v = Number(e.target.value)
              setScrubValue(v)
              timeline.scrub(v)
            }}
            onPointerUp={endScrub}
            onPointerCancel={endScrub}
            onBlur={endScrub}
            onKeyDown={onScrubKey}
          />
          <span className="anim-ticks" aria-hidden="true">
            {steps.map((s, i) => (
              <span
                key={s.id}
                className={i <= Math.round(position) ? 'is-past' : undefined}
                style={{ left: `${last ? (i / last) * 100 : 0}%` }}
              />
            ))}
          </span>
        </div>

        <span className="anim-count" aria-hidden="true">
          {stepIndex + 1} / {count}
        </span>

        <div className="anim-options">
          <button type="button" className="anim-btn" onClick={timeline.replay} aria-label="Replay this step" title="Replay this step (R)">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12a7 7 0 1 0 2.1-5M5 4v4h4" /></svg>
          </button>
          <button
            type="button"
            className="anim-btn anim-text-btn"
            onClick={() => onRate(RATES[(RATES.indexOf(rate) + 1) % RATES.length])}
            aria-label={`${rate}× speed`}
            title="Playback speed"
          >
            {rate}×
          </button>
          <button
            type="button"
            className="anim-btn anim-text-btn"
            onClick={() => setCaptions(!captions)}
            aria-pressed={captions}
            aria-label="CC captions"
            title="Captions"
          >
            CC
          </button>
          <button
            type="button"
            className="anim-btn anim-text-btn"
            onClick={() => onMotion(reduced ? 'full' : 'reduced')}
            aria-pressed={reduced}
            aria-label="Reduce motion"
            title={motionChoice === 'system' ? 'Reduce motion (following your system setting)' : 'Reduce motion'}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 8h6M1 12h7M2 16h6" /><circle cx="16" cy="12" r="5" /></svg>
          </button>
        </div>
      </div>
    </figure>
  )
}
