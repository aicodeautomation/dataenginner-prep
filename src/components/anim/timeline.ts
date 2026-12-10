import type { LessonStep } from '../../lessons/types'
import type { SceneBox, SceneFrame, SceneJoin, SceneLink, SceneNote, SceneToken } from '../scene/types'

/**
 * Scene timeline maths. A lesson animation is a list of frames, one per step.
 * What the learner sees is always lerpFrame(from, to, t): a pure function of
 * where the playhead is, so play, pause, step and scrub all draw the same way
 * and a paused or scrubbed picture is exactly reproducible.
 */

/** Ease in and out, so a move starts and ends at rest (matches --ease-in-out). */
export function easeInOut(t: number): number {
  const c = clamp01(t)
  return c < 0.5 ? 4 * c * c * c : 1 - (-2 * c + 2) ** 3 / 2
}

export function clamp01(t: number): number {
  return t < 0 ? 0 : t > 1 ? 1 : t
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t

/** Frame elements carry an opacity once interpolated; 1 when absent. */
export type Faded<T> = T & { opacity?: number }

export type TweenFrame = Omit<SceneFrame, 'boxes' | 'tokens' | 'links' | 'notes' | 'joins'> & {
  boxes: Faded<SceneBox>[]
  tokens: Faded<SceneToken>[]
  links: Faded<SceneLink>[]
  notes: Faded<SceneNote>[]
  joins: Faded<SceneJoin>[]
}

export const EMPTY_FRAME: SceneFrame = { boxes: [], tokens: [], links: [], notes: [], joins: [] }

/** Share of a step's transition that staggered tokens spread their start times over. */
const STAGGER_SPAN = 0.35

function byId<T extends { id: string }>(items: T[]) {
  return new Map(items.map((item) => [item.id, item]))
}

/** Elements in both frames move; elements in one frame only fade in or out where they stand. */
function presence<T extends { id: string }>(a: T[], b: T[], t: number, mix: (x: T, y: T, t: number) => T): Faded<T>[] {
  const am = byId(a)
  const bm = byId(b)
  const out: Faded<T>[] = []
  for (const item of b) {
    const prev = am.get(item.id)
    out.push(prev ? { ...mix(prev, item, t), opacity: 1 } : { ...item, opacity: t })
  }
  for (const item of a) if (!bm.has(item.id)) out.push({ ...item, opacity: 1 - t })
  return out
}

const visibleOpacity = (v: boolean) => (v ? 1 : 0)

export function lerpFrame(a: SceneFrame, b: SceneFrame, rawT: number): TweenFrame {
  const t = easeInOut(rawT)
  const am = byId(a.boxes)
  const boxes = b.boxes.map((box): Faded<SceneBox> => {
    const p = am.get(box.id)
    if (!p) return { ...box, opacity: visibleOpacity(box.visible) * t }
    return {
      ...box,
      x: lerp(p.x, box.x, t),
      y: lerp(p.y, box.y, t),
      w: lerp(p.w, box.w, t),
      h: lerp(p.h, box.h, t),
      meter: box.meter === undefined ? undefined : lerp(p.meter ?? 0, box.meter, t),
      label: t < 0.5 ? p.label : box.label,
      sub: t < 0.5 ? p.sub : box.sub,
      tone: t < 0.5 ? p.tone : box.tone,
      visible: p.visible || box.visible,
      opacity: lerp(visibleOpacity(p.visible), visibleOpacity(box.visible), t),
    }
  })

  // Tokens leave one after another by their order, so a group of rows reads as a flow.
  const tm = byId(a.tokens)
  const maxOrder = Math.max(0, ...b.tokens.map((tok) => tok.order ?? 0))
  const tokens = b.tokens.map((tok): Faded<SceneToken> => {
    const p = tm.get(tok.id)
    const delay = maxOrder > 0 ? ((tok.order ?? 0) / maxOrder) * STAGGER_SPAN : 0
    const lt = easeInOut((rawT - delay) / (1 - (maxOrder > 0 ? STAGGER_SPAN : 0)))
    if (!p) return { ...tok, opacity: visibleOpacity(tok.visible) * lt }
    const dimFrom = p.dim ? 0.32 : 1
    const dimTo = tok.dim ? 0.32 : 1
    return {
      ...tok,
      x: lerp(p.x, tok.x, lt),
      y: lerp(p.y, tok.y, lt),
      w: lerp(p.w ?? 15, tok.w ?? 15, lt),
      label: lt < 0.5 ? p.label : tok.label,
      hue: lt < 0.5 ? p.hue : tok.hue,
      tag: lt < 0.5 ? p.tag : tok.tag,
      dim: false,
      visible: p.visible || tok.visible,
      opacity: lerp(visibleOpacity(p.visible) * dimFrom, visibleOpacity(tok.visible) * dimTo, lt),
    }
  })

  const links = presence(a.links, b.links, t, (x, y, k) => ({
    ...y,
    from: [lerp(x.from[0], y.from[0], k), lerp(x.from[1], y.from[1], k)] as [number, number],
    to: [lerp(x.to[0], y.to[0], k), lerp(x.to[1], y.to[1], k)] as [number, number],
  }))
  const notes = presence(a.notes, b.notes, t, (x, y, k) => (x.text === y.text ? { ...y, x: lerp(x.x, y.x, k), y: lerp(x.y, y.y, k) } : y))
  const joins = presence(a.joins, b.joins, t, (x, y, k) => ({ ...y, x: lerp(x.x, y.x, k), y: lerp(x.y, y.y, k) }))

  let bars = b.bars
  if (a.bars && b.bars) {
    const prev = new Map(a.bars.items.map((item) => [item.label, item.value]))
    bars = { ...b.bars, items: b.bars.items.map((item) => ({ ...item, value: lerp(prev.get(item.label) ?? 0, item.value, t) })) }
  } else if (b.bars) {
    bars = { ...b.bars, items: b.bars.items.map((item) => ({ ...item, value: item.value * t })) }
  } else if (a.bars && t < 1) {
    bars = undefined
  }

  return { boxes, tokens, links, notes, joins, bars, legend: b.legend ?? a.legend }
}

/** Ids of the elements that change between two frames: the step's one idea, which the renderer highlights. */
export function changedIds(a: SceneFrame, b: SceneFrame): Set<string> {
  const out = new Set<string>()
  const am = byId(a.boxes)
  for (const box of b.boxes) {
    const p = am.get(box.id)
    if (!box.visible && !p?.visible) continue
    if (!p || p.visible !== box.visible || p.tone !== box.tone || p.label !== box.label || p.sub !== box.sub || (p.meter ?? 0) !== (box.meter ?? 0)) {
      out.add(box.id)
    }
  }
  const tm = byId(a.tokens)
  for (const tok of b.tokens) {
    const p = tm.get(tok.id)
    if (!tok.visible && !p?.visible) continue
    if (!p || p.visible !== tok.visible || p.x !== tok.x || p.y !== tok.y || p.tag !== tok.tag || p.label !== tok.label || Boolean(p.dim) !== Boolean(tok.dim) || p.hue !== tok.hue) {
      out.add(tok.id)
    }
  }
  const sig = (items: { id: string }[]) => new Map(items.map((item) => [item.id, JSON.stringify(item)]))
  for (const [kind, prev, next] of [
    ['link', sig(a.links), sig(b.links)],
    ['note', sig(a.notes), sig(b.notes)],
    ['join', sig(a.joins), sig(b.joins)],
  ] as const) {
    for (const [id, s] of next) if (prev.get(id) !== s) out.add(`${kind}:${id}`)
  }
  return out
}

/**
 * Where the playhead is. from and to are step indexes (-1 is the empty stage
 * before the first step); t runs 0 to 1 across the move between them.
 */
export type Segment = { from: number; to: number; t: number }

/** The continuous position a scrubber shows for a segment. */
export function segmentPosition(seg: Segment): number {
  const from = Math.max(0, seg.from)
  return from + (seg.to - from) * clamp01(seg.t)
}

/** The segment a scrubber position draws: the move from the step before into the step after. */
export function segmentAt(position: number, last: number): Segment {
  const p = Math.max(0, Math.min(last, position))
  const from = Math.floor(p)
  if (from >= last) return { from: last, to: last, t: 1 }
  return { from, to: from + 1, t: p - from }
}

/**
 * The move that brings the stage to a new step. Moving to a neighbour plays
 * that one change. A jump plays only the last change on the way, so each
 * animation still shows a single idea instead of every change at once.
 */
export function segmentTo(current: Segment, target: number): Segment {
  const moving = current.t < 1 && current.from !== current.to
  // Already heading there: carry on.
  if (target === current.to) return moving ? current : { from: target, to: target, t: 1 }
  // Going back part-way through a move: reverse from where the picture is.
  if (moving && target === current.from) return { from: current.to, to: current.from, t: 1 - current.t }
  const settled = current.t >= 0.5 ? current.to : Math.max(0, current.from)
  if (Math.abs(target - settled) === 1) return { from: settled, to: target, t: 0 }
  return { from: target > settled ? target - 1 : target + 1, to: target, t: 0 }
}

/** The scene a step draws: its own scene id, or its id. */
export const sceneOf = (step: LessonStep | undefined) => step?.scene ?? step?.id

/** The one-line caption for a step: its own caption, or its title, which states the step's single idea. */
export const captionOf = (step: LessonStep | undefined) => step?.caption ?? step?.title ?? ''
