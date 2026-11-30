import { defineConfig, devices } from '@playwright/test';

// Getestet wird der PRODUKTIONSBUILD unter dem echten Unterpfad /geres/ (vite preview).
const ORIGIN = 'http://localhost:4173';

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [['list']],
  use: {
    baseURL: ORIGIN,
    trace: 'off',
    serviceWorkers: 'allow',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] }, testIgnore: /mobile\.spec\.ts/ },
    { name: 'mobile', use: { ...devices['Pixel 7'] }, testMatch: /mobile\.spec\.ts/ },
  ],
  webServer: {
    command: 'npm run build && npm run preview',
    url: `${ORIGIN}/geres/`,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
