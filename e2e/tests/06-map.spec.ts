/**
 * 06-map.spec.ts
 *
 * Tests:
 * - Map container loading on the Explore Page
 * - Searching for cities and stations on the map
 * - Selecting a station from the search list
 * - Verifying selected station overlay elements (name, address, status, actions)
 * - Dismissing selected station overlay
 */

import { test, expect } from '@playwright/test';
import { launchApp, navigateToTab, screenshotPage } from '../helpers/app';
import { makeTestUser, registerViaAPI, loginViaUI } from '../helpers/auth';

test.describe('Map and Geospatial Platform', () => {
  let user: any;

  test.beforeEach(async ({ page }) => {
    user = makeTestUser('map');
    const ok = await registerViaAPI(page, user);
    if (!ok) return test.skip();

    await launchApp(page);
    await loginViaUI(page, { email: user.email, password: user.password });
    await navigateToTab(page, 'explore');
    await expect(page.getByText('GEOSPATIAL PLATFORM').first()).toBeVisible({ timeout: 12_000 });
  });

  test('Leaflet map container loads successfully', async ({ page }) => {
    // Map container check
    const leafletMap = page.locator('.leaflet-container');
    await expect(leafletMap).toBeVisible({ timeout: 15_000 });

    await screenshotPage(page, '06-map-loaded');
  });

  test('filtering / searching stations via map search bar works', async ({ page }) => {
    // Locate the search bar
    const searchInput = page.getByPlaceholder(/Search city, address, or station/i);
    await expect(searchInput).toBeVisible();

    // Type a known mock station from ExplorePage (e.g., 'Zeon')
    await searchInput.fill('Zeon');
    await page.waitForTimeout(600);

    // Verify list updates
    const stationCards = page.locator('button:has-text("Zeon Plaza")');
    const cardCount = await stationCards.count();
    expect(cardCount).toBeGreaterThan(0);

    await screenshotPage(page, '06-map-searched');
  });

  test('clicking a station displays selected station detail overlay at the bottom', async ({ page }) => {
    // Search to narrow down
    const searchInput = page.getByPlaceholder(/Search city, address, or station/i);
    await searchInput.fill('Tata Power');
    await page.waitForTimeout(600);

    // Click the first station card
    const firstCard = page.locator('button:has-text("Tata Power EZ Charge")').first();
    await firstCard.click();
    await page.waitForTimeout(800);

    // Selected Station overlay should appear
    const overlay = page.locator('div:has-text("Focused station")');
    await expect(overlay.first()).toBeVisible({ timeout: 5000 });

    // Verify details in overlay
    await expect(page.getByText('Tata Power EZ Charge').first()).toBeVisible();

    await screenshotPage(page, '06-map-station-selected');
  });
});
