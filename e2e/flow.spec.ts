import { expect, test } from '@playwright/test'
import { freshVisit, settle } from './helpers'

/**
 * The scripted learner task, as in the UX audit: find a lesson, learn the
 * concept, finish the timed exercise, check the rubric.
 */
test('find a lesson, learn it, finish the timed exercise, score it', async ({ page, isMobile }) => {
  await freshVisit(page, '/lessons')

  // 1. Find the lesson from the interview question, not the lesson title.
  await page.getByRole('button', { name: /search lessons/i }).click()
  await page.getByRole('combobox').fill('top 2 per category')
  await page.getByRole('option', { name: /top n per group/i }).first().click()
  await expect(page).toHaveURL(/\/lessons\/sql-top-n/)
  await expect(page.getByRole('navigation', { name: 'Lesson stages' })).toBeVisible()

  // 2. Learn: answer each question, then Next until the lesson hands over to the exercise.
  for (let step = 1; step <= 12; step += 1) {
    await expect(page.locator('.story-count')).toContainText(`Step ${step} /`)
    const choices = page.locator('.quiz-q').filter({ has: page.locator('.quiz-choice:not([disabled])') })
    while (await choices.count()) await choices.first().locator('.quiz-choice').first().click()
    const next = page.locator('.story-nav .story-next')
    // On a phone the way forward is pinned to the bottom of the screen.
    if (isMobile) await expect(next).toBeInViewport()
    if ((await next.evaluate((el) => el.tagName)) === 'A') break
    await next.click()
  }
  await page.getByRole('link', { name: /timed interview exercise/i }).click()
  await expect(page).toHaveURL(/\/exercise$/)

  // 3. The timed exercise: start the clock, write the query, run the tests.
  await page.getByRole('button', { name: 'Start the clock' }).click()
  await expect(page.locator('.ex-timer')).toHaveClass(/is-running/)
  await page.getByRole('textbox', { name: /your query/i }).fill(`SELECT category, product_id, revenue
FROM (
  SELECT *, ROW_NUMBER() OVER (PARTITION BY category ORDER BY revenue DESC, product_id) AS rn
  FROM sales
) t
WHERE rn <= 2;`)
  await page.getByRole('button', { name: 'Run and test' }).click()
  await expect(page.getByText('All tests pass: the rows match.')).toBeVisible({ timeout: 20_000 })

  // The timer stays in view while the learner works.
  await page.getByRole('button', { name: 'Run and test' }).scrollIntoViewIfNeeded()
  await expect(page.locator('.ex-timer-clock')).toBeInViewport()

  // 4. The pass message hands over to the rubric and moves focus there.
  await page.getByRole('button', { name: /score how you got there/i }).click()
  await expect(page.getByRole('heading', { name: /score yourself/i })).toBeFocused()
  const items = page.locator('#rubric input[type="checkbox"]')
  for (let i = 0; i < (await items.count()); i += 1) await items.nth(i).check()
  await expect(page.getByTestId('rubric-score')).toHaveText('6 / 6')
  await expect(page.locator('.ex-verdict')).toContainText('likely pass')
  await expect(page.getByRole('link', { name: /next lesson/i })).toBeVisible()
})

test.describe('lesson animation player', () => {
  test('steps, pauses mid-move, scrubs and keeps the caption in sync', async ({ page }) => {
    await freshVisit(page, '/lessons/spark-shuffle/2')
    const caption = page.locator('[data-caption]')
    await expect(caption).toContainText('Step 2')

    // Step forward with the player's own button.
    await page.getByRole('button', { name: 'Next step' }).click()
    await expect(page).toHaveURL(/spark-shuffle\/3$/)
    await expect(caption).toContainText('Step 3')

    // Pause part-way through a move: the picture holds between the two steps.
    await page.getByRole('button', { name: 'Next step' }).click()
    await page.getByRole('button', { name: 'Pause' }).click()
    const held = await page.locator('input[type="range"]').inputValue()
    await page.waitForTimeout(400)
    expect(await page.locator('input[type="range"]').inputValue()).toBe(held)
    expect(Number(held)).toBeGreaterThan(2)
    expect(Number(held)).toBeLessThan(3)
    await page.getByRole('button', { name: 'Resume' }).click()
    await settle(page)
    expect(await page.locator('input[type="range"]').inputValue()).toBe('3')

    // Scrub with the keyboard: one step per arrow key, Home to the start.
    const scrub = page.getByRole('slider', { name: /scrub/i })
    await scrub.focus()
    await page.keyboard.press('ArrowLeft')
    await expect(page).toHaveURL(/spark-shuffle\/3$/)
    await expect(scrub).toHaveAttribute('aria-valuetext', /Step 3 of 7/)
    await page.keyboard.press('Home')
    await expect(page).toHaveURL(/spark-shuffle\/1$/)
    await expect(caption).toContainText('Step 1')

    // Scrub with the pointer: release snaps to the nearest step.
    const box = (await scrub.boundingBox())!
    await page.mouse.move(box.x + 4, box.y + box.height / 2)
    await page.mouse.down()
    await page.mouse.move(box.x + box.width * 0.52, box.y + box.height / 2, { steps: 5 })
    await page.mouse.up()
    await expect(page).toHaveURL(/spark-shuffle\/4$/)
  })

  test('captions can be turned off and stay announced to screen readers', async ({ page }) => {
    await freshVisit(page, '/lessons/spark-shuffle/2')
    await page.getByRole('button', { name: 'CC captions' }).click()
    await expect(page.locator('[data-caption]')).toHaveCount(0)
    await expect(page.locator('figcaption.sr-only')).toContainText('Step 2')
  })

  test('play runs the steps on its own and pause stops it', async ({ page }) => {
    await freshVisit(page, '/lessons/spark-shuffle/2')
    await page.getByRole('button', { name: 'Play all steps' }).click()
    await expect(page).toHaveURL(/spark-shuffle\/3$/)
    await page.getByRole('button', { name: 'Pause' }).click()
    await page.waitForTimeout(5000)
    await expect(page).toHaveURL(/spark-shuffle\/3$/)
  })
})

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' })

  test('a step change lands at once, nothing loops, and the change is outlined', async ({ page }) => {
    await freshVisit(page, '/lessons/spark-shuffle/2')
    await page.getByRole('button', { name: 'Next step' }).click()
    await page.waitForTimeout(50)
    expect(await page.locator('.anim[data-moving]').count()).toBe(0)
    const running = await page.evaluate(() =>
      document.getAnimations().filter((a) => a.playState === 'running' && Number(a.effect?.getTiming().duration ?? 0) > 50).length,
    )
    expect(running).toBe(0)
    await expect(page.locator('.anim-caption [aria-live] .anim-caption-note')).toBeVisible()
    await expect(page.locator('.anim-caption [aria-live]')).toContainText('What changed is outlined.')
    await expect(page.locator('.flat-scene .is-changed').first()).toBeVisible()
    await expect(page.getByRole('button', { name: 'Reduce motion' })).toHaveAttribute('aria-pressed', 'true')
  })

  test('the canvas and caption keep one size on every step', async ({ page }) => {
    // A table lesson whose steps differ most in height.
    await freshVisit(page, '/lessons/model-star/1')
    const count = Number((await page.locator('.anim-count').textContent())?.split('/')[1])
    const sizes = new Set<string>()
    const controls = new Set<number>()
    for (let i = 0; i < count; i += 1) {
      if (i) await page.getByRole('button', { name: 'Next step' }).click()
      await expect(page.locator('.anim-count')).toContainText(`${i + 1} /`)
      const stage = await page.locator('.anim-stage').boundingBox()
      const caption = await page.locator('.anim-caption').boundingBox()
      sizes.add(`${Math.round(stage!.width)}x${Math.round(stage!.height)} ${Math.round(caption!.height)}`)
      // Measured from the canvas top, so page scrolling doesn't count.
      controls.add(Math.round((await page.locator('.anim-controls').boundingBox())!.y - stage!.y))
    }
    expect([...sizes]).toHaveLength(1)
    expect([...controls]).toHaveLength(1)
  })

  test('the learner can turn motion back on for this site', async ({ page }) => {
    await freshVisit(page, '/lessons/spark-shuffle/2')
    await page.getByRole('button', { name: 'Reduce motion' }).click()
    await expect(page.getByRole('button', { name: 'Reduce motion' })).toHaveAttribute('aria-pressed', 'false')
    await page.getByRole('button', { name: 'Next step' }).click()
    await expect(page.locator('.anim[data-moving]')).toHaveCount(1)
  })
})
