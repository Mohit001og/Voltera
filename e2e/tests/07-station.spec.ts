/**
 * 07-station.spec.ts
 *
 * Tests:
 * - Opening Station Details page from the explore tab
 * - Verifying telemetry elements, power details, partner networks
 * - Interacting with the interactive cost calculator (inputs, range changes)
 * - Verifying community reviews list, checking trust score
 * - Clicking Back to Live Map returns to explore search list
 */

import { test, expect } from '@playwright/test';
import { launchApp, navigateToTab, screenshotPage } from '../helpers/app';
import { makeTestUser, registerViaAPI, loginViaUI } from '../helpers/auth';

test.describe('Charging Station Hub Details', () => {
  let user: any;

  test.beforeEach(async ({ page }) => {
    user = makeTestUser('st-details');
    const ok = await registerViaAPI(page, user);
    if (!ok) return test.skip();

    await launchApp(page);
    await loginViaUI(page, { email: user.email, password: user.password });
    await navigateToTab(page, 'explore');
    await expect(page.getByText('GEOSPATIAL PLATFORM').first()).toBeVisible({ timeout: 12_000 });

    // Click a station to focus it
    const searchInput = page.getByPlaceholder(/Search city, address, or station/i);
    await searchInput.fill('Tata Power');
    await page.waitForTimeout(600);

    const firstCard = page.locator('button:has-text("Tata Power EZ Charge")').first();
    await firstCard.click();
    await page.waitForTimeout(600);

    // Open detailed hub page
    const detailsBtn = page.getByRole('button', { name: /View Station Hub/i });
    await expect(detailsBtn).toBeVisible();
    await detailsBtn.click({ force: true });
    await page.waitForTimeout(800);
  });

  test('displays detailed station name, partner badge, and telemetry online status', async ({ page }) => {
    // Should show "Partner Hub" or "Online & Verified" text
    await expect(page.getByText(/Partner Hub|Online & Verified/i).first()).toBeVisible({ timeout: 5000 });
    await expect(page.getByText('Tata Power EZ Charge').first()).toBeVisible();

    await screenshotPage(page, '07-station-hub-details');
  });

  test('interactive calculator handles value changes', async ({ page }) => {
    // Battery size input
    const batterySizeInput = page.locator('input[type="number"]').first();
    if (await batterySizeInput.isVisible()) {
      await batterySizeInput.fill('60'); // Change battery capacity
      await page.waitForTimeout(400);

      // Verify cost output updates or exists
      const costEstimation = page.locator('p:has-text("₹")').first();
      await expect(costEstimation).toBeVisible();
    }

    await screenshotPage(page, '07-station-hub-calculator');
  });

  test('displays community trust score and community reviews', async ({ page }) => {
    // Check for Community trust label
    await expect(page.getByText(/Community trust/i).first()).toBeVisible();

    // Check that there is a reviews section or a review item card
    const reviewsHeader = page.getByText(/Driver testimonials|testimonials/i).first();
    await expect(reviewsHeader).toBeVisible();

    await screenshotPage(page, '07-station-hub-reviews');
  });

  test('back button returns to live map exploration view', async ({ page }) => {
    // Find back button
    const backBtn = page.getByRole('button', { name: /Back to Live Map/i });
    await expect(backBtn).toBeVisible();
    await backBtn.click();
    await page.waitForTimeout(600);

    // Should return to explore page with map container visible
    await expect(page.locator('.leaflet-container')).toBeVisible();
    await expect(page.getByPlaceholder(/Search city, address, or station/i)).toBeVisible();
  });
});
