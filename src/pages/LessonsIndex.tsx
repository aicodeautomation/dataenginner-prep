import { Link } from 'react-router-dom'
import { lessons } from '../lessons/registry'
import { topicGroups } from '../lessons/topicGroups'
import './LessonsIndex.css'

export function LessonsIndex() {
  return (
    <main className="lessons-index">
      <header>
        <h1>Lessons</h1>
        <p>Step through the visuals. Pause when you want to explain the same idea out loud.</p>
      </header>
      <nav className="topic-nav" aria-label="Topic groups">
        {topicGroups.map((group) => (
          <a key={group.id} href={`#group-${group.id}`}>
            {group.title}
          </a>
        ))}
      </nav>
      {topicGroups.map((group) => {
        const groupLessons = lessons.filter((lesson) => lesson.topicGroupId === group.id)
        return (
          <section
            key={group.id}
            id={`group-${group.id}`}
            className="topic-section"
            aria-labelledby={`group-${group.id}-title`}
          >
            <header className="topic-head">
              <h2 id={`group-${group.id}-title`}>{group.title}</h2>
              <p className="blurb">{group.blurb}</p>
            </header>
            {groupLessons.length === 0 ? (
              <p className="coming-soon">Coming soon</p>
            ) : (
              <ul className="lesson-list">
                {groupLessons.map((lesson, index) => (
                  <li key={lesson.id}>
                    <Link to={`/lessons/${lesson.id}`}>
                      <span className="idx">{String(index + 1).padStart(2, '0')}</span>
                      <span className="body">
                        <strong>{lesson.title}</strong>
                        <span>{lesson.summary}</span>
                      </span>
                      <span className="pill">{lesson.eyebrow}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )
      })}
    </main>
  )
}
