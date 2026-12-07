import { Link } from 'react-router-dom'
import { lessons } from '../lessons/registry'
import './LessonsIndex.css'

export function LessonsIndex() {
  return (
    <main className="lessons-index">
      <header>
        <h1>Lessons</h1>
        <p>Step through the visuals. Pause when you want to explain the same idea out loud.</p>
      </header>
      <ul>
        {lessons.map((lesson, index) => (
          <li key={lesson.id}>
            <Link to={`/lessons/${lesson.id}`}>
              <span className="idx">{String(index + 1).padStart(2, '0')}</span>
              <span className="body">
                <strong>{lesson.title}</strong>
                <span>{lesson.summary}</span>
              </span>
              <span className="pill">{lesson.topic}</span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  )
}
