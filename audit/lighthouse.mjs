// Lighthouse scores for the key pages, mobile and desktop.
//
//   node audit/lighthouse.mjs <baseUrl> <outFile.json>
import * as chromeLauncher from 'chrome-launcher'
import lighthouse from 'lighthouse'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'

const [base = 'http://localhost:4173', out = 'docs/ux-audit/run/lighthouse.json'] = process.argv.slice(2)
const PAGES = ['/lessons', '/lessons/spark-shuffle/1', '/lessons/sql-top-n/exercise']
const RUNS = Number(process.env.LH_RUNS ?? 3)

const chrome = await chromeLauncher.launch({
  chromePath: process.env.CHROME_PATH ?? '/opt/pw-browsers/chromium',
  chromeFlags: ['--headless=new', '--no-sandbox', '--disable-gpu'],
})
const results = {}
for (const formFactor of ['mobile', 'desktop']) {
  for (const path of PAGES) {
    const runs = []
    for (let i = 0; i < RUNS; i += 1) {
      const config = formFactor === 'desktop' ? (await import('lighthouse/core/config/desktop-config.js')).default : undefined
      const r = await lighthouse(
        base + path,
        { port: chrome.port, output: 'json', logLevel: 'error', onlyCategories: ['performance', 'accessibility', 'best-practices'] },
        config,
      )
      const lhr = r.lhr
      runs.push({
        performance: Math.round(lhr.categories.performance.score * 100),
        accessibility: Math.round(lhr.categories.accessibility.score * 100),
        bestPractices: Math.round(lhr.categories['best-practices'].score * 100),
        lcpMs: Math.round(lhr.audits['largest-contentful-paint'].numericValue),
        tbtMs: Math.round(lhr.audits['total-blocking-time'].numericValue),
        cls: Number(lhr.audits['cumulative-layout-shift'].numericValue.toFixed(3)),
        jsKb: Math.round((lhr.audits['total-byte-weight'].numericValue ?? 0) / 1024),
        failingA11y: Object.values(lhr.audits)
          .filter((a) => lhr.categories.accessibility.auditRefs.some((ref) => ref.id === a.id && ref.weight > 0) && a.score === 0)
          .map((a) => a.id),
      })
    }
    // Median by performance score.
    runs.sort((a, b) => a.performance - b.performance)
    results[`${formFactor} ${path}`] = runs[Math.floor(runs.length / 2)]
    console.log(formFactor, path, JSON.stringify(results[`${formFactor} ${path}`]))
  }
}
chrome.kill()
mkdirSync(dirname(out), { recursive: true })
writeFileSync(out, JSON.stringify({ base, when: new Date().toISOString(), runs: RUNS, results }, null, 2))
