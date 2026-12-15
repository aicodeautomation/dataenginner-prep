/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Web Analytics only ships in Vercel builds (Vercel sets VERCEL=1); see src/analytics.
  define: { __VERCEL_ANALYTICS__: JSON.stringify(process.env.VERCEL === '1') },
  // PGlite ships its own WebAssembly and data files; pre-bundling breaks their URLs.
  optimizeDeps: { exclude: ['@electric-sql/pglite'] },
  // Unit tests live in src; e2e/ is Playwright's.
  test: { include: ['src/**/*.test.{ts,tsx}'] },
})
