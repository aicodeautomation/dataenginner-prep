import { type RefObject, useEffect, useMemo, useRef, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { track } from '../analytics/track'
import { FlowSteps } from '../components/lesson/FlowSteps'
import { FolderIcon } from '../components/nav/icons'
import { positionInTrack, trackNumber } from '../components/nav/tracks'
import { checkRows, norm, runSql, type CheckReport, type SqlResult } from '../exercises/runSql'
import { LESSON_EVIDENCE, STUDY } from '../lessons/evidence.generated'
import { LEGACY_LESSON_IDS, getLesson, nextLessonInTrack } from '../lessons/registry'
import type { Exercise, ExerciseKind, LessonModule } from '../lessons/types'
import { maxScore, parseTicks, passMark, rubricKey, scoreOf } from '../progress/rubric'
import './ExercisePage.css'

const KIND_LABEL: Record<ExerciseKind, string> = {
  sql: 'SQL, runs here',
  pyspark: 'PySpark, runs with pytest',
  python: 'Python, runs with pytest',
  design: 'Design',
  behavioral: 'Behavioral',
  explain: 'Explain it out loud',
}

export function ExercisePage() {
  const { id = '' } = useParams()
  const lesson = getLesson(id)
  const legacy = LEGACY_LESSON_IDS[id]
  if (!lesson && legacy) return <Navigate to={`/lessons/${legacy}/exercise`} replace />
  if (!lesson?.exercise) return <Navigate to="/lessons" replace />
  return <ExerciseView key={lesson.id} lesson={lesson} exercise={lesson.exercise} />
}

function useLocal(key: string, initial: string): [string, (v: string) => void] {
  const [value, setValue] = useState(() => {
    try {
      return window.localStorage.getItem(key) ?? initial
    } catch {
      return initial
    }
  })
  const set = (v: string) => {
    setValue(v)
    try {
      window.localStorage.setItem(key, v)
    } catch {
      // Storage unavailable: keep it for this tab.
    }
  }
  return [value, set]
}

function Timer({ minutes, onScore, onStart }: { minutes: number; onScore: () => void; onStart: () => void }) {
  const [startedAt, setStartedAt] = useState<number | null>(null)
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (startedAt === null) return
    const tick = window.setInterval(() => setNow(Date.now()), 500)
    return () => window.clearInterval(tick)
  }, [startedAt])
  const total = minutes * 60
  const elapsed = startedAt === null ? 0 : Math.floor((now - startedAt) / 1000)
  const left = total - elapsed
  const over = left < 0
  const shown = Math.abs(left)
  const mmss = `${over ? '+' : ''}${Math.floor(shown / 60)}:${String(shown % 60).padStart(2, '0')}`
  const used = Math.min(1, elapsed / total)
  const state = startedAt === null ? 'idle' : over ? 'over' : left <= 60 ? 'last-minute' : 'running'
  return (
    <div className={`ex-timer is-${state}`}>
      <span className="ex-timer-clock" role="timer" aria-label={`Time left ${startedAt === null ? `${minutes} minutes` : mmss}`}>
        {startedAt === null ? `${minutes}:00` : mmss}
      </span>
      <span className="ex-timer-bar" aria-hidden="true">
        <span style={{ transform: `scaleX(${used})` }} />
      </span>
      {startedAt === null ? (
        <button type="button" className="ex-primary" onClick={() => { setStartedAt(Date.now()); setNow(Date.now()); onStart() }}>
          Start the clock
        </button>
      ) : (
        <button type="button" onClick={() => setStartedAt(null)}>
          Reset
        </button>
      )}
      <span className="ex-timer-note" role="status">
        {state === 'over' ? (
          <>
            Time. Finish the sentence, then{' '}
            <button type="button" className="ex-link" onClick={onScore}>
              score yourself
            </button>
            .
          </>
        ) : state === 'last-minute' ? (
          'One minute left: say how you would test it.'
        ) : state === 'idle' ? (
          'Read the prompt, then start. The clock keeps you honest, nothing else.'
        ) : null}
      </span>
    </div>
  )
}

function ResultTable({ result }: { result: Extract<SqlResult, { ok: true }> }) {
  return (
    <div className="ex-result-wrap">
      <table className="ex-result">
        <thead>
          <tr>
            {result.columns.map((c) => (
              <th key={c}>{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {result.rows.slice(0, 50).map((r, i) => (
            <tr key={i}>
              {result.columns.map((c) => (
                <td key={c}>{norm(r[c])}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {result.rows.length > 50 ? <p className="ex-muted">Showing 50 of {result.rows.length} rows.</p> : null}
    </div>
  )
}

function SqlWorkbench({ lesson, exercise, onScore }: { lesson: LessonModule; exercise: Exercise; onScore: () => void }) {
  const sql = exercise.sql!
  const [query, setQuery] = useLocal(`conduit:ex:${lesson.id}`, sql.starter)
  const [result, setResult] = useState<SqlResult | null>(null)
  const [report, setReport] = useState<CheckReport | null>(null)
  const [busy, setBusy] = useState(false)
  const [undo, setUndo] = useState<string | null>(null)
  async function run() {
    setBusy(true)
    const r = await runSql(sql.setup, query, sql.repeat)
    setResult(r)
    const checked = r.ok ? checkRows(r, sql) : null
    setReport(checked)
    track('SQL run', { lesson: lesson.id, pass: checked?.pass ?? false })
    setBusy(false)
  }
  return (
    <section className="ex-work" aria-label="Your query">
      <details className="ex-setup">
        <summary>Tables and sample rows</summary>
        <pre>{sql.setup.trim()}</pre>
      </details>
      <label className="ex-label" htmlFor="ex-editor">
        Your query (Postgres){sql.repeat && sql.repeat > 1 ? `, run ${sql.repeat} times to prove it is idempotent` : ''}
      </label>
      <textarea
        id="ex-editor"
        className="ex-editor"
        spellCheck={false}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => {
          if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
            e.preventDefault()
            void run()
          }
        }}
        rows={Math.max(8, query.split('\n').length + 1)}
      />
      <div className="ex-actions">
        <button type="button" className="ex-primary" onClick={() => void run()} disabled={busy}>
          {busy ? 'Running…' : 'Run and test'}
        </button>
        <span className="ex-muted">Ctrl or ⌘ + Enter</span>
        {undo !== null ? (
          <button type="button" onClick={() => { setQuery(undo); setUndo(null) }}>
            Undo reset
          </button>
        ) : (
          <button
            type="button"
            onClick={() => { setUndo(query); setQuery(sql.starter); setResult(null); setReport(null) }}
            disabled={query === sql.starter}
          >
            Reset to starter
          </button>
        )}
      </div>
      {result && !result.ok ? (
        <div className="ex-fail" role="alert">
          <strong>Postgres error.</strong> {result.error}
          <p className="ex-muted">Check table and column names against “Tables and sample rows” above.</p>
        </div>
      ) : null}
      {report ? (
        <div className={report.pass ? 'ex-pass' : 'ex-fail'} role="status">
          {report.pass ? (
            <>
              <strong>All tests pass: the rows match.</strong>
              <p>
                Passing tests is half the round. Now{' '}
                <button type="button" className="ex-link" onClick={onScore}>
                  score how you got there with the rubric
                </button>
                .
              </p>
            </>
          ) : (
            <>
              <strong>Not yet.</strong>
              <ul>
                {report.problems.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </>
          )}
        </div>
      ) : null}
      {result?.ok ? <ResultTable result={result} /> : null}
    </section>
  )
}

function PyWorkbench({ exercise, onScore }: { exercise: Exercise; onScore: () => void }) {
  const py = exercise.py!
  const path = `exercises/${py.module}`
  return (
    <section className="ex-work" aria-label="Starter and tests">
      <p className="ex-muted">
        Edit <code>{path}/starter.py</code> in the repository, then run the tests. They pass against the model answer as shipped.
      </p>
      <pre className="ex-cmd">EXERCISE_IMPL=starter pytest {path}</pre>
      <h3 className="ex-h3">starter.py</h3>
      <pre className="ex-code">{py.starter.trim()}</pre>
      <details>
        <summary>The tests your code must pass</summary>
        <pre className="ex-code">{py.tests.trim()}</pre>
      </details>
      <div className="ex-actions">
        <button type="button" className="ex-primary" onClick={onScore}>
          Tests pass: score my answer
        </button>
      </div>
    </section>
  )
}

function NotesWorkbench({ lesson, onScore }: { lesson: LessonModule; onScore: () => void }) {
  const [notes, setNotes] = useLocal(`conduit:ex:${lesson.id}`, '')
  return (
    <section className="ex-work" aria-label="Your answer">
      <label className="ex-label" htmlFor="ex-notes">
        Your answer: outline it as you would say it, then score it against the rubric
      </label>
      <textarea id="ex-notes" className="ex-editor ex-notes" value={notes} onChange={(e) => setNotes(e.target.value)} rows={10} />
      <div className="ex-actions">
        <button type="button" className="ex-primary" onClick={onScore}>
          Done: score my answer
        </button>
      </div>
    </section>
  )
}

function Rubric({
  lesson,
  exercise,
  headingRef,
  onScore,
}: {
  lesson: LessonModule
  exercise: Exercise
  headingRef: RefObject<HTMLHeadingElement | null>
  onScore: (got: number) => void
}) {
  const [raw, setRaw] = useLocal(rubricKey(lesson.id), '[]')
  const ticked = useMemo(() => parseTicks(raw), [raw])
  const max = maxScore(exercise)
  const score = scoreOf(exercise, ticked)
  const pass = passMark(exercise)
  const toggle = (i: number) => {
    const next = new Set(ticked)
    if (next.has(i)) next.delete(i)
    else next.add(i)
    setRaw(JSON.stringify([...next]))
    onScore(scoreOf(exercise, next))
  }
  const verdict = ticked.size === 0 ? 'none' : score >= pass ? 'pass' : 'short'
  return (
    <section className="ex-rubric" id="rubric" aria-labelledby="rubric-title">
      <h2 id="rubric-title" ref={headingRef} tabIndex={-1}>
        Score yourself <span className="ex-score" data-testid="rubric-score">{score} / {max}</span>
      </h2>
      <p className="ex-muted">Tick what your answer did, as an interviewer would. Pass line: {pass} of {max}.</p>
      <ul>
        {exercise.rubric.map((item, i) => (
          <li key={item.text}>
            <label>
              <input type="checkbox" checked={ticked.has(i)} onChange={() => toggle(i)} />
              <span>{item.text}</span>
              <span className="ex-points" aria-label={`${item.points} points`}>{item.points}</span>
            </label>
          </li>
        ))}
      </ul>
      <div className="ex-meter" aria-hidden="true">
        <span className="ex-meter-fill" style={{ transform: `scaleX(${max ? score / max : 0})` }} />
        <span className="ex-meter-pass" style={{ left: `${max ? (pass / max) * 100 : 0}%` }} />
      </div>
      <p className={`ex-verdict is-${verdict}`} role="status">
        {verdict === 'pass'
          ? `${score} of ${max}: you would likely pass this part of the round.`
          : verdict === 'short'
            ? `${score} of ${max}: ${pass - score} short of the pass line. Compare with the model answer, then try again.`
            : 'Your score shows here as you tick.'}
      </p>
    </section>
  )
}

function ExerciseView({ lesson, exercise }: { lesson: LessonModule; exercise: Exercise }) {
  const [showModel, setShowModel] = useState(false)
  const rubricRef = useRef<HTMLHeadingElement>(null)
  const [got, setGot] = useState(() => {
    try {
      return scoreOf(exercise, parseTicks(window.localStorage.getItem(rubricKey(lesson.id))))
    } catch {
      return 0
    }
  })
  const place = positionInTrack(lesson.id)
  const next = nextLessonInTrack(lesson)
  const ev = LESSON_EVIDENCE[lesson.id]
  const toRubric = () => {
    const el = rubricRef.current
    if (!el) return
    el.scrollIntoView({ block: 'start', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
    el.focus({ preventScroll: true })
  }
  useEffect(() => {
    if (window.location.hash === '#rubric') toRubric()
  }, [])
  const workbench =
    exercise.kind === 'sql' && exercise.sql ? (
      <SqlWorkbench lesson={lesson} exercise={exercise} onScore={toRubric} />
    ) : exercise.py ? (
      <PyWorkbench exercise={exercise} onScore={toRubric} />
    ) : (
      <NotesWorkbench lesson={lesson} onScore={toRubric} />
    )
  return (
    <main className="exercise-page">
      <header className="ex-top">
        <nav className="lesson-crumbs" aria-label="Where you are">
          {place ? (
            <Link className="track" to={`/lessons#group-${place.track.id}`}>
              <FolderIcon color={place.track.hue} size={16} />
              {trackNumber(place.track.number)}. {place.track.title}
            </Link>
          ) : null}
          <span aria-hidden="true">/</span>
          <Link to={`/lessons/${lesson.id}`}>{lesson.title}</Link>
          <span aria-hidden="true">/</span>
          <span>Interview exercise</span>
        </nav>
        <div className="ex-title-row">
          <h1>Interview exercise</h1>
          <ul className="lesson-meta">
            <li>{KIND_LABEL[exercise.kind]}</li>
            <li>{exercise.minutes} min</li>
            {ev ? (
              <li title={`Sources: ${ev.ids.join(', ')}`}>
                In {ev.sources} of {STUDY} sources
              </li>
            ) : null}
          </ul>
        </div>
        <FlowSteps
          lessonId={lesson.id}
          current={got > 0 ? 'score' : 'practice'}
          minutes={exercise.minutes}
          score={{ got, max: maxScore(exercise) }}
        />
      </header>

      <div className="ex-clock-bar">
        <Timer minutes={exercise.minutes} onScore={toRubric} onStart={() => track('Exercise started', { lesson: lesson.id, kind: exercise.kind })} />
      </div>

      <div className="ex-layout">
        <div className="ex-main">
          <section className="ex-prompt" aria-labelledby="prompt-title">
            <h2 id="prompt-title">The prompt</h2>
            {exercise.prompt.split('\n\n').map((p, i) => (
              <p key={i}>{p}</p>
            ))}
            {exercise.given?.length ? (
              <ul className="ex-given">
                {exercise.given.map((g) => (
                  <li key={g}>{g}</li>
                ))}
              </ul>
            ) : null}
          </section>
          {workbench}
        </div>
        <aside className="ex-side" aria-label="Score and next steps">
          <Rubric lesson={lesson} exercise={exercise} headingRef={rubricRef} onScore={setGot} />
          <section className="ex-model" aria-labelledby="model-title">
            <h2 id="model-title">Model answer</h2>
            {showModel ? (
              <>
                <pre className="ex-code">{exercise.model.source.trim()}</pre>
                {exercise.model.notes ? <p className="ex-notes-text">{exercise.model.notes}</p> : null}
              </>
            ) : (
              <>
                <p className="ex-muted">{got > 0 ? 'Compare it with yours.' : 'Score yourself first: you learn more from the gap.'}</p>
                <button type="button" onClick={() => {
                  setShowModel(true)
                  track('Model answer shown', { lesson: lesson.id, scored: got > 0 })
                }}>
                  Show the model answer
                </button>
              </>
            )}
          </section>
          <nav className="ex-next" aria-label="Where next">
            {next ? (
              <Link className="ex-next-primary" to={`/lessons/${next.id}`}>
                <span>Next lesson</span>
                <strong>{next.title}</strong>
              </Link>
            ) : null}
            <Link to={`/lessons/${lesson.id}`}>← Back to the lesson</Link>
          </nav>
        </aside>
      </div>
    </main>
  )
}
