/**
 * A scene is one persistent picture that changes per step. Coordinates are
 * floor units on a 100 x 56 plane; the renderer draws 8 px per unit.
 */

export type Hue = 'a' | 'b' | 'c' | 'neutral' | 'danger'

export type SceneBox = {
  id: string
  label: string
  sub?: string
  x: number
  y: number
  w: number
  h: number
  visible: boolean
  tone?: 'default' | 'accent' | 'muted' | 'danger'
  /** Optional load meter along the bottom edge, 0 to 1. */
  meter?: number
}

export type SceneToken = {
  id: string
  label: string
  /** filled = a row of the big table, outline = a row of the other table. */
  shape: 'filled' | 'outline'
  hue: Hue
  x: number
  y: number
  /** Width in floor units. Defaults to TOKEN_W. */
  w?: number
  visible: boolean
  dim?: boolean
  /** Small badge on the token, such as a hash destination. */
  tag?: string
  /** Order in which tokens start moving, for a staggered flight. */
  order?: number
}

export type SceneLink = {
  id: string
  from: [number, number]
  to: [number, number]
  style: 'flow' | 'dashed' | 'broken'
  label?: string
}

export type SceneNote = {
  id: string
  x: number
  y: number
  text: string
  tone?: 'default' | 'accent' | 'danger'
  /** Optional point the note points at, with a leader line. */
  pointTo?: [number, number]
}

export type SceneJoin = {
  id: string
  x: number
  y: number
}

export type SceneBar = {
  label: string
  value: number
  display: string
  tone: 'accent' | 'muted' | 'danger'
}

export type SceneFrame = {
  boxes: SceneBox[]
  tokens: SceneToken[]
  links: SceneLink[]
  notes: SceneNote[]
  joins: SceneJoin[]
  bars?: { title: string; items: SceneBar[] }
  legend?: { hue: Hue; shape: SceneToken['shape']; label: string }[]
}

export const FLOOR_W = 100
export const FLOOR_D = 56

/** Token footprint in floor units. */
export const TOKEN_W = 15
export const TOKEN_D = 4
