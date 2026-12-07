import { Link } from 'react-router-dom'
import { HeroPipeline } from '../components/HeroPipeline'
import { lessons } from '../lessons/registry'
import './Home.css'

export function Home() {
  return (
    <main className="home">
      <section className="hero" aria-labelledby="hero-title">
        <HeroPipeline />
        <div className="hero-copy">
          <p className="brand-lockup">Conduit</p>
          <h1 id="hero-title">See how data moves before the interview asks.</h1>
          <p className="hero-lede">
            Short animated lessons for data engineer loops. SQL windows, shuffles, and CDC merges you can scrub step by step.
          </p>
          <div className="hero-cta">
            <Link className="btn primary" to="/lessons/sql-windows">
              Start with windows
            </Link>
            <Link className="btn ghost" to="/lessons">
              Browse lessons
            </Link>
          </div>
        </div>
      </section>

      <section className="home-lessons" aria-labelledby="home-lessons-title">
        <div className="section-head">
          <h2 id="home-lessons-title">Three interview-heavy concepts</h2>
          <p>v1 ships the topics that show up constantly and animate clearly.</p>
        </div>
        <ul className="lesson-links">
          {lessons.map((lesson) => (
            <li key={lesson.id}>
              <Link to={`/lessons/${lesson.id}`} style={{ ['--accent' as string]: lesson.accent }}>
                <span className="topic">{lesson.topic}</span>
                <strong>{lesson.title}</strong>
                <span className="summary">{lesson.summary}</span>
                <span className="meta">{lesson.durationMin} min</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </main>
  )
}
