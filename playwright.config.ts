import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: 'prove',
  use: {
    baseURL: 'http://localhost:4173',
    // in locale si può indicare un Chromium già installato
    launchOptions: process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {},
  },
  projects: [
    { name: 'telefono', use: { viewport: { width: 390, height: 844 } } },
    { name: 'tablet', use: { viewport: { width: 768, height: 1024 } } },
    { name: 'computer', use: { viewport: { width: 1280, height: 900 } } },
  ],
  webServer: { command: 'npm run build && npx vite preview --port 4173', port: 4173, reuseExistingServer: true },
})
