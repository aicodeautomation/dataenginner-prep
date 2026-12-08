import { Link } from 'react-router-dom'
import { HeroPipeline } from '../components/HeroPipeline'
import { lessons } from '../lessons/registry'
import { LEVEL_LABEL } from '../lessons/roadmap'
import { topicGroups } from '../lessons/topicGroups'
import './Home.css'

/** The first lesson of each track that has one: where a learner should start. */
const starters = topicGroups.flatMap((group) => {
  const first = lessons.find((lesson) => lesson.topicGroupId === group.id)
  return first ? [{ group, lesson: first }] : []
})

export function Home() {
  return (
    <main className="home">
      <section className="hero" aria-labelledby="hero-title">
        <HeroPipeline />
        <div className="hero-copy">
          <p className="brand-lockup">Conduit</p>
          <h1 id="hero-title">See how data moves before the interview asks.</h1>
          <p className="hero-lede">
            Three-minute lessons for data and AI engineer loops. Recall what you know, watch one idea move, then go
            deeper into the code and what changed lately.
          </p>
          <div className="hero-cta">
            <Link className="btn primary" to="/lessons/sql-window-vs-groupby">
              Start with SQL
            </Link>
            <Link className="btn ghost" to="/lessons">
              Browse lessons
            </Link>
          </div>
        </div>
      </section>

      <section className="home-lessons" aria-labelledby="home-lessons-title">
        <div className="section-head">
          <h2 id="home-lessons-title">Start a track</h2>
          <p>Each track climbs from the basics to optimizations. Every lesson opens with a recall question.</p>
        </div>
        <ul className="lesson-links">
          {starters.map(({ group, lesson }) => (
            <li key={lesson.id}>
              <Link to={`/lessons/${lesson.id}`} style={{ ['--accent' as string]: lesson.accent }}>
                <span className="topic">{group.title}</span>
                <strong>{lesson.title}</strong>
                <span className="summary">{lesson.summary}</span>
                <span className="meta">
                  {LEVEL_LABEL[lesson.level]} · {lesson.durationMin} min
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </main>
  )
}
