/// <reference types="node" />
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { describe, expect, it } from 'vitest'

/**
 * Every stylesheet and component must take its colours, type sizes, spacing,
 * radii, z-index and motion timing from src/styles/tokens.css. These checks
 * keep a raw value from creeping back in.
 */
const SRC = join(import.meta.dirname, '..')
const TOKENS = join(SRC, 'styles', 'tokens.css')

function walk(dir: string, ext: RegExp): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) return walk(path, ext)
    return ext.test(name) ? [path] : []
  })
}

const css = walk(SRC, /\.css$/).filter((f) => f !== TOKENS)
const tsx = walk(SRC, /\.tsx?$/).filter((f) => !/\.test\.tsx?$/.test(f))
const declared = new Set([...readFileSync(TOKENS, 'utf8').matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]))

type Rule = { name: string; prop: RegExp; bad: RegExp }

const RULES: Rule[] = [
  { name: 'colour', prop: /.*/, bad: /#[0-9a-f]{3,8}\b|\brgba?\(|\bhsla?\(/i },
  { name: 'font-size', prop: /^font-size$/, bad: /\d(px|rem)\b/ },
  { name: 'font-weight', prop: /^font-weight$/, bad: /^\d+$/ },
  { name: 'spacing', prop: /^(padding|margin|gap|row-gap|column-gap)(-[a-z-]+)?$/, bad: /(?<![\w-])\d*\.?\d+(px|rem)\b/ },
  { name: 'radius', prop: /^border-radius$/, bad: /\d(px|rem)\b/ },
  { name: 'z-index', prop: /^z-index$/, bad: /^\d+$/ },
  { name: 'motion', prop: /^(transition|animation)(-duration|-delay)?$/, bad: /(?<![\w-])\d*\.?\d+m?s\b/ },
]

function declarations(file: string) {
  const text = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
  return [...text.matchAll(/([a-z-]+)\s*:\s*([^;{}]+);/g)].map((m) => ({
    prop: m[1],
    value: m[2].trim(),
    line: text.slice(0, m.index).split('\n').length,
  }))
}

describe('design tokens', () => {
  for (const rule of RULES) {
    it(`no raw ${rule.name} values outside tokens.css`, () => {
      const found: string[] = []
      for (const file of css) {
        for (const d of declarations(file)) {
          if (d.prop.startsWith('--')) continue
          // Reduced-motion overrides set near-zero durations on purpose.
          if (rule.name === 'motion' && /!important/.test(d.value)) continue
          if (rule.prop.test(d.prop) && rule.bad.test(d.value)) {
            found.push(`${relative(SRC, file)}:${d.line} ${d.prop}: ${d.value}`)
          }
        }
      }
      expect(found).toEqual([])
    })
  }

  it('every var() a stylesheet uses is declared in tokens.css or locally', () => {
    const missing: string[] = []
    for (const file of css) {
      const text = readFileSync(file, 'utf8')
      const local = new Set([...text.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]))
      for (const m of text.matchAll(/var\((--[\w-]+)/g)) {
        if (!declared.has(m[1]) && !local.has(m[1])) missing.push(`${relative(SRC, file)} ${m[1]}`)
      }
    }
    expect([...new Set(missing)]).toEqual([])
  })

  it('components take colours from tokens, not hex literals', () => {
    const found: string[] = []
    for (const file of tsx) {
      const text = readFileSync(file, 'utf8')
      for (const m of text.matchAll(/['"`]#[0-9a-f]{3,8}['"`]/gi)) found.push(`${relative(SRC, file)} ${m[0]}`)
    }
    expect(found).toEqual([])
  })
})
