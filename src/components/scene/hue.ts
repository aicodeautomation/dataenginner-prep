import type { Hue } from './types'

/** One colour per join key, so matching rows share a colour wherever they are. */
export const HUE: Record<Hue, { base: string; light: string; dark: string; ink: string }> = {
  a: { base: '#2f8f9d', light: '#cfe8eb', dark: '#1d6570', ink: '#0f3d3e' },
  b: { base: '#d08a48', light: '#f6dfc8', dark: '#a8632a', ink: '#5d3412' },
  c: { base: '#7a63b8', light: '#e2dbf3', dark: '#56408f', ink: '#2f2257' },
  neutral: { base: '#8aa0a8', light: '#e4ecef', dark: '#647a82', ink: '#24363b' },
  danger: { base: '#c0564a', light: '#f5d6d1', dark: '#94362c', ink: '#5a1810' },
}
