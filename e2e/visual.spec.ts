import { expect, test } from '@playwright/test'
import { freshVisit, settle } from './helpers'

/**
 * Visual regression for every page type, desktop and phone. Scenes are drawn
 * from interpolated frames, so a paused or scrubbed frame is exact and can be
 * snapshotted too. Accept intended changes with npm run test:visual:update.
 */
const PAGES = [
  ['index', '/lessons'],
  ['lesson-flat-scene', '/lessons/spark-shuffle/4'],
  ['lesson-table-scene', '/lessons/sql-top-n/3'],
  ['lesson-quiz', '/lessons/sql-top-n/1'],
  ['lesson-last-step', '/lessons/sql-top-n/6'],
  ['exercise-sql', '/lessons/sql-top-n/exercise'],
  ['exercise-design', '/lessons/design-clickstream/exercise'],
] as const

for (const [name, path] of PAGES) {
  test(`page: ${name}`, async ({ page }) => {
    await freshVisit(page, path)
    await expect(page).toHaveScreenshot(`${name}.png`)
  })
}

test('scene: mid-move frame at 50%', async ({ page }) => {
  await freshVisit(page, '/lessons/spark-shuffle/3')
  const scrub = page.getByRole('slider', { name: /scrub/i })
  // Put the playhead halfway between step 3 and step 4 and hold it there.
  await scrub.evaluate((el: HTMLInputElement) => {
    const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!
    set.call(el, '2.5')
    el.dispatchEvent(new Event('input', { bubbles: true }))
  })
  await expect(page.locator('.anim-stage')).toHaveScreenshot('scene-mid-move.png')
})

test('exercise: scored state', async ({ page }) => {
  await freshVisit(page, '/lessons/sql-top-n/exercise')
  await page.locator('#rubric input[type="checkbox"]').first().check()
  await settle(page)
  await expect(page.locator('#rubric')).toHaveScreenshot('rubric-scored.png')
})
