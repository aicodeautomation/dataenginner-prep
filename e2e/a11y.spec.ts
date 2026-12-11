import { AxeBuilder } from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { AXE_TAGS, freshVisit } from './helpers'

/** Zero serious or critical axe violations (WCAG 2.2 A and AA) on every kind of page. */
const PAGES = [
  ['lesson index', '/lessons'],
  ['flat-scene lesson', '/lessons/spark-shuffle/4'],
  ['table lesson with a question', '/lessons/sql-top-n/1'],
  ['lesson last step', '/lessons/sql-top-n/6'],
  ['SQL exercise', '/lessons/sql-top-n/exercise'],
  ['design exercise', '/lessons/design-clickstream/exercise'],
] as const

for (const [name, path] of PAGES) {
  test(`axe: ${name}`, async ({ page }) => {
    await freshVisit(page, path)
    const results = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze()
    const serious = results.violations
      .filter((v) => v.impact === 'serious' || v.impact === 'critical')
      .map((v) => `${v.id} (${v.impact}): ${v.help} at ${v.nodes.map((n) => n.target.join(' ')).slice(0, 3).join(', ')}`)
    expect(serious).toEqual([])
  })
}

test('axe: search and course menu open', async ({ page }) => {
  await freshVisit(page, '/lessons/sql-top-n/1')
  await page.getByRole('button', { name: /search lessons/i }).click()
  let results = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze()
  expect(results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => v.id)).toEqual([])
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: /course menu/i }).click()
  results = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze()
  expect(results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => v.id)).toEqual([])
})
