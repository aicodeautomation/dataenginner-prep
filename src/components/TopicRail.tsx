import { useState } from 'react'
import { Link } from 'react-router-dom'
import { lessons } from '../lessons/registry'
import { plannedLessons } from '../lessons/roadmap'
import { topicGroups } from '../lessons/topicGroups'
import { buildTopicNav, type TopicNavGroup } from '../lessons/topicNav'
import type { LessonId, TopicGroupId } from '../lessons/types'
import './TopicRail.css'

const topicNav = buildTopicNav(topicGroups, lessons, plannedLessons)

type TopicRailProps = {
  currentLessonId: LessonId
  currentGroupId: TopicGroupId
}

export function TopicRail({ currentLessonId, currentGroupId }: TopicRailProps) {
  // Remounts with LessonPlayer key={lesson.id}, so current group starts open.
  const [openIds, setOpenIds] = useState(() => new Set<TopicGroupId>([currentGroupId]))

  function toggle(id: TopicGroupId) {
    setOpenIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  return (
    <nav className="topic-rail" aria-label="Topics">
      <details className="topic-rail-mobile">
        <summary>Topics</summary>
        <RailTree
          nav={topicNav}
          openIds={openIds}
          currentLessonId={currentLessonId}
          currentGroupId={currentGroupId}
          onToggle={toggle}
        />
      </details>
      <div className="topic-rail-desktop">
        <p className="topic-rail-label">Topics</p>
        <RailTree
          nav={topicNav}
          openIds={openIds}
          currentLessonId={currentLessonId}
          currentGroupId={currentGroupId}
          onToggle={toggle}
        />
      </div>
    </nav>
  )
}

function RailTree({
  nav,
  openIds,
  currentLessonId,
  currentGroupId,
  onToggle,
}: {
  nav: TopicNavGroup[]
  openIds: Set<TopicGroupId>
  currentLessonId: LessonId
  currentGroupId: TopicGroupId
  onToggle: (id: TopicGroupId) => void
}) {
  return (
    <ul className="topic-rail-tree">
      {nav.map((group) => {
        const open = openIds.has(group.id)
        return (
          <li key={group.id} className={group.id === currentGroupId ? 'is-current' : undefined}>
            <button
              type="button"
              className="topic-rail-group"
              aria-expanded={open}
              onClick={() => onToggle(group.id)}
            >
              <span>{group.title}</span>
              <span className="topic-rail-count">{group.lessons.length}</span>
            </button>
            {open ? (
              <ul className="topic-rail-lessons">
                {group.lessons.map((lesson) => (
                  <li key={lesson.id}>
                    <Link
                      to={`/lessons/${lesson.id}`}
                      aria-current={lesson.id === currentLessonId ? 'page' : undefined}
                    >
                      {lesson.title}
                    </Link>
                  </li>
                ))}
                {group.planned.map((item) => (
                  <li key={item.title} className="topic-rail-soon">
                    <span>{item.title}</span>
                    <span className="visually-hidden"> (coming soon)</span>
                  </li>
                ))}
              </ul>
            ) : null}
          </li>
        )
      })}
    </ul>
  )
}
