import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { lessons } from './registry'
import { plannedLessons } from './roadmap'
import type { TableFrame } from '../components/table/types'
import { FLOOR_D, FLOOR_W, TOKEN_W, type SceneFrame } from '../components/scene/types'
import type { LessonModule, LessonStep } from './types'

/**
 * Checks that every lesson's animation matches its step sequence:
 * each step draws a scene that exists, and each teaching step changes the
 * picture, so no step explains something the stage does not show.
 */

const sceneOf = (step: LessonStep) => step.scene ?? step.id

function render(lesson: LessonModule, index: number) {
  const step = lesson.steps[index]
  return renderToStaticMarkup(
    createElement(lesson.Visual, { stepIndex: index, playing: false, stepId: sceneOf(step), flowId: step.flowId }),
  )
}

/** Recall and check steps quiz the learner on what is already on stage, so they may reuse it. */
const isTeaching = (step: LessonStep) => step.kind !== 'recall' && step.kind !== 'check'

describe.each(lessons.map((lesson) => [lesson.id, lesson] as const))('%s', (_id, lesson) => {
  it('draws a known scene on every step', () => {
    const missing = lesson.steps.filter((step) => !lesson.Visual.scenes.includes(sceneOf(step))).map((s) => s.id)
    expect(missing, `steps with no scene in ${lesson.Visual.scenes.join(', ')}`).toEqual([])
  })

  it('changes the picture on every teaching step', () => {
    // Recall and check steps quiz on the picture that is already there, so each
    // teaching step is compared with the teaching step before it.
    const stale: string[] = []
    let prev = -1
    lesson.steps.forEach((step, i) => {
      if (!isTeaching(step)) return
      if (prev >= 0 && !step.holdScene && render(lesson, i) === render(lesson, prev)) stale.push(step.id)
      prev = i
    })
    expect(stale, 'teaching steps that leave the stage unchanged (add a frame, or holdScene with a reason)').toEqual([])
  })

  it('teaches the clause the clause strip is pointing at', () => {
    const frames = (lesson.Visual as { frames?: Record<string, TableFrame> }).frames
    if (!frames) return
    const off: string[] = []
    let lastActive = -1
    for (const step of lesson.steps) {
      // A check closes a segment. A merged lesson starts its next part's strip again.
      if (step.kind === 'check') lastActive = -1
      const clauses = frames[sceneOf(step)]?.clauses
      const active = clauses?.findIndex((c) => c.state === 'active') ?? -1
      if (active < 0 || !isTeaching(step)) continue
      const label = clauses![active].label.split(' ')[0]
      const words = `${step.short ?? ''} ${step.title}`.toUpperCase()
      if (!words.includes(label.toUpperCase())) off.push(`${step.id} shows ${label}`)
      // The strip may only move forward, except a step that goes back to explain a pitfall.
      if (active < lastActive && step.kind !== 'pitfall') off.push(`${step.id} goes back to ${label}`)
      lastActive = Math.max(lastActive, active)
    }
    expect(off, 'steps whose text and clause strip disagree').toEqual([])
  })

  it('keeps every flat-scene token, box and note on the stage', () => {
    const frameAt = (lesson.Visual as { frameAt?: (id: string) => SceneFrame }).frameAt
    if (!frameAt) return
    const out: string[] = []
    for (const id of lesson.Visual.scenes) {
      const frame = frameAt(id)
      for (const b of frame.boxes.filter((b) => b.visible)) {
        if (b.x < 0 || b.y < 0 || b.x + b.w > FLOOR_W || b.y + b.h > FLOOR_D) out.push(`${id}: box ${b.id}`)
      }
      for (const t of frame.tokens.filter((t) => t.visible)) {
        const half = (t.w ?? TOKEN_W) / 2
        if (t.x - half < 0 || t.x + half > FLOOR_W || t.y < 2 || t.y > FLOOR_D - 2) out.push(`${id}: token ${t.id}`)
      }
      for (const n of frame.notes) {
        // Same width rule as FlatScene: 6.6 px per character plus padding, 8 px per unit.
        const half = (n.text.length * 6.6 + 22) / 16
        if (n.x - half < 0 || n.x + half > FLOOR_W || n.y < 2 || n.y > FLOOR_D - 1.75) out.push(`${id}: note ${n.id}`)
      }
    }
    expect(out, 'flat-scene items drawn off the stage').toEqual([])
  })

  it('opens with recall and closes with a check', () => {
    expect(lesson.steps[0].kind).toBe('recall')
    expect(lesson.steps.at(-1)?.kind).toBe('check')
  })

  it('has well-formed steps, quizzes and links', () => {
    const ids = lesson.steps.map((s) => s.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const step of lesson.steps) {
      for (const q of step.quiz ?? []) {
        expect(q.answer, `${step.id}: answer index`).toBeLessThan(q.choices.length)
        expect(new Set(q.choices).size, `${step.id}: duplicate choices`).toBe(q.choices.length)
      }
      if (step.kind === 'recall' || step.kind === 'check') expect(step.quiz?.length, `${step.id}: quiz`).toBeGreaterThan(0)
      const metricIds = new Set((lesson.metrics ?? []).map((m) => m.id))
      for (const key of Object.keys(step.metrics ?? {})) expect(metricIds.has(key), `${step.id}: metric ${key}`).toBe(true)
      for (const line of step.code?.highlight ?? []) {
        expect(line, `${step.id}: highlight line`).toBeLessThanOrEqual(step.code!.source.split('\n').length)
      }
    }
    for (const item of lesson.learn ?? []) expect(ids, `learn item ${item.text}`).toContain(item.stepId)
  })

  it('builds only on lessons that come earlier', () => {
    const order = lessons.map((l) => l.id)
    for (const pre of lesson.prereqs ?? []) {
      expect(order, `prereq ${pre}`).toContain(pre)
      const sameTrack = lessons.find((l) => l.id === pre)?.topicGroupId === lesson.topicGroupId
      if (sameTrack) expect(order.indexOf(pre), `prereq ${pre} comes later in the track`).toBeLessThan(order.indexOf(lesson.id))
    }
  })
})

describe('roadmap', () => {
  it('does not list a lesson that is already built', () => {
    const built = new Set(lessons.map((l) => l.title))
    const dupes = Object.values(plannedLessons)
      .flat()
      .filter((p) => built.has(p.title))
    expect(dupes).toEqual([])
  })
})
