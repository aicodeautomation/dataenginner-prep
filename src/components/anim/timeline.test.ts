import { describe, expect, it } from 'vitest'
import type { SceneFrame } from '../scene/types'
import { lerpFrame } from './timeline'

const frame = (over: Partial<SceneFrame>): SceneFrame => ({ boxes: [], tokens: [], links: [], notes: [], joins: [], ...over })

const box = { id: 'r0', x: 0, y: 0, w: 10, h: 10, label: 'Reducer', visible: true }
const token = { id: 'o7', x: 1, y: 1, hue: 'a', shape: 'filled', label: 'order 7', visible: true } as const

describe('lerpFrame dissolves a change of look instead of switching it', () => {
  it('draws a restyled box twice mid-move, both looks fully drawn at the midpoint', () => {
    const a = frame({ boxes: [{ ...box, tone: 'default' }] })
    const b = frame({ boxes: [{ ...box, tone: 'accent' }] })
    const mid = lerpFrame(a, b, 0.5).boxes
    expect(mid).toHaveLength(2)
    expect(mid.map((x) => x.tone)).toEqual(['default', 'accent'])
    expect(mid.every((x) => (x.opacity ?? 1) > 0.99)).toBe(true)
    expect(mid[0].ghost).toBe(true)
    expect(mid[0].rk).not.toBe(mid[1].id)
  })

  it('shows only the old look at the start and only the new one at the end', () => {
    const a = frame({ boxes: [{ ...box, tone: 'default' }] })
    const b = frame({ boxes: [{ ...box, tone: 'accent' }] })
    expect(lerpFrame(a, b, 0).boxes.map((x) => x.tone)).toEqual(['default'])
    expect(lerpFrame(a, b, 1).boxes.map((x) => x.tone)).toEqual(['accent'])
  })

  it('fades a token tag in rather than popping it', () => {
    const a = frame({ tokens: [{ ...token }] })
    const b = frame({ tokens: [{ ...token, tag: '→R0' }] })
    const early = lerpFrame(a, b, 0.2).tokens
    const tagged = early.find((x) => x.tag)
    expect(early).toHaveLength(2)
    expect(tagged && tagged.opacity).toBeLessThan(1)
  })

  it('cross-fades a note whose text changes', () => {
    const note = { id: 'n', x: 5, y: 5, text: 'before', tone: 'accent' } as const
    const a = frame({ notes: [note] })
    const b = frame({ notes: [{ ...note, text: 'after' }] })
    const mid = lerpFrame(a, b, 0.5).notes
    expect(mid.map((x) => [x.text, x.opacity])).toEqual([
      ['before', 0.5],
      ['after', 0.5],
    ])
    expect(lerpFrame(a, b, 1).notes.map((x) => x.text)).toEqual(['after'])
  })

  it('keeps one element per id when nothing about its look changes', () => {
    const a = frame({ tokens: [{ ...token }] })
    const b = frame({ tokens: [{ ...token, x: 9 }] })
    expect(lerpFrame(a, b, 0.5).tokens).toHaveLength(1)
  })
})
