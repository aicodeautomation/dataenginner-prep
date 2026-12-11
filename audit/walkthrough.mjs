// UX audit: scripted task walkthrough, axe (WCAG 2.2 AA), tap targets, overflow,
// screenshots and animation frames, on desktop and on a phone.
//
//   node audit/walkthrough.mjs <baseUrl> <outDir>
//
// Writes <outDir>/walkthrough.json, <outDir>/axe.json and PNGs/GIFs into <outDir>.
import { AxeBuilder } from '@axe-core/playwright'
import { execFileSync } from 'node:child_process'
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { chromium, devices } from 'playwright'

const [base = 'http://localhost:4173', out = 'docs/ux-audit/run'] = process.argv.slice(2)
mkdirSync(out, { recursive: true })

const VIEWPORTS = {
  desktop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 },
  phone: { ...devices['iPhone 13'], deviceScaleFactor: 2 },
}

const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']

const PAGES = [
  ['index', '/lessons'],
  ['lesson-first-step', '/lessons/spark-shuffle/1'],
  ['lesson-quiz-step', '/lessons/sql-top-n/1'],
  ['lesson-mid-step', '/lessons/spark-shuffle/4'],
  ['exercise', '/lessons/sql-top-n/exercise'],
]

const browser = await chromium.launch()
const report = { base, when: new Date().toISOString(), runs: {} }
const axeReport = {}

for (const [vpName, vp] of Object.entries(VIEWPORTS)) {
  const context = await browser.newContext({ ...vp, reducedMotion: 'no-preference' })
  const page = await context.newPage()
  const run = { pages: {}, walkthrough: [] }
  report.runs[vpName] = run

  // 1. Static pages: screenshot, axe, tap targets, overflow.
  for (const [name, path] of PAGES) {
    const resp = await page.goto(base + path, { waitUntil: 'networkidle' })
    await page.waitForTimeout(800)
    const finalPath = new URL(page.url()).pathname
    await page.screenshot({ path: join(out, `${vpName}-${name}.png`) })
    await page.screenshot({ path: join(out, `${vpName}-${name}-full.png`), fullPage: true })
    const axe = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze()
    const violations = axe.violations.map((v) => ({
      id: v.id,
      impact: v.impact,
      help: v.help,
      wcag: v.tags.filter((t) => t.startsWith('wcag')),
      nodes: v.nodes.length,
      sample: v.nodes.slice(0, 3).map((n) => n.target.join(' ')),
    }))
    axeReport[`${vpName}:${name}`] = violations
    const layout = await page.evaluate(() => {
      const small = []
      for (const el of document.querySelectorAll('a, button, input, select, textarea, [role="button"], summary')) {
        const r = el.getBoundingClientRect()
        if (r.width === 0 || r.height === 0) continue
        const style = getComputedStyle(el)
        if (style.visibility === 'hidden' || style.display === 'none') continue
        // WCAG 2.5.8 (AA): at least 24 by 24 CSS px, inline links in text excepted.
        if ((r.width < 24 || r.height < 24) && !(el.tagName === 'A' && style.display === 'inline')) {
          small.push(`${el.tagName.toLowerCase()} "${(el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 30)}" ${Math.round(r.width)}x${Math.round(r.height)}`)
        }
      }
      const visual = document.querySelector('.lesson-visual, .lesson-stage')
      const vr = visual?.getBoundingClientRect()
      const next = document.querySelector('.story-next')
      const nr = next?.getBoundingClientRect()
      return {
        horizontalOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
        pageHeight: document.documentElement.scrollHeight,
        viewportHeight: innerHeight,
        smallTargets: small,
        visualTop: vr ? Math.round(vr.top + scrollY) : null,
        visualHeight: vr ? Math.round(vr.height) : null,
        nextButtonTop: nr ? Math.round(nr.top + scrollY) : null,
        nextButtonAboveFold: nr ? nr.top + scrollY < innerHeight : null,
      }
    })
    run.pages[name] = {
      path,
      finalPath,
      status: resp?.status(),
      axe: {
        violations: violations.length,
        serious: violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').length,
        ids: violations.map((v) => `${v.id} (${v.impact}, ${v.nodes})`),
      },
      ...layout,
    }
  }

  // 2. Scripted task walkthrough.
  const log = (task, ok, detail) => run.walkthrough.push({ task, ok, detail, t: Date.now() - t0 })
  let clicks = 0
  const click = async (locator) => {
    clicks += 1
    await locator.click()
  }
  await context.clearCookies()
  await page.goto(base + '/', { waitUntil: 'networkidle' })
  await page.evaluate(() => localStorage.clear())
  await page.goto(base + '/', { waitUntil: 'networkidle' })
  const t0 = Date.now()

  // Task 1: find the "top N per group" lesson.
  try {
    const searchBtn = page.locator('.site-search, button[aria-label*="Search" i]').first()
    if (await searchBtn.isVisible()) await click(searchBtn)
    else await page.keyboard.press('/')
    // A learner types the interview question, not the lesson title.
    const tried = []
    let target
    for (const q of ['top 2 per category', 'top n per group', 'top n']) {
      await page.getByRole('combobox').fill(q)
      await page.waitForTimeout(300)
      const options = page.getByRole('option')
      const texts = await options.allInnerTexts()
      tried.push(`"${q}": ${texts.length} results${texts[0] ? `, first "${texts[0].split('\n')[0]}"` : ''}`)
      const hit = options.filter({ hasText: /top n/i }).first()
      if (await hit.count()) {
        target = hit
        break
      }
    }
    if (!target) throw new Error(`not found. ${tried.join('; ')}`)
    await click(target)
    await page.waitForURL(/sql-top-n/)
    log('find lesson', tried.length === 1, `${tried.join('; ')}; opened ${new URL(page.url()).pathname}`)
  } catch (e) {
    log('find lesson', false, String(e.message).split('\n')[0])
    await page.goto(base + '/lessons/sql-top-n/1')
  }
  await page.screenshot({ path: join(out, `${vpName}-walk-1-found.png`) })

  // Task 2: learn the concept, stepping to the end and answering each question.
  try {
    let steps = 0
    let quizzes = 0
    let scrollsToNext = 0
    for (let guard = 0; guard < 30; guard += 1) {
      const quiz = page.locator('.quiz-choice:not([disabled])').first()
      if (await quiz.count()) {
        await quiz.scrollIntoViewIfNeeded()
        await click(quiz)
        quizzes += 1
      }
      const next = page.locator('button.story-next').first()
      if (!(await next.count()) || (await next.isDisabled())) break
      const box = await next.boundingBox()
      if (box && box.y > (page.viewportSize()?.height ?? 900)) scrollsToNext += 1
      await next.scrollIntoViewIfNeeded()
      await click(next)
      steps += 1
      await page.waitForTimeout(150)
    }
    log('learn the concept', true, `${steps} Next presses, ${quizzes} questions answered, Next was below the fold ${scrollsToNext} times`)
  } catch (e) {
    log('learn the concept', false, String(e.message).split('\n')[0])
  }
  await page.screenshot({ path: join(out, `${vpName}-walk-2-last-step.png`) })

  // Task 3: open and finish the timed exercise.
  try {
    const toExercise = page.locator('a.story-next, a[href$="/exercise"]').first()
    if (!(await toExercise.count())) throw new Error('no link to the exercise on the last step')
    await toExercise.scrollIntoViewIfNeeded()
    await click(toExercise)
    await page.waitForURL(/exercise/)
    await page.waitForLoadState('networkidle')
    const start = page.getByRole('button', { name: /start the clock|start/i }).first()
    await click(start)
    const editor = page.locator('textarea').first()
    await editor.scrollIntoViewIfNeeded()
    await editor.fill(`SELECT category, product_id, revenue
FROM (
  SELECT *, ROW_NUMBER() OVER (PARTITION BY category ORDER BY revenue DESC, product_id) AS rn
  FROM sales
) t
WHERE rn <= 2;`)
    const run = page.getByRole('button', { name: /run/i }).first()
    await click(run)
    const verdict = page.locator('.ex-pass, .ex-fail').first()
    await verdict.waitFor({ timeout: 20000 })
    const text = (await verdict.innerText()).split('\n')[0]
    log('finish the timed exercise', /pass/i.test(text), text)
  } catch (e) {
    log('finish the timed exercise', false, String(e.message).split('\n')[0])
  }
  await page.screenshot({ path: join(out, `${vpName}-walk-3-ran.png`) })

  // Task 4: check the rubric.
  try {
    const boxes = page.locator('.ex-rubric input[type="checkbox"], [aria-label="Rubric"] input[type="checkbox"]')
    const n = await boxes.count()
    if (!n) throw new Error('no rubric checkboxes')
    const first = boxes.first()
    const fb = await first.boundingBox()
    const vh = page.viewportSize()?.height ?? 900
    const scrollY = await page.evaluate(() => scrollY)
    const below = fb ? fb.y + scrollY - (scrollY + vh) : 0
    for (let i = 0; i < n; i += 1) {
      await boxes.nth(i).scrollIntoViewIfNeeded()
      await click(boxes.nth(i))
    }
    const score = await page.locator('.ex-score, [data-testid="rubric-score"]').first().innerText()
    log('check the rubric', true, `${n} items ticked, score ${score}; rubric started ${Math.max(0, Math.round(below))}px below the visible area after the run`)
  } catch (e) {
    log('check the rubric', false, String(e.message).split('\n')[0])
  }
  await page.screenshot({ path: join(out, `${vpName}-walk-4-rubric.png`), fullPage: vpName === 'phone' })
  run.totalClicks = clicks
  run.totalMs = Date.now() - t0

  // 3. Animation frames: a step transition on the shuffle-join scene.
  try {
    const frameDir = join(out, `frames-${vpName}`)
    rmSync(frameDir, { recursive: true, force: true })
    mkdirSync(frameDir, { recursive: true })
    await page.goto(base + '/lessons/spark-shuffle/2', { waitUntil: 'networkidle' })
    await page.waitForTimeout(1200)
    const stage = page.locator('.lesson-stage').first()
    await stage.scrollIntoViewIfNeeded()
    const grab = async (i) => stage.screenshot({ path: join(frameDir, `f${String(i).padStart(3, '0')}.png`), animations: 'allow' })
    let i = 0
    for (; i < 4; i += 1) await grab(i)
    await page.keyboard.press('ArrowRight')
    const end = Date.now() + 2200
    while (Date.now() < end) await grab(i++)
    await page.keyboard.press('ArrowRight')
    const end2 = Date.now() + 2200
    while (Date.now() < end2) await grab(i++)
    const gif = join(out, `${vpName}-shuffle-transition.gif`)
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '12', '-i', join(frameDir, 'f%03d.png'),
      '-vf', `scale=${vpName === 'phone' ? 390 : 720}:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=96[p];[b][p]paletteuse`, gif])
    run.animationFrames = i
  } catch (e) {
    run.animationFrames = `failed: ${String(e.message).split('\n')[0]}`
  }

  await context.close()
}

// 4. Reduced motion: does anything still move?
{
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
  const page = await context.newPage()
  await page.goto(base + '/lessons/spark-shuffle/2', { waitUntil: 'networkidle' })
  await page.waitForTimeout(800)
  await page.keyboard.press('ArrowRight')
  await page.waitForTimeout(50)
  const running = await page.evaluate(() =>
    document.getAnimations().filter((a) => a.playState === 'running' && (a.effect?.getTiming().duration ?? 0) > 50).length,
  )
  const hasControls = await page.evaluate(() => ({
    pause: Boolean(document.querySelector('[aria-label*="pause" i], [aria-label*="play" i]')),
    scrub: Boolean(document.querySelector('input[type="range"]')),
    captions: Boolean(document.querySelector('[data-caption], .anim-caption')),
  }))
  report.reducedMotion = { runningAnimationsOver50ms: running, ...hasControls }
  await context.close()
}

await browser.close()
writeFileSync(join(out, 'walkthrough.json'), JSON.stringify(report, null, 2))
writeFileSync(join(out, 'axe.json'), JSON.stringify(axeReport, null, 2))
console.log(JSON.stringify(report, null, 2))
