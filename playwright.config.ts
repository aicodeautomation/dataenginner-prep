import { defineConfig, devices } from '@playwright/test'

/**
 * End-to-end checks against the production build, served the way Vercel
 * serves it (audit/serve.mjs): the learner task flow, animation controls,
 * axe (WCAG 2.2 AA) and visual regression, on desktop and on a phone.
 *
 *   npm run test:e2e                 run everything
 *   [update-visual-baselines] in a   accept intended visual changes (CI
 *   commit message                    regenerates baselines in its image)
 */
const PORT = Number(process.env.E2E_PORT ?? 4174)

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'off',
  },
  expect: {
    toHaveScreenshot: {
      // Fonts are self-hosted, so text renders the same everywhere; allow anti-aliasing noise only.
      maxDiffPixelRatio: 0.01,
      threshold: 0.2,
      animations: 'disabled',
    },
  },
  snapshotPathTemplate: '{testDir}/__screenshots__/{projectName}/{arg}{ext}',
  projects: [
    { name: 'desktop', use: { browserName: 'chromium', viewport: { width: 1440, height: 900 } } },
    { name: 'phone', use: { ...devices['iPhone 13'], browserName: 'chromium' } },
  ],
  webServer: {
    command: `node audit/serve.mjs ${PORT}`,
    port: PORT,
    reuseExistingServer: !process.env.CI,
  },
})
