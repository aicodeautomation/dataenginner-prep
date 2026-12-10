import type { Hue } from './types'

/** One colour per join key, so matching rows share a colour wherever they are. Values live in tokens.css. */
const tone = (name: string) => ({
  base: `var(--hue-${name})`,
  light: `var(--hue-${name}-light)`,
  dark: `var(--hue-${name}-dark)`,
  ink: `var(--hue-${name}-ink)`,
})

export const HUE: Record<Hue, { base: string; light: string; dark: string; ink: string }> = {
  a: tone('a'),
  b: tone('b'),
  c: tone('c'),
  neutral: tone('neutral'),
  danger: tone('danger'),
}
