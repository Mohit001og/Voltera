import { defineConfig, devices } from '@playwright/test';

/**
 * Voltera E2E Test Configuration
 *
 * Targets: https://lunchroom-delta-untimely.ngrok-free.dev (ngrok) + localhost fallback
 *
 * Run: cd e2e && npm install && npx playwright install chromium && npm test
 */

const NGROK_URL = 'https://lunchroom-delta-untimely.ngrok-free.dev';
const LOCAL_URL = 'http://localhost:5173';

// Use ngrok by default; override with BASE_URL env var for CI/localhost
const BASE_URL = process.env.BASE_URL ?? NGROK_URL;

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,      // Sequential to avoid race conditions on shared backend
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 1,                // Single worker — tests share backend state (SQLite)
  timeout: 45_000,
  expect: { timeout: 10_000 },

  // ── Reporters ──────────────────────────────────────────────────────────────
  reporter: [
    ['html',  { open: 'never', outputFolder: 'playwright-report' }],
    ['list'],
    ['./reporters/markdown-reporter.ts', { outputFile: 'test-report.md' }],
  ],

  // ── Global settings ────────────────────────────────────────────────────────
  use: {
    baseURL: BASE_URL,

    // Bypass ngrok's browser warning interstitial
    extraHTTPHeaders: {
      'ngrok-skip-browser-warning': '1',
    },

    // Capture on every test for the report
    screenshot: 'on',
    video: 'on-first-retry',
    trace: 'on-first-retry',

    // Generous timeouts for network latency through ngrok tunnel
    navigationTimeout: 30_000,
    actionTimeout: 15_000,

    // Disable browser animations for stable screenshots
    launchOptions: {
      args: ['--disable-web-security', '--disable-features=IsolateOrigins'],
    },
  },

  // ── Projects (browsers) ────────────────────────────────────────────────────
  projects: [
    {
      name: 'Desktop Chrome',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } },
    },
    {
      name: 'Mobile Safari',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 390, height: 844 },
        userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 16_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.6 Mobile/15E148 Safari/604.1',
        deviceScaleFactor: 3,
        isMobile: true,
        hasTouch: true,
      },
      testMatch: ['**/05-responsive.spec.ts'],
    },
    {
      name: 'Tablet',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 768, height: 1024 },
        userAgent: 'Mozilla/5.0 (iPad; CPU OS 16_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.6 Mobile/15E148 Safari/604.1',
        deviceScaleFactor: 2,
        isMobile: true,
        hasTouch: true,
      },
      testMatch: ['**/05-responsive.spec.ts'],
    },
  ],

  // ── Global setup ───────────────────────────────────────────────────────────
  globalSetup: './global-setup.ts',
});
