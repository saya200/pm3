import { defineConfig } from '@playwright/test';

const PORT = 5174;
const SLUG = 'dev-section-local';

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  workers: 1,
  reporter: [['list']],
  use: {
    baseURL: `http://127.0.0.1:${PORT}/s/${SLUG}/`,
    locale: 'ar-SA',
    launchOptions: process.env.PW_CHROMIUM_PATH ? { executablePath: process.env.PW_CHROMIUM_PATH } : undefined,
  },
  webServer: {
    command: `npx vite --port ${PORT} --strictPort`,
    url: `http://127.0.0.1:${PORT}/s/${SLUG}/`,
    reuseExistingServer: false,
    timeout: 30_000,
  },
});
