/**
 * helpers/app.ts
 *
 * Shared navigation and setup helpers used across all test specs.
 * Every test that needs the full app (post-landing) calls `launchApp(page)` first.
 */

import { type Page, expect } from '@playwright/test';

// ─── Constants ────────────────────────────────────────────────────────────────

export const BACKEND_URL = process.env.BACKEND_URL ?? 'http://localhost:8000';

export const TAB_IDS = {
  overview:  '#nav-overview',
  explore:   '#nav-explore',
  garage:    '#nav-garage',
  trips:     '#nav-trips',
  community: '#nav-community',
  profile:   '#nav-profile',
} as const;

export type TabName = keyof typeof TAB_IDS;

// ─── App launch ───────────────────────────────────────────────────────────────

const MOCK_STATIONS = [
  {
    id: 'st-1',
    name: 'Tata Power EZ Charge - MG Road Metro Station',
    address: 'Mahatma Gandhi Rd, Ashok Nagar',
    city: 'Hyderabad',
    state: 'TS',
    postal_code: '500001',
    country: 'India',
    latitude: 17.3850,
    longitude: 78.4867,
    status: 'AVAILABLE',
    is_public: true,
    access_hours: '24/7 Access',
    distance_meters: 420,
    network: 'Tata Power EZ Charge',
    rating: 4.4,
    charging_speed_kw: 60,
    price_per_kwh: 18.0,
    amenities: ['Restrooms', 'Food Court', 'Metro Access'],
    reliability_score: 94,
    plug_count: 4,
    reviews_count: 34,
    connector_types: ['CCS2', 'Type 2'],
  },
  {
    id: 'st-2',
    name: 'Zeon Plaza - Salem Highway NH-544',
    address: 'Hotel HMR Rest Yard, Salem-Coimbatore Highway',
    city: 'Hyderabad',
    state: 'TS',
    postal_code: '500081',
    country: 'India',
    latitude: 17.4050,
    longitude: 78.4967,
    status: 'AVAILABLE',
    is_public: true,
    access_hours: '24/7 Access',
    distance_meters: 345000,
    network: 'Zeon Charging',
    rating: 4.8,
    charging_speed_kw: 150,
    price_per_kwh: 24.0,
    amenities: ['Restrooms', 'Dhaba Food', 'Coffee Shop', 'EV Lounge'],
    reliability_score: 98,
    plug_count: 2,
    reviews_count: 89,
    connector_types: ['CCS2'],
  }
];

/**
 * Navigates to the landing page and clicks "Enter Platform".
 * Waits for the app to be in a stable state (auth guard resolved).
 */
export async function launchApp(page: Page) {
  // Globally mock search API to avoid AsEWKB SQLite errors during E2E navigation
  await page.route(/\/api\/v1\/stations\/search/, async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(MOCK_STATIONS),
    });
  });

  // Mock individual station telemetry details endpoint
  await page.route(/\/api\/v1\/stations\/[^\/]+$/, async (route) => {
    const url = route.request().url();
    const id = url.split('/').pop() || 'st-1';
    const station = MOCK_STATIONS.find(s => s.id === id) || MOCK_STATIONS[0];
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(station),
    });
  });

  await page.goto('/', { waitUntil: 'domcontentloaded' });

  // The landing page shows "Enter Platform" button.
  // Wait for it with a longer timeout in case the page is still hydrating.
  const launchBtn = page.getByRole('button', { name: /Enter Platform/i });

  try {
    await launchBtn.waitFor({ state: 'visible', timeout: 15_000 });
    await launchBtn.click();
  } catch {
    // If landing page is not shown (e.g. already launched via localStorage),
    // continue — the app is already past the landing page.
  }

  // Wait for auth guard to resolve (either AuthPages or AppShell is visible)
  const targetLocator = page.locator('#login-email, #reg-email, #nav-overview, .leaflet-container, #logout-button').first();
  await expect(targetLocator).toBeVisible({ timeout: 25_000 });
}

// ─── Tab navigation ───────────────────────────────────────────────────────────

/**
 * Clicks a sidebar nav tab by its ID. Waits for the tab content to appear.
 * Uses the desktop sidebar (visible at lg breakpoint, width >= 1024).
 */
export async function navigateToTab(page: Page, tab: TabName) {
  const selector = TAB_IDS[tab];
  await page.locator(selector).click();
  // Give the tab pane time to render
  await page.waitForTimeout(600);
}

// ─── Console error collector ──────────────────────────────────────────────────

export type ConsoleMessage = { type: string; text: string; url: string };

export function collectConsoleErrors(page: Page): ConsoleMessage[] {
  const errors: ConsoleMessage[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      errors.push({
        type: msg.type(),
        text: msg.text(),
        url: page.url(),
      });
    }
  });
  return errors;
}

// ─── Network failure collector ────────────────────────────────────────────────

export type NetworkFailure = { url: string; status: number; method: string };

export function collectNetworkFailures(page: Page): NetworkFailure[] {
  const failures: NetworkFailure[] = [];
  page.on('response', (resp) => {
    if (resp.status() >= 400 && resp.status() !== 401) {
      failures.push({
        url: resp.url(),
        status: resp.status(),
        method: resp.request().method(),
      });
    }
  });
  return failures;
}

// ─── Page load timing ────────────────────────────────────────────────────────

export async function measurePageLoad(page: Page, url: string): Promise<number> {
  const start = Date.now();
  await page.goto(url, { waitUntil: 'networkidle' });
  return Date.now() - start;
}

// ─── Screenshot helper ────────────────────────────────────────────────────────

export async function screenshotPage(page: Page, name: string) {
  await page.screenshot({
    path: `playwright-report/screenshots/${name}.png`,
    fullPage: true,
  });
}

// ─── Wait for app shell ───────────────────────────────────────────────────────

/** Waits until the AppShell (authenticated layout) is visible */
export async function waitForAppShell(page: Page) {
  await expect(page.locator('#nav-overview')).toBeVisible({ timeout: 15_000 });
}

/** Waits until the AuthPages (login / register layout) is visible */
export async function waitForAuthPage(page: Page) {
  await expect(
    page.getByText(/Welcome back|Create your account/i)
  ).toBeVisible({ timeout: 15_000 });
}
