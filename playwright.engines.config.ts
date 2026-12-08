import { defineConfig, devices } from '@playwright/test';
import base from './playwright.config.ts';

// Browser-Engines außer Chromium: nur der engine-neutrale Kern-Durchlauf (tests/e2e/cross.spec.ts).
// Aufruf: npm run e2e:engines  (setzt installierte Browser voraus: npx playwright install --with-deps firefox webkit;
// in der Cloud-Umgebung dieses Projekts sind sie nicht vorinstalliert – dort läuft das der CI-Job «e2e-engines»).
export default defineConfig({
  ...base,
  projects: [
    { name: 'firefox', use: { ...devices['Desktop Firefox'] }, testMatch: /(cross|reader|vocab|path|viewports|a11y)\.spec\.ts/ },
    { name: 'webkit', use: { ...devices['Desktop Safari'] }, testMatch: /(cross|reader|vocab|path|viewports|a11y)\.spec\.ts/ },
    // iPhone-Emulation: Touch und schmaler Bildschirm; die Viewport-Spezifikation setzt eigene Größen und läuft dort nicht
    { name: 'webkit-iphone', use: { ...devices['iPhone 14'] }, testMatch: /(cross|reader|vocab|path|a11y)\.spec\.ts/ },
  ],
});
