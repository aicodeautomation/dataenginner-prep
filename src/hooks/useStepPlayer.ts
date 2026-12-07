import { useEffect, useState } from 'react'

type Options = {
  stepCount: number
  intervalMs?: number
}

export function useStepPlayer({ stepCount, intervalMs = 2200 }: Options) {
  const [stepIndex, setStepIndex] = useState(0)
  const [playing, setPlaying] = useState(true)

  useEffect(() => {
    setStepIndex(0)
    setPlaying(true)
  }, [stepCount])

  useEffect(() => {
    if (!playing || stepCount <= 1) return
    const id = window.setInterval(() => {
      setStepIndex((current) => (current + 1) % stepCount)
    }, intervalMs)
    return () => window.clearInterval(id)
  }, [playing, stepCount, intervalMs])

  return {
    stepIndex,
    playing,
    setStepIndex,
    pause: () => setPlaying(false),
    toggle: () => setPlaying((value) => !value),
    next: () => {
      setPlaying(false)
      setStepIndex((current) => Math.min(current + 1, stepCount - 1))
    },
    prev: () => {
      setPlaying(false)
      setStepIndex((current) => Math.max(current - 1, 0))
    },
  }
}
