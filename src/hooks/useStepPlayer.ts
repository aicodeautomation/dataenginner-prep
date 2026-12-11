import { useCallback, useEffect, useState } from 'react'

type Options = {
  stepCount: number
  /** The step the URL points at. The URL is the source of truth for the current step. */
  stepIndex: number
  /** Move to another step (usually by navigating). */
  goTo: (index: number) => void
  /** How long autoplay waits on a step, given its index. */
  dwellMs: (index: number) => number
  /** Steps autoplay should stop on, such as a question the learner must answer. */
  holds?: (index: number) => boolean
}

/**
 * Learner-paced stepping. Autoplay is off by default and, when on, waits for
 * reading time per step instead of a fixed interval. The picture itself is
 * drawn by the scene timeline (src/components/anim), which this only steers.
 */
export function useStepPlayer({ stepCount, stepIndex, goTo, dwellMs, holds }: Options) {
  const [playing, setPlaying] = useState(false)

  const last = stepCount - 1
  const atEnd = stepIndex >= last

  // Autoplay stops by itself on the last step, and waits on a question.
  const held = holds?.(stepIndex) ?? false
  const autoplaying = playing && !atEnd && !held

  useEffect(() => {
    if (!autoplaying) return
    const id = window.setTimeout(() => goTo(stepIndex + 1), dwellMs(stepIndex))
    return () => window.clearTimeout(id)
  }, [autoplaying, stepIndex, goTo, dwellMs])

  const next = useCallback(() => {
    setPlaying(false)
    if (stepIndex < last) goTo(stepIndex + 1)
  }, [goTo, last, stepIndex])

  const prev = useCallback(() => {
    setPlaying(false)
    if (stepIndex > 0) goTo(stepIndex - 1)
  }, [goTo, stepIndex])

  const select = useCallback(
    (index: number) => {
      setPlaying(false)
      goTo(Math.max(0, Math.min(index, last)))
    },
    [goTo, last],
  )

  const toggle = useCallback(() => {
    if (autoplaying) {
      setPlaying(false)
      return
    }
    // Play answers at once: it moves on now, then waits reading time on each step.
    goTo(atEnd ? 0 : stepIndex + 1)
    setPlaying(true)
  }, [atEnd, autoplaying, goTo, stepIndex])

  return {
    stepIndex,
    playing: autoplaying,
    atEnd,
    next,
    prev,
    select,
    toggle,
    pause: useCallback(() => setPlaying(false), []),
  }
}

/** Reading time for a step: a floor plus a per-word allowance. */
export function readingDwellMs(text: string): number {
  const words = text.trim().split(/\s+/).length
  return Math.min(16000, 3500 + words * 230)
}
