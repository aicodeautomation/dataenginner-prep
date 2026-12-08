import { useCallback, useEffect, useState } from 'react'
import { Link, NavLink, matchPath, useLocation } from 'react-router-dom'
import { isLessonId } from '../lessons/registry'
import type { LessonId } from '../lessons/types'
import { useProgress } from '../progress/progress'
import { CourseDrawer } from './nav/CourseDrawer'
import { BookIcon, MapIcon, MenuIcon, SearchIcon } from './nav/icons'
import { SearchPalette } from './nav/SearchPalette'
import { resumePath } from './nav/tracks'
import './SiteHeader.css'

function currentLessonFrom(pathname: string): LessonId | undefined {
  const match = matchPath('/lessons/:id/*', pathname)
  const id = match?.params.id
  return id && isLessonId(id) ? id : undefined
}

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform)

function isTyping(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  return target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
}

export function SiteHeader() {
  const { pathname } = useLocation()
  const progress = useProgress()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const currentLessonId = currentLessonFrom(pathname)
  const resumeTo = resumePath(progress.last)

  const closeDrawer = useCallback(() => setDrawerOpen(false), [])
  const closeSearch = useCallback(() => setSearchOpen(false), [])

  // A new page (including Back) closes whatever menu led to it.
  const [seenPath, setSeenPath] = useState(pathname)
  if (seenPath !== pathname) {
    setSeenPath(pathname)
    setDrawerOpen(false)
    setSearchOpen(false)
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const mod = event.metaKey || event.ctrlKey
      if (mod && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setDrawerOpen(false)
        setSearchOpen((open) => !open)
      } else if (event.key === '/' && !mod && !isTyping(event.target)) {
        event.preventDefault()
        setDrawerOpen(false)
        setSearchOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <>
      <header className="site-header">
        <button
          type="button"
          className="icon-btn"
          aria-label="Open the course menu"
          aria-expanded={drawerOpen}
          onClick={() => setDrawerOpen(true)}
        >
          <MenuIcon />
        </button>
        <Link to={resumeTo} className="brand" aria-label="Conduit, back to your lesson">
          <span className="brand-mark" aria-hidden="true" />
          <span className="brand-name">Conduit</span>
        </Link>

        <nav className="site-modes" aria-label="Primary">
          <NavLink to={resumeTo} className={currentLessonId ? 'mode active' : 'mode'}>
            <BookIcon />
            <span>Learn</span>
          </NavLink>
          <NavLink to="/lessons" end className={({ isActive }) => (isActive ? 'mode active' : 'mode')}>
            <MapIcon />
            <span>Topic map</span>
          </NavLink>
        </nav>

        <button type="button" className="site-search" onClick={() => setSearchOpen(true)}>
          <SearchIcon />
          <span className="site-search-label">Search lessons and topics</span>
          <kbd>{isMac ? '⌘' : 'Ctrl'} K</kbd>
        </button>
      </header>

      <CourseDrawer open={drawerOpen} onClose={closeDrawer} currentLessonId={currentLessonId} resumeTo={resumeTo} />
      <SearchPalette open={searchOpen} onClose={closeSearch} />
    </>
  )
}
