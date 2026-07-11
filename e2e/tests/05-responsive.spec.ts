/**
 * 05-responsive.spec.ts
 *
 * Tests:
 * - App layout responsiveness on mobile (iPhone 14) and tablet (iPad Pro 11)
 * - Mobile bottom navigation visibility and functionality
 * - Desktop sidebar hidden on mobile viewports
 * - Clicks on mobile navigation change active tabs correctly
 */

import { test, expect } from '@playwright/test';
import { launchApp, screenshotPage, collectConsoleErrors } from '../helpers/app';
import { makeTestUser, registerViaAPI, loginViaUI } from '../helpers/auth';

test.describe('Responsive Layouts', () => {
  let user: any;

  test.beforeEach(async ({ page }) => {
    user = makeTestUser('resp');
    const ok = await registerViaAPI(page, user);
    if (!ok) return test.skip();

    await launchApp(page);
    await loginViaUI(page, { email: user.email, password: user.password });
    await page.waitForTimeout(1000);
  });

  test('mobile viewport hides desktop sidebar and shows mobile bottom navigation', async ({ page }) => {
    // Force a mobile viewport if not already set by project config
    await page.setViewportSize({ width: 390, height: 844 }); // iPhone 14 size
    await page.waitForTimeout(500);

    // Desktop sidebar should be hidden
    const desktopSidebar = page.locator('aside.lg\\:block');
    await expect(desktopSidebar).not.toBeVisible();

    // Mobile bottom navigation should be visible
    const mobileNav = page.locator('nav.lg\\:hidden');
    await expect(mobileNav).toBeVisible();

    await screenshotPage(page, '05-mobile-viewport');
  });

  test('mobile bottom navigation transitions tabs correctly', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(500);

    const mobileNav = page.locator('nav.lg\\:hidden');
    await expect(mobileNav).toBeVisible();

    // Find explore (Live Map) tab button at index 1 and click it
    const exploreBtn = page.locator('nav.lg\\:hidden button').nth(1);
    await exploreBtn.click();
    await page.waitForTimeout(800);

    // Header title should update to match explore page or check page content
    await expect(page.getByText(/GEOSPATIAL PLATFORM/i).first()).toBeVisible();

    // Go to garage page (index 2)
    const garageBtn = page.locator('nav.lg\\:hidden button').nth(2);
    await garageBtn.click();
    await page.waitForTimeout(800);

    await expect(page.getByText(/FLEET GARAGE/i)).toBeVisible();

    await screenshotPage(page, '05-mobile-tab-transition');
  });

  test('tablet viewport hides mobile navigation and displays desktop sidebar', async ({ page }) => {
    // iPad Pro 11 viewport
    await page.setViewportSize({ width: 1024, height: 1366 });
    await page.waitForTimeout(500);

    // Sidebar should be visible on tablet (lg:block breakpoint in tailwind usually is 1024px)
    const desktopSidebar = page.locator('aside.lg\\:block');
    await expect(desktopSidebar).toBeVisible();

    // Mobile navigation bar should be hidden
    const mobileNav = page.locator('nav.lg\\:hidden');
    await expect(mobileNav).not.toBeVisible();

    await screenshotPage(page, '05-tablet-viewport');
  });
});
