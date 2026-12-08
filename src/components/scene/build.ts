import type { Hue, SceneBox, SceneFrame, SceneLink, SceneNote, SceneToken } from './types'

export type BoxDef = Omit<SceneBox, 'visible' | 'tone' | 'meter'>

export type TokenDef = {
  label: string
  shape: SceneToken['shape']
  hue: Hue
  w?: number
  /** While hidden, sit under this token, so the token flies out of it when it appears. */
  spawnFrom?: string
}

export type Placement = {
  x: number
  y: number
  dim?: boolean
  tag?: string
  order?: number
  label?: string
  hue?: Hue
}

export type BoxState = {
  tone?: SceneBox['tone']
  label?: string
  sub?: string
  meter?: number
}

export type FrameSpec = {
  boxes: Record<string, BoxState>
  tokens: Record<string, Placement>
  joins?: [number, number][]
  links?: SceneLink[]
  notes?: SceneNote[]
  bars?: SceneFrame['bars']
}

/**
 * Turns a per-step spec into a full frame. Every token exists in every frame,
 * so the renderer can animate it between positions; hidden tokens park under
 * the token they spawn from.
 */
export function buildFrame(
  boxDefs: BoxDef[],
  tokenDefs: Record<string, TokenDef>,
  spec: FrameSpec,
  legend?: SceneFrame['legend'],
): SceneFrame {
  const boxes: SceneBox[] = boxDefs.map((def) => {
    const state = spec.boxes[def.id]
    return {
      ...def,
      label: state?.label ?? def.label,
      sub: state?.sub ?? def.sub,
      visible: Boolean(state),
      tone: state?.tone ?? 'default',
      meter: state?.meter,
    }
  })

  const where = (id: string, seen = new Set<string>()): [number, number] => {
    const own = spec.tokens[id]
    if (own) return [own.x, own.y]
    const from = tokenDefs[id]?.spawnFrom
    if (from && !seen.has(from)) {
      seen.add(from)
      return where(from, seen)
    }
    return [50, 28]
  }

  const tokens: SceneToken[] = Object.entries(tokenDefs).map(([id, def]) => {
    const place = spec.tokens[id]
    const [x, y] = where(id)
    return {
      id,
      label: place?.label ?? def.label,
      shape: def.shape,
      hue: place?.hue ?? def.hue,
      w: def.w,
      x,
      y,
      visible: Boolean(place),
      dim: place?.dim,
      tag: place?.tag,
      order: place?.order,
    }
  })

  return {
    boxes,
    tokens,
    links: spec.links ?? [],
    notes: spec.notes ?? [],
    joins: (spec.joins ?? []).map(([x, y], i) => ({ id: `j${i}`, x, y })),
    bars: spec.bars,
    legend,
  }
}

/** Row centre inside a box: rows start under the header and are 5.2 units apart. */
export function rowY(box: BoxDef, row: number): number {
  return box.y + 8 + row * 5.2
}
