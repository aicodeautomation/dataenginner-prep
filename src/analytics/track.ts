import { track as vercelTrack } from '@vercel/analytics'

/**
 * Vercel Web Analytics: cookie-free page views (every route change) plus the
 * few learner events below. It is only built into Vercel deployments
 * (`VERCEL=1` at build time, see vite.config.ts), so local dev, `vite preview`
 * and the e2e server never load the script or send anything.
 */
export const analyticsEnabled = __VERCEL_ANALYTICS__

type Events = {
  /** A learner reached the last step of a lesson. */
  'Lesson finished': { lesson: string }
  /** The exercise timer was started. */
  'Exercise started': { lesson: string; kind: string }
  /** A SQL exercise was run against Postgres; `pass` is whether the rows matched. */
  'SQL run': { lesson: string; pass: boolean }
  /** The model answer was revealed. */
  'Model answer shown': { lesson: string; scored: boolean }
}

export function track<E extends keyof Events>(name: E, props: Events[E]) {
  if (analyticsEnabled) vercelTrack(name, props)
}
