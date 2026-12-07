import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { lessons } from '../lessons/registry'
import { topicGroups } from '../lessons/topicGroups'
import { buildTopicNav } from '../lessons/topicNav'
import type { TopicGroupId } from '../lessons/types'
import './LessonsIndex.css'

const topicNav = buildTopicNav(topicGroups, lessons)

function groupIdFromHash(): TopicGroupId | null {
  const fromHash = window.location.hash.replace(/^#group-/, '') as TopicGroupId
  return topicNav.some((group) => group.id === fromHash) ? fromHash : null
}

export function LessonsIndex() {
  const [activeGroupId, setActiveGroupId] = useState<TopicGroupId | null>(() => groupIdFromHash())

  useEffect(() => {
    const sections = topicNav
      .map((group) => document.getElementById(`group-${group.id}`))
      .filter((node): node is HTMLElement => Boolean(node))

    if (sections.length === 0) return undefined

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)
        const top = visible[0]
        if (!top) return
        const id = top.target.id.replace(/^group-/, '') as TopicGroupId
        setActiveGroupId(id)
      },
      {
        rootMargin: '-20% 0px -55% 0px',
        threshold: [0.15, 0.4, 0.7],
      },
    )

    sections.forEach((section) => observer.observe(section))

    const onHashChange = () => {
      const id = groupIdFromHash()
      if (id) setActiveGroupId(id)
    }
    window.addEventListener('hashchange', onHashChange)

    return () => {
      observer.disconnect()
      window.removeEventListener('hashchange', onHashChange)
    }
  }, [])

  return (
    <main className="lessons-index">
      <header>
        <h1>Lessons</h1>
        <p>Step through the visuals. Pause when you want to explain the same idea out loud.</p>
      </header>
      <nav className="topic-nav" aria-label="Topic groups">
        {topicNav.map((group) => (
          <a
            key={group.id}
            href={`#group-${group.id}`}
            aria-current={activeGroupId === group.id ? 'true' : undefined}
          >
            {group.title}
          </a>
        ))}
      </nav>
      {topicNav.map((group) => (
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
          {group.lessons.length === 0 ? (
            <p className="coming-soon">Coming soon</p>
          ) : (
            <ul className="lesson-list">
              {group.lessons.map((lesson, index) => (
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
      ))}
    </main>
  )
}
