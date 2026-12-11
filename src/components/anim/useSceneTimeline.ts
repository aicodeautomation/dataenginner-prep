import { useCallback, useEffect, useRef, useState } from 'react'
import { type Segment, segmentAt, segmentPosition, segmentTo } from './timeline'
import { durationToken } from './useMotion'

type Options = {
  /** The step the lesson is on (from the URL). */
  target: number
  count: number
  reduced: boolean
  /** Playback rate: 0.5 is half speed. */
  rate: number
}

/**
 * Drives the playhead between steps. Moves take --dur-scene (scaled by rate);
 * with reduced motion they finish at once. pause() freezes a move part-way,
 * scrub() puts the playhead anywhere, and release() settles it on the nearest
 * step, which it returns so the caller can navigate there.
 */
export function useSceneTimeline({ target, count, reduced, rate }: Options) {
  const [seg, setSeg] = useState<Segment>({ from: target, to: target, t: 1 })
  const [frozen, setFrozen] = useState(false)
  const [scrubbing, setScrubbing] = useState(false)
  const last = count - 1

  // A new step from outside (Next, Back, the step list, autoplay, a link).
  const [seenTarget, setSeenTarget] = useState(target)
  if (seenTarget !== target) {
    setSeenTarget(target)
    setSeg((s) => segmentTo(s, target))
    setFrozen(false)
  }

  // With reduced motion a move lands at once (scrubbing still shows in-between frames).
  const shown = reduced && !scrubbing && !frozen ? { ...seg, t: 1 } : seg
  const running = shown.t < 1 && !frozen && !scrubbing
  const segRef = useRef(shown)
  useEffect(() => {
    segRef.current = shown
  })

  useEffect(() => {
    if (!running) return
    const ms = durationToken('--dur-scene', 900) / rate
    let raf = 0
    let prev = performance.now()
    let t = segRef.current.t
    const tick = (now: number) => {
      t = Math.min(1, t + (now - prev) / Math.max(1, ms))
      prev = now
      setSeg((s) => ({ ...s, t }))
      if (t < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [running, rate])

  const pause = useCallback(() => setFrozen(true), [])
  const resume = useCallback(() => setFrozen(false), [])

  const scrub = useCallback(
    (position: number) => {
      setScrubbing(true)
      setSeg(segmentAt(position, last))
    },
    [last],
  )

  /** Ends a scrub on the nearest step and returns it. */
  const release = useCallback((): number => {
    const s = segRef.current
    const nearest = Math.round(segmentPosition(s))
    setScrubbing(false)
    setFrozen(false)
    setSeg((cur) => segmentTo(cur, nearest))
    return nearest
  }, [])

  const replay = useCallback(() => {
    setFrozen(false)
    setSeg({ from: target - 1, to: target, t: 0 })
  }, [target])

  // A move counts from its very first frame, so nothing draws the new step before the move has begun.
  const moving = shown.t < 1 && shown.from !== shown.to
  return {
    seg: shown,
    position: segmentPosition(shown),
    /** The step whose picture is mostly on screen. */
    shownIndex: shown.t >= 0.5 ? shown.to : Math.max(0, shown.from),
    moving,
    frozen: frozen && moving,
    scrubbing,
    pause,
    resume,
    scrub,
    release,
    replay,
  }
}
