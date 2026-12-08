import { useEffect, useRef, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { LATER_TRACKS } from '../../lessons/roadmap'
import type { LessonId, TopicGroupId } from '../../lessons/types'
import { useProgress } from '../../progress/progress'
import { BookIcon, CheckIcon, ChevronIcon, CloseIcon, FileIcon, FolderIcon, MapIcon } from './icons'
import { builtLessonCount, trackNumber, tracks } from './tracks'
import './CourseDrawer.css'

type CourseDrawerProps = {
  open: boolean
  onClose: () => void
  currentLessonId?: LessonId
  resumeTo: string
}

export function CourseDrawer({ open, onClose, currentLessonId, resumeTo }: CourseDrawerProps) {
  const progress = useProgress()
  const closeRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const currentTrack = tracks.find((track) => track.lessons.some((lesson) => lesson.id === currentLessonId))
  const [openIds, setOpenIds] = useState(() => new Set<TopicGroupId>([currentTrack?.id ?? tracks[0].id]))

  // Opening the menu on a lesson unfolds that lesson's track.
  const [wasOpen, setWasOpen] = useState(open)
  if (wasOpen !== open) {
    setWasOpen(open)
    if (open && currentTrack && !openIds.has(currentTrack.id)) setOpenIds(new Set(openIds).add(currentTrack.id))
  }

  useEffect(() => {
    if (!open) return undefined
    closeRef.current?.focus()
    panelRef.current?.querySelector('[aria-current="page"]')?.scrollIntoView({ block: 'center' })
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.stopPropagation()
        onClose()
      }
    }
    window.addEventListener('keydown', onKey, true)
    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey, true)
      document.body.style.overflow = overflow
    }
  }, [open, onClose])

  function toggle(id: TopicGroupId) {
    setOpenIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const doneCount = progress.done.filter((id) => tracks.some((t) => t.lessons.some((l) => l.id === id))).length
  const pct = builtLessonCount ? Math.round((doneCount / builtLessonCount) * 100) : 0

  return (
    <div className={open ? 'course-drawer is-open' : 'course-drawer'} aria-hidden={!open} inert={!open}>
      <div className="course-drawer-scrim" onClick={onClose} />
      <div
        ref={panelRef}
        className="course-drawer-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="course-drawer-title"
      >
        <nav className="course-drawer-modes" aria-label="Sections">
          <NavLink to={resumeTo} className={currentLessonId ? 'mode active' : 'mode'} onClick={onClose}>
            <BookIcon /> Learn
          </NavLink>
          <NavLink
            to="/lessons"
            end
            className={({ isActive }) => (isActive ? 'mode active' : 'mode')}
            onClick={onClose}
          >
            <MapIcon /> Topic map
          </NavLink>
        </nav>

        <div className="course-drawer-head">
          <h2 id="course-drawer-title">Course</h2>
          <span className="course-drawer-count">{builtLessonCount} lessons</span>
          <button ref={closeRef} type="button" className="icon-btn" onClick={onClose} aria-label="Close the course menu">
            <CloseIcon />
          </button>
        </div>

        <ul className="course-tree">
          {tracks.map((track) => {
            const expanded = openIds.has(track.id)
            const built = track.lessons.length
            const done = track.lessons.filter((lesson) => progress.done.includes(lesson.id)).length
            const later = LATER_TRACKS.includes(track.id)
            const isCurrent = track.id === currentTrack?.id
            return (
              <li key={track.id} className={isCurrent ? 'is-current' : undefined}>
                <button
                  type="button"
                  className="course-track"
                  aria-expanded={expanded}
                  onClick={() => toggle(track.id)}
                >
                  <span className={expanded ? 'chev open' : 'chev'}>
                    <ChevronIcon size={14} />
                  </span>
                  <FolderIcon color={track.hue} />
                  <span className="course-track-title">
                    {trackNumber(track.number)}. {track.title}
                  </span>
                  <span className="course-track-count">
                    {built ? (
                      `${done}/${built}`
                    ) : (
                      <span className="soon">{later ? 'later' : 'soon'}</span>
                    )}
                  </span>
                </button>
                {expanded ? (
                  <ul className="course-lessons" style={{ ['--track' as string]: track.hue }}>
                    {track.lessons.map((lesson) => {
                      const isDone = progress.done.includes(lesson.id)
                      return (
                        <li key={lesson.id}>
                          <Link
                            to={`/lessons/${lesson.id}`}
                            aria-current={lesson.id === currentLessonId ? 'page' : undefined}
                            onClick={onClose}
                          >
                            <span className={isDone ? 'lesson-icon done' : 'lesson-icon'}>
                              {isDone ? <CheckIcon size={14} /> : <FileIcon size={14} />}
                            </span>
                            <span className="lesson-name">{lesson.title}</span>
                            {isDone ? <span className="sr-only"> (done)</span> : null}
                          </Link>
                        </li>
                      )
                    })}
                    {track.planned.length ? (
                      <li className="course-planned">
                        <Link to={`/lessons#group-${track.id}`} onClick={onClose}>
                          {built ? '+ ' : ''}
                          {track.planned.length} planned
                          {track.planned.some((item) => item.priority === 'P0') ? (
                            <span className="p0">
                              {track.planned.filter((item) => item.priority === 'P0').length} P0
                            </span>
                          ) : null}
                        </Link>
                      </li>
                    ) : null}
                  </ul>
                ) : null}
              </li>
            )
          })}
        </ul>

        <div className="course-drawer-foot">
          <span className="label">Progress</span>
          <span
            className="bar"
            role="progressbar"
            aria-label="Lessons finished"
            aria-valuemin={0}
            aria-valuemax={builtLessonCount}
            aria-valuenow={doneCount}
          >
            <span style={{ width: `${pct}%` }} />
          </span>
          <span className="value">
            {doneCount} / {builtLessonCount}
          </span>
        </div>
      </div>
    </div>
  )
}
