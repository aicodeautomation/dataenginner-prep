import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { lessons } from '../lessons/registry'
import { LATER_TRACKS, LEVEL_LABEL, plannedLessons } from '../lessons/roadmap'
import { topicGroups } from '../lessons/topicGroups'
import { buildTopicNav } from '../lessons/topicNav'
import { FolderIcon } from '../components/nav/icons'
import { trackOf, trackNumber } from '../components/nav/tracks'
import type { TopicGroupId } from '../lessons/types'
import './LessonsIndex.css'

const topicNav = buildTopicNav(topicGroups, lessons, plannedLessons)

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
        <h1>Topic map</h1>
        <p>
          One idea per lesson, about three minutes each. Every lesson opens with a recall question and a refresher,
          then goes deeper. Tracks climb from basics to optimizations and what is new.
        </p>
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
            <h2 id={`group-${group.id}-title`}>
              <FolderIcon color={trackOf(group.id)?.hue ?? 'currentColor'} size={22} />
              <span className="track-no">{trackNumber((trackOf(group.id)?.number ?? 0))}</span>
              {group.title}
            </h2>
            <p className="blurb">{group.blurb}</p>
          </header>
          {group.lessons.length === 0 ? null : (
            <ul className="lesson-list">
              {group.lessons.map((lesson, index) => (
                <li key={lesson.id}>
                  <Link to={`/lessons/${lesson.id}`}>
                    <span className="idx">{String(index + 1).padStart(2, '0')}</span>
                    <span className="body">
                      <strong>{lesson.title}</strong>
                      <span>{lesson.summary}</span>
                    </span>
                    <span className={`pill level-${lesson.level}`}>{LEVEL_LABEL[lesson.level]}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {group.planned.length ? (
            <div className="planned">
              <p className="planned-label">
                {LATER_TRACKS.includes(group.id) ? 'Later' : group.lessons.length ? 'Coming next' : 'Coming soon'}
              </p>
              <ul className="planned-list">
                {group.planned.map((item) => (
                  <li key={item.title}>
                    <span className={`planned-priority priority-${item.priority}`}>{item.priority}</span>
                    {item.title}
                    <span className={`planned-level level-${item.level}`}>{LEVEL_LABEL[item.level]}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </section>
      ))}
    </main>
  )
}
