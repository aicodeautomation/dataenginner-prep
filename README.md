# Conduit

Animated interview prep for data engineers. Lessons are grouped by topic. A step with code shows that snippet under the diagram.

## Run locally

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

## Build

```bash
npm run build
npm run preview
```

Static assets land in `dist/` and are ready for any static host or Vercel.

## Lessons

70 lessons in 10 tracks, ordered by how often each topic comes up in 2026 data engineer and AI data
engineer interviews (see `research/`). Inside a track, lessons follow their prerequisites, then evidence.

| Track | Lessons | Interview weight |
|---|---|---|
| SQL | 12 | 0.84 |
| Pipelines | 11 | 0.73 |
| Python coding | 3 | 0.73 |
| Data modeling | 9 | 0.69 |
| Streaming | 7 | 0.60 |
| Spark | 8 | 0.58 |
| System design | 3 | 0.55 |
| Storage and lakehouse | 6 | 0.46 |
| Behavioral | 2 | 0.45 |
| Data for AI | 9 | 0.19 |

Every lesson ends with a timed interview exercise (`/lessons/<id>/exercise`): a prompt, a timer,
a rubric to score yourself and a model answer.

- 26 SQL exercises run in the browser against Postgres (PGlite) and are checked against expected rows.
  `npm test` runs every model answer and checks that each starter fails.
- 28 Python and PySpark exercises live in `exercises/` and run with pytest (see `exercises/README.md`).
- 16 design, behavioral and explain-it exercises are scored with the rubric.

## Research

`research/` holds the evidence the curriculum is built on:

- `sources/`: 36 postings and interview reports (2025 and 2026), with their links.
- `codebook.py`, `build_matrix.py`: topic coding and the frequency matrix by stage and seniority (`matrix.md`).
- `build_gaps.py`: the keep, cut, merge and add table (`gaps.md`) and `src/lessons/evidence.generated.ts`.
- `holdout/`, `coverage.py`: 10 postings held out before coding, used to score coverage (`coverage.md`).

```bash
cd research && python3 build_matrix.py && python3 build_gaps.py && python3 coverage.py
```

## Design tokens

Every colour, type size, space, radius, z-index and motion timing lives in
`src/styles/tokens.css`. `src/styles/tokens.test.ts` fails if a stylesheet or
component uses a raw value instead.

## Lesson animation player

Lesson visuals play inside `src/components/anim/LessonAnimation.tsx`: play,
pause, previous/next step, a scrubber, replay, speed, captions and a reduced
motion switch. Flat scenes are interpolated frame by frame
(`src/components/anim/timeline.ts`), so pause and scrub stop on an exact frame;
other visuals cross-fade. Nothing switches in a single frame: an element whose colour, tag or text changes dissolves from its old look into its new one. The canvas and caption keep the size of the largest step on every step, so the controls never move. A step's caption is its `caption` field, or its title.

## Analytics

Vercel Web Analytics (`@vercel/analytics`): cookie-free page views for every route, plus four
learner events defined in `src/analytics/track.ts`: `Lesson finished`, `Exercise started`,
`SQL run` (with `pass`) and `Model answer shown`. It is only built in when the build runs on
Vercel (`VERCEL=1`), so local dev, preview and the e2e server send nothing. Turn it on in the
Vercel project under Analytics; custom events need a Pro plan, page views work on Hobby.

## UX checks

```bash
npm run test:e2e            # task flow, player controls, axe (WCAG 2.2 AA), visual regression
npm run lhci                # Lighthouse CI: performance >= 90, accessibility >= 95
```

Visual baselines are rendered in CI's Playwright image, so the visual tests skip
on other machines. To accept an intended visual change, push a commit with
`[update-visual-baselines]` in its message: CI regenerates the screenshots and
commits them to the branch.

The audit behind the redesign, with scores and the heuristic issues, is in
`docs/ux-audit/README.md`; a usability test script for real learners is in
`docs/usability-test-script.md`.
