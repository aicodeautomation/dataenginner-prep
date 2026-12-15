import { Analytics as VercelAnalytics } from '@vercel/analytics/react'
import { analyticsEnabled } from './track'

/** Page views for every route change; renders nothing outside Vercel builds. */
export function Analytics() {
  return analyticsEnabled ? <VercelAnalytics /> : null
}
