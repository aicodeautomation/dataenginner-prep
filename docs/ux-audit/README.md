# UX audit: UI and lesson animations

Audit of the lesson → exercise → rubric experience, before and after the
redesign in this branch. Everything here is reproducible with the scripts in
[`audit/`](../../audit).

## What was measured, and where

| Target | What it is | Why |
|---|---|---|
| **Live** | `https://data-engineering-prep-hub.vercel.app` (production, `main`) | The app learners use today. It predates PR 10, so it has no exercise pages. |
| **PR 10** | Production build of PR 10's branch, served like Vercel (gzip, SPA fallback) by `audit/serve.mjs` | The base this branch builds on. PR 10's Vercel preview sits behind Vercel login, so it was built locally instead. |
| **After** | Production build of this branch, same server | The result. |

- **Viewports:** desktop 1440 × 900; phone = iPhone 13 (390 × 664, touch). Lighthouse uses its own mobile (Moto G Power, throttled) and desktop presets.
- **Lighthouse 13.8**, performance + accessibility + best practices, median of 3 runs per page (`audit/lighthouse.mjs`).
- **axe-core 4.14 via @axe-core/playwright**, tags `wcag2a wcag2aa wcag21a wcag21aa wcag22aa best-practice` (`audit/walkthrough.mjs`).
- **Scripted task walkthrough** (`audit/walkthrough.mjs`), on both viewports, as a first-time learner:
  1. *Find a lesson*: open search and type the interview question, "top 2 per category".
  2. *Learn the concept*: answer each question and press Next to the end of the lesson.
  3. *Finish the timed exercise*: start the clock, write the query, run the tests.
  4. *Check the rubric*: tick the rubric and read the score.
- **WCAG 2.5.8 target size**: every control smaller than 24 × 24 CSS px.
- **Animation frames**: the shuffle-join stage captured every ~80 ms across two step changes, turned into GIFs.

Raw results: `baseline-live/`, `baseline-pr10/` and `after/` each hold `lighthouse.json`, `axe.json` and `walkthrough.json`.

## Scores

### Lighthouse (mobile, median of 3)

| Page | Live perf / a11y | PR 10 perf / a11y | **After perf / a11y** |
|---|---|---|---|
| `/lessons` | 99 / 88 | 99 / 88 | **99 / 100** |
| `/lessons/spark-shuffle/1` | 99 / 91 | 98 / 91 | **99 / 100** |
| `/lessons/sql-top-n/exercise` | 99 / 91 | 99 / 90 | **99 / 100** |

Desktop was 100 / 100 before and after on all three pages. Lighthouse CI in this
branch also covers `/lessons/spark-shuffle/4` and `/lessons/sql-top-n/1`: all
five pages score performance 99 and accessibility 100, CLS ≤ 0.001.

Failing Lighthouse accessibility audits before: `button-name`, `link-name` (phone header). After: none.

### axe (WCAG 2.2 A/AA + best practice)

| Page | PR 10 desktop | PR 10 phone | **After desktop** | **After phone** |
|---|---|---|---|---|
| Lesson index | 0 | 2 serious | **0** | **0** |
| Lesson, first step | 1 serious | 4 serious | **0** | **0** |
| Lesson, question step | 1 serious | 3 serious | **0** | **0** |
| Lesson, mid step | 1 serious | 4 serious | **0** | **0** |
| Exercise | 0 | 2 serious | **0** | **0** |

Rules that failed before: `button-name` (critical), `link-name`, `label-content-name-mismatch`, `scrollable-region-focusable`. The live site had the same set.
After: zero violations of any impact, enforced in CI by `e2e/a11y.spec.ts`.

### Task walkthrough

| Task | PR 10 desktop | PR 10 phone | **After (both)** |
|---|---|---|---|
| Find the lesson from "top 2 per category" | ✗ 0 results | ✗ 0 results | **✓ first result** |
| Learn the concept | ✓ | ✓, but Next sat 1,356–1,478 px down a 664 px screen on every step | **✓ Next pinned in view** |
| Finish the timed exercise | ✓ | ✓, timer scrolled away | **✓ timer stays in view** |
| Check the rubric | ✓, no verdict | ✓, no verdict, 13 px checkboxes | **✓ verdict against the pass line, hand-off from the test result** |
| Controls under 24 px (WCAG 2.5.8) | 6 | 6 | **0** |

On live, tasks 3 and 4 fail because production has no exercises yet.

### Animation

| | PR 10 | **After** |
|---|---|---|
| Play / pause | Autoplay toggle only, no pause mid-move | **Play, pause (freezes mid-move), resume** |
| Step | Back / Next in the text card | **Previous / next on the player, plus the text card** |
| Scrub | None | **Slider over the whole lesson, frame-exact** |
| Captions | None | **One line per step, under the picture, toggleable, live region** |
| Reduced motion | Global CSS kill switch; links still drew a looping "march" | **Moves land at once, nothing loops, changed elements are outlined, plus an in-player override** |
| Signalling | Everything changed at once | **Rows the step moves wear a ring; the rest desaturate while the move plays** |

GIFs: [`images/before-shuffle-transition.gif`](images/before-shuffle-transition.gif) → [`images/after-shuffle-transition.gif`](images/after-shuffle-transition.gif); the new controls: [`images/after-player-pause-scrub.gif`](images/after-player-pause-scrub.gif).

## Heuristic review (Nielsen's 10)

Severity uses Nielsen's scale: 1 cosmetic, 2 minor, 3 major, 4 catastrophe.

| # | Heuristic | Issue found | Sev. | Fix in this branch |
|---|---|---|---|---|
| 1 | Visibility of system status | The animation had no position indicator: no way to see how far through a lesson's picture you were or that a move was still playing. | 3 | Player with scrubber, step ticks, "n / N" counter, and a play/pause state that reflects a running move. |
| 2 | Visibility of system status | On a phone the exercise timer scrolled off screen as soon as you started typing. | 3 | Timer bar is sticky under the header, with a progress bar that turns copper in the last minute and red when time is up. |
| 3 | Visibility of system status | The rubric showed "6 / 6" with no meaning attached; the pass line was in small print. | 2 | Score meter with a pass-line marker and a verdict ("likely pass" / "n short of the pass line"). The Score stage in the stepper shows the saved score. |
| 4 | Match between system and real world | Search required every typed word to appear in a title or summary, so the interview phrasing "top 2 per category" found nothing. | 3 | Search ignores filler words, also matches step titles and the exercise prompt, and ranks by words matched with title matches first. |
| 5 | User control and freedom | Animations could not be paused mid-move or scrubbed; Replay re-mounted the scene. | 3 | Frame-interpolated timeline: pause freezes the exact frame, scrub drags through any frame and snaps to the nearest step on release, Replay plays the step's move again. |
| 6 | User control and freedom | "Reset to starter" threw away the learner's query with no way back. | 3 | Reset becomes "Undo reset" until the next edit; it is disabled when there is nothing to reset. |
| 7 | User control and freedom | Link "march" animation looped forever at rest; it could not be stopped (also WCAG 2.2.2). | 2 | Flow lines move only while a step is moving. |
| 8 | Consistency and standards | 40 distinct font sizes, 35 spacing values, 7 radii and 34 raw colours across 18 stylesheets. | 2 | Design tokens (`src/styles/tokens.css`) applied to every stylesheet; `src/styles/tokens.test.ts` fails the build on a raw value. |
| 9 | Consistency and standards | Keyboard hints showed on touch devices; step controls lived in the text card, away from the picture they control. | 1 | Controls moved onto the player with tooltips naming the shortcut. |
| 10 | Recognition rather than recall | Phone header was icon-only with no accessible names (axe `button-name` critical, `link-name`). | 3 | Labels kept for assistive tech (visually hidden), tooltips on icons. |
| 11 | Recognition rather than recall | Nothing on the lesson told you it ends in a timed exercise and a rubric until the last step. | 2 | "Learn → Practice → Score" stepper on the lesson and the exercise, each stage a link. |
| 12 | Flexibility and efficiency of use | A learner who already knows the idea had to click through every step to reach the exercise. | 2 | Practice and Score are one tap away from any step. |
| 13 | Aesthetic and minimalist design | Every element on the stage changed at once, so the eye had nowhere to go (Mayer: signalling, coherence). | 3 | The elements a step changes get a copper ring that eases on; a change of colour, tag or note text dissolves old into new rather than switching in one frame; each move plays only the current step's change, even after a jump. |
| 14 | Aesthetic and minimalist design | On a phone the picture, the step list and the text were stacked in that order, so the words for the step were ~800 px below the picture (Mayer: spatial contiguity). | 3 | Caption under the picture; phone order is picture → step text → code → step list; the stage pans to the step's change. |
| 15 | Aesthetic and minimalist design | Page background ended mid-page on phones (fixed background attachment). | 1 | Fixed backdrop only on wide, hover-capable screens. |
| 16 | Error prevention | Rubric could be scored before the answer existed; the model answer was one click away before scoring. | 2 | Model answer asks you to score first ("you learn more from the gap"); test pass and "Done" buttons hand off to the rubric and move focus to it. |
| 17 | Help users recognise and recover from errors | A Postgres error showed only the raw message. | 2 | Error is announced (`role="alert"`) with a pointer to the table definitions. |
| 18 | Help and documentation | Shortcuts were documented only in a text row that phones hid. | 1 | Every player control has a tooltip naming its key (←, →, Space, R). |

Accessibility fixes that are not heuristics in their own right: step buttons whose
names did not contain their visible text (`label-content-name-mismatch`), a
focusable scroll region for the stage on phones, contrast of code kept from an
earlier step (no more 55 % opacity) and of highlighted table tags, 24 px
checkboxes in 44 px rows, 24 px breadcrumb targets, a visible focus ring
everywhere, and a metric-matched fallback font so text does not jump when the
web font arrives (CLS 0.18 → 0 on narrow phones).

## Mayer's multimedia principles in the new player

| Principle | How the player applies it |
|---|---|
| Coherence | Nothing moves at rest; one move per step. |
| Signalling | Changed elements are ringed; unchanged ones step back while the move plays. |
| Segmenting | Learner-paced by default; play advances one step at a time and waits reading time on each. |
| Temporal contiguity | The caption changes as the move starts. |
| Spatial contiguity | The caption sits directly under the picture; on phones the step text follows the picture. |
| Redundancy | The caption is one line (the step's idea), not the step text repeated. |
| Pre-training | Each lesson still opens with a recall question on its prerequisite. |

## How to re-run

```bash
npm run build
node audit/serve.mjs 4173 &
node audit/walkthrough.mjs http://localhost:4173 docs/ux-audit/run
node audit/lighthouse.mjs  http://localhost:4173 docs/ux-audit/run/lighthouse.json
```

CI runs the same checks with thresholds on every pull request: `npx playwright test`
(task flow, animation controls, axe with zero serious/critical, visual regression on
desktop and phone) and `npx lhci autorun` (performance ≥ 90, accessibility ≥ 95, CLS ≤ 0.1).

The e2e job runs in `mcr.microsoft.com/playwright:v1.63.0-noble`, and the visual
baselines in `e2e/__screenshots__` were rendered in that image by
`.github/workflows/visual-baselines.yml`, so text rasterises the same on every run.
