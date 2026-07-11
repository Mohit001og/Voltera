/**
 * 09-apifailures.spec.ts
 *
 * Tests:
 * - Graceful handling of backend API failures (HTTP 500 / 404 / Offline)
 * - Making sure the page doesn't crash (Error Boundary is not triggered)
 * - Displaying error banners / retry buttons where available
 */

import { test, expect } from '@playwright/test';
import { launchApp, navigateToTab, screenshotPage } from '../helpers/app';
import { makeTestUser, registerViaAPI, loginViaUI } from '../helpers/auth';

test.describe('Graceful API Failure Handling', () => {
  let user: any;

  test.beforeEach(async ({ page }) => {
    user = makeTestUser('api-fail');
    const ok = await registerViaAPI(page, user);
    if (!ok) return test.skip();
  });

  test('explore page shows retry banner when search stations API returns 500', async ({ page }) => {
    await launchApp(page);

    // Intercept search request and return HTTP 500 (override launchApp mock)
    await page.route(/\/api\/v1\/stations\/search/, async (route) => {
      await route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ detail: 'Internal server error testing' }),
      });
    });

    await loginViaUI(page, { email: user.email, password: user.password });
    await navigateToTab(page, 'explore');

    // Page should NOT trigger the React Error Boundary. Title and tabs must still be visible.
    await expect(page.getByText('GEOSPATIAL PLATFORM').first()).toBeVisible({ timeout: 10000 });

    // Verify error banner is displayed
    const errorBanner = page.getByText(/We couldn’t reach the station search API/i);
    await expect(errorBanner).toBeVisible({ timeout: 5000 });

    // Verify retry button exists
    const retryBtn = page.getByRole('button', { name: /Retry/i });
    await expect(retryBtn).toBeVisible();

    await screenshotPage(page, '09-api-explore-failure');
  });

  test('garage page stays responsive when vehicles list API returns 500', async ({ page }) => {
    // Intercept vehicles request and return HTTP 500
    await page.route('**/api/v1/vehicles*', async (route) => {
      await route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ detail: 'Database query failed' }),
      });
    });

    await launchApp(page);
    await loginViaUI(page, { email: user.email, password: user.password });
    await navigateToTab(page, 'garage');

    // Tab title should be visible
    await expect(page.getByText('FLEET GARAGE')).toBeVisible();

    // Verify the page did not crash
    await expect(page.getByText(/An unexpected error occurred|Something went wrong/i)).not.toBeVisible();

    await screenshotPage(page, '09-api-garage-failure');
  });

  test('dashboard handles pricing policy API failure gracefully', async ({ page }) => {
    // Intercept pricing policies request
    await page.route('**/api/v1/pricing/policies*', async (route) => {
      await route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ detail: 'Pricing service offline' }),
      });
    });

    // Mock vehicles list to make sidebar visible (so pricing widget renders)
    await page.route('**/api/v1/vehicles*', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([{
          id: 'veh-1',
          make: 'Tata',
          model: 'Nexon EV',
          year: 2026,
          battery_capacity_kwh: 40.5,
          max_charge_power_kw: 50,
          connector_type: 'CCS2',
        }]),
      });
    });

    await launchApp(page);
    await loginViaUI(page, { email: user.email, password: user.password });
    await navigateToTab(page, 'overview');

    // Should load standard dashboard widgets
    await expect(page.getByText('VOLTERA').first()).toBeVisible();

    // Verify there is a pricing widget showing that no pricing data is available
    const pricingMsg = page.getByText(/No tariff data available/i);
    await expect(pricingMsg).toBeVisible();

    await screenshotPage(page, '09-api-pricing-failure');
  });
});
