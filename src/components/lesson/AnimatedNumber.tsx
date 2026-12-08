import { useEffect, useRef, useState } from 'react'

type Props = {
  value: number
  durationMs?: number
  format?: (value: number) => string
}

const defaultFormat = (value: number) => Math.round(value).toLocaleString('en-US')

/** Tweens from the previous value to the new one, so a change reads as motion. */
export function AnimatedNumber({ value, durationMs = 700, format = defaultFormat }: Props) {
  const [shown, setShown] = useState(value)
  const from = useRef(value)

  useEffect(() => {
    const start = from.current
    if (start === value) return
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const span = reduce ? 1 : durationMs
    const t0 = performance.now()
    let frame = 0
    const tick = (now: number) => {
      const t = Math.min(1, (now - t0) / span)
      const eased = 1 - Math.pow(1 - t, 3)
      const next = start + (value - start) * eased
      from.current = next
      setShown(next)
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [value, durationMs])

  return <>{format(shown)}</>
}
