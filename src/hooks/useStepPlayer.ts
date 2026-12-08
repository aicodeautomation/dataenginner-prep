import { useCallback, useEffect, useRef, useState } from 'react'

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

const REPLAY_GAP_MS = 450

/**
 * Learner-paced stepping. Autoplay is off by default and, when on, waits for
 * reading time per step instead of a fixed interval.
 *
 * `visualIndex` is what the diagram should draw. It equals `stepIndex`, except
 * during a replay, when it briefly shows the previous step so the transition
 * into the current one plays again. `replayKey` changes on replay of the first
 * step, where there is no previous state, so the visual can remount.
 */
export function useStepPlayer({ stepCount, stepIndex, goTo, dwellMs, holds }: Options) {
  const [playing, setPlaying] = useState(false)
  const [replay, setReplay] = useState<{ from: number; at: number } | null>(null)
  const [replayKey, setReplayKey] = useState(0)
  const replayTimer = useRef<number | undefined>(undefined)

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

  useEffect(() => () => window.clearTimeout(replayTimer.current), [])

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
    if (atEnd) goTo(0)
    else if (held) goTo(stepIndex + 1)
    setPlaying(true)
  }, [atEnd, autoplaying, goTo, held, stepIndex])

  const replayStep = useCallback(() => {
    window.clearTimeout(replayTimer.current)
    if (stepIndex === 0) {
      setReplayKey((key) => key + 1)
      return
    }
    setReplay({ from: stepIndex - 1, at: stepIndex })
    replayTimer.current = window.setTimeout(() => setReplay(null), REPLAY_GAP_MS)
  }, [stepIndex])

  return {
    stepIndex,
    visualIndex: replay && replay.at === stepIndex ? replay.from : stepIndex,
    replayKey,
    playing: autoplaying,
    atEnd,
    next,
    prev,
    select,
    toggle,
    replay: replayStep,
    pause: () => setPlaying(false),
  }
}

/** Reading time for a step: a floor plus a per-word allowance. */
export function readingDwellMs(text: string): number {
  const words = text.trim().split(/\s+/).length
  return Math.min(16000, 3500 + words * 230)
}
