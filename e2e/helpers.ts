import type { Page } from '@playwright/test'

/** A first-time learner: no saved progress, captions on, motion preference from the system. */
export async function freshVisit(page: Page, path: string) {
  await page.goto('/lessons')
  await page.evaluate(() => window.localStorage.clear())
  await page.goto(path)
  await settle(page)
}

/** Wait for fonts and for any scene move to land. */
export async function settle(page: Page) {
  await page.waitForLoadState('networkidle')
  await page.evaluate(() => document.fonts.ready)
  await page.waitForFunction(() => !document.querySelector('.anim[data-moving]'))
}

export const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']
