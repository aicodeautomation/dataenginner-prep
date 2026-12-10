import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getLesson } from '../../lessons/registry'
import { LEVEL_LABEL } from '../../lessons/roadmap'
import { ArrowIcon, FolderIcon, SearchIcon } from './icons'
import { trackNumber, tracks } from './tracks'
import './SearchPalette.css'

type Entry = {
  key: string
  title: string
  detail: string
  trackTitle: string
  hue: string
  /** Built lessons open; planned ones show what is coming. */
  to: string | null
  tag: string
  /** Title words weigh more than words from the summary, steps and exercise prompt. */
  titleText: string
  haystack: string
}

function searchText(id: string, base: string[]): string {
  const full = getLesson(id)
  return [...base, ...(full?.steps.map((step) => step.title) ?? []), full?.exercise?.prompt ?? ''].join(' ').toLowerCase()
}

const entries: Entry[] = tracks.flatMap((track) => [
  ...track.lessons.map((lesson) => ({
    key: lesson.id,
    title: lesson.title,
    detail: lesson.summary,
    trackTitle: `${trackNumber(track.number)} ${track.title}`,
    hue: track.hue,
    to: `/lessons/${lesson.id}`,
    tag: `${lesson.durationMin} min`,
    titleText: lesson.title.toLowerCase(),
    // Learners search with the interview question, so the exercise prompt and step titles count too.
    haystack: searchText(lesson.id, [lesson.title, lesson.summary, track.title])
  })),
  ...track.planned.map((item) => ({
    key: `${track.id}:${item.title}`,
    title: item.title,
    detail: `${LEVEL_LABEL[item.level]} · coming soon`,
    trackTitle: `${trackNumber(track.number)} ${track.title}`,
    hue: track.hue,
    to: null,
    tag: item.priority,
    titleText: item.title.toLowerCase(),
    haystack: `${item.title} ${track.title} ${item.priority}`.toLowerCase(),
  })),
])

/** Words that carry no topic, so "top 2 per category" searches for top, 2 and category. */
const STOP = new Set(['a', 'an', 'and', 'by', 'do', 'each', 'for', 'how', 'i', 'in', 'is', 'of', 'on', 'or', 'per', 'the', 'to', 'what', 'with'])

function search(query: string): Entry[] {
  const all = query.toLowerCase().split(/[^a-z0-9_]+/).filter(Boolean)
  const words = all.filter((word) => !STOP.has(word))
  if (!all.length) return entries.filter((entry) => entry.to)
  if (!words.length) return []
  // Most words matched first, title matches above body matches, built lessons above planned ones.
  const need = Math.max(1, Math.ceil(words.length * 0.6))
  return entries
    .map((entry) => {
      let hits = 0
      let score = 0
      for (const word of words) {
        if (entry.titleText.includes(word)) {
          hits += 1
          score += 3
        } else if (entry.haystack.includes(word)) {
          hits += 1
          score += 1
        }
      }
      return { entry, hits, score: score + (entry.to ? 0.5 : 0) }
    })
    .filter((r) => r.hits >= need)
    .sort((a, b) => b.hits - a.hits || b.score - a.score)
    .slice(0, 30)
    .map((r) => r.entry)
}

type SearchPaletteProps = {
  open: boolean
  onClose: () => void
}

export function SearchPalette({ open, onClose }: SearchPaletteProps) {
  if (!open) return null
  return <Palette onClose={onClose} />
}

function Palette({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const results = useMemo(() => search(query), [query])
  const openable = results.filter((entry) => entry.to)

  useEffect(() => {
    inputRef.current?.focus()
    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = overflow
    }
  }, [])

  useEffect(() => {
    listRef.current?.querySelector('[data-active="true"]')?.scrollIntoView({ block: 'nearest' })
  }, [active])

  function go(entry: Entry | undefined) {
    if (!entry?.to) return
    onClose()
    navigate(entry.to)
  }

  function onKeyDown(event: React.KeyboardEvent) {
    if (event.key === 'Escape') {
      event.preventDefault()
      onClose()
    } else if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActive((i) => Math.min(i + 1, Math.max(openable.length - 1, 0)))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActive((i) => Math.max(i - 1, 0))
    } else if (event.key === 'Enter') {
      event.preventDefault()
      go(openable[active])
    }
  }

  const activeKey = openable[active]?.key

  return (
    <div className="search-palette" onKeyDown={onKeyDown}>
      <div className="search-scrim" onClick={onClose} />
      <div className="search-panel" role="dialog" aria-modal="true" aria-label="Search lessons">
        <div className="search-field">
          <SearchIcon />
          <input
            ref={inputRef}
            type="search"
            value={query}
            placeholder="Search lessons and topics"
            aria-label="Search lessons and topics"
            aria-controls="search-results"
            aria-activedescendant={activeKey ? `search-${activeKey}` : undefined}
            role="combobox"
            aria-expanded="true"
            onChange={(event) => {
              setQuery(event.target.value)
              setActive(0)
            }}
          />
          <kbd>Esc</kbd>
        </div>
        <ul id="search-results" ref={listRef} className="search-results" role="listbox">
          {results.length === 0 ? <li className="search-empty">No lesson or topic matches “{query}”.</li> : null}
          {results.map((entry) => {
            const isActive = entry.key === activeKey
            return (
              <li
                key={entry.key}
                id={`search-${entry.key}`}
                role="option"
                aria-selected={isActive}
                aria-disabled={!entry.to}
                data-active={isActive}
                className={entry.to ? 'search-item' : 'search-item planned'}
                onMouseEnter={() => {
                  const index = openable.indexOf(entry)
                  if (index >= 0) setActive(index)
                }}
                onClick={() => go(entry)}
              >
                <FolderIcon color={entry.hue} size={16} />
                <span className="search-item-body">
                  <span className="search-item-title">{entry.title}</span>
                  <span className="search-item-detail">
                    {entry.trackTitle} · {entry.detail}
                  </span>
                </span>
                <span className={entry.to ? 'search-tag' : `search-tag priority-${entry.tag}`}>{entry.tag}</span>
                {entry.to ? (
                  <span className="search-go">
                    <ArrowIcon size={15} />
                  </span>
                ) : null}
              </li>
            )
          })}
        </ul>
        <p className="search-hint">
          <kbd>↑</kbd> <kbd>↓</kbd> to move · <kbd>Enter</kbd> to open · planned lessons are greyed out
        </p>
      </div>
    </div>
  )
}
