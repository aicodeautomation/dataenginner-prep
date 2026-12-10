import { useEffect, useMemo, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { FolderIcon } from '../components/nav/icons'
import { positionInTrack, trackNumber } from '../components/nav/tracks'
import { checkRows, norm, runSql, type CheckReport, type SqlResult } from '../exercises/runSql'
import { LESSON_EVIDENCE, STUDY } from '../lessons/evidence.generated'
import { LEGACY_LESSON_IDS, getLesson, nextLessonInTrack } from '../lessons/registry'
import type { Exercise, ExerciseKind, LessonModule } from '../lessons/types'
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

function Timer({ minutes }: { minutes: number }) {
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
  return (
    <div className={`ex-timer${over ? ' is-over' : ''}${startedAt !== null ? ' is-running' : ''}`} role="timer" aria-live="off">
      <span className="ex-timer-clock">{startedAt === null ? `${minutes}:00` : mmss}</span>
      {startedAt === null ? (
        <button type="button" onClick={() => { setStartedAt(Date.now()); setNow(Date.now()) }}>
          Start the clock
        </button>
      ) : (
        <button type="button" onClick={() => setStartedAt(null)}>
          Reset
        </button>
      )}
      {over ? <span className="ex-timer-note">Time. Finish the sentence, then score yourself.</span> : null}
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

function SqlWorkbench({ lesson, exercise }: { lesson: LessonModule; exercise: Exercise }) {
  const sql = exercise.sql!
  const [query, setQuery] = useLocal(`conduit:ex:${lesson.id}`, sql.starter)
  const [result, setResult] = useState<SqlResult | null>(null)
  const [report, setReport] = useState<CheckReport | null>(null)
  const [busy, setBusy] = useState(false)
  async function run() {
    setBusy(true)
    const r = await runSql(sql.setup, query, sql.repeat)
    setResult(r)
    setReport(r.ok ? checkRows(r, sql) : null)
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
        <button type="button" onClick={() => { setQuery(sql.starter); setResult(null); setReport(null) }}>
          Reset to starter
        </button>
      </div>
      {result && !result.ok ? <p className="ex-fail">Error: {result.error}</p> : null}
      {report ? (
        <div className={report.pass ? 'ex-pass' : 'ex-fail'}>
          {report.pass ? (
            <strong>All tests pass: the rows match.</strong>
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

function PyWorkbench({ exercise }: { exercise: Exercise }) {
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
    </section>
  )
}

function NotesWorkbench({ lesson }: { lesson: LessonModule }) {
  const [notes, setNotes] = useLocal(`conduit:ex:${lesson.id}`, '')
  return (
    <section className="ex-work" aria-label="Your answer">
      <label className="ex-label" htmlFor="ex-notes">
        Your answer: outline it as you would say it, then score it against the rubric
      </label>
      <textarea id="ex-notes" className="ex-editor ex-notes" value={notes} onChange={(e) => setNotes(e.target.value)} rows={10} />
    </section>
  )
}

function Rubric({ lesson, exercise }: { lesson: LessonModule; exercise: Exercise }) {
  const [raw, setRaw] = useLocal(`conduit:rubric:${lesson.id}`, '[]')
  const ticked = useMemo(() => new Set<number>(JSON.parse(raw) as number[]), [raw])
  const max = exercise.rubric.reduce((s, r) => s + r.points, 0)
  const score = exercise.rubric.reduce((s, r, i) => s + (ticked.has(i) ? r.points : 0), 0)
  const toggle = (i: number) => {
    const next = new Set(ticked)
    if (next.has(i)) next.delete(i)
    else next.add(i)
    setRaw(JSON.stringify([...next]))
  }
  return (
    <section className="ex-rubric" aria-label="Rubric">
      <h2>
        Rubric <span className="ex-score">{score} / {max}</span>
      </h2>
      <ul>
        {exercise.rubric.map((item, i) => (
          <li key={item.text}>
            <label>
              <input type="checkbox" checked={ticked.has(i)} onChange={() => toggle(i)} />
              <span>{item.text}</span>
              <span className="ex-points">{item.points}</span>
            </label>
          </li>
        ))}
      </ul>
      <p className="ex-muted">Score {Math.ceil(max * 0.7)} or more and you would likely pass this part of the round.</p>
    </section>
  )
}

function ExerciseView({ lesson, exercise }: { lesson: LessonModule; exercise: Exercise }) {
  const [showModel, setShowModel] = useState(false)
  const place = positionInTrack(lesson.id)
  const next = nextLessonInTrack(lesson)
  const ev = LESSON_EVIDENCE[lesson.id]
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
        <Timer minutes={exercise.minutes} />
      </header>

      <div className="ex-layout">
        <div className="ex-main">
          <section className="ex-prompt" aria-label="Prompt">
            <h2>The prompt</h2>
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
          {exercise.kind === 'sql' && exercise.sql ? (
            <SqlWorkbench lesson={lesson} exercise={exercise} />
          ) : exercise.py ? (
            <PyWorkbench exercise={exercise} />
          ) : (
            <NotesWorkbench lesson={lesson} />
          )}
        </div>
        <aside className="ex-side">
          <Rubric lesson={lesson} exercise={exercise} />
          <section className="ex-model" aria-label="Model answer">
            <h2>Model answer</h2>
            {showModel ? (
              <>
                <pre className="ex-code">{exercise.model.source.trim()}</pre>
                {exercise.model.notes ? <p className="ex-notes-text">{exercise.model.notes}</p> : null}
              </>
            ) : (
              <button type="button" onClick={() => setShowModel(true)}>
                Show the model answer
              </button>
            )}
          </section>
          <nav className="ex-next">
            <Link to={`/lessons/${lesson.id}`}>← Back to the lesson</Link>
            {next ? <Link to={`/lessons/${next.id}`}>Next lesson: {next.title} →</Link> : null}
          </nav>
        </aside>
      </div>
    </main>
  )
}
