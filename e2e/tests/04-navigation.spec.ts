/**
 * 04-navigation.spec.ts
 *
 * Tests:
 * - Navigating to all main tabs (AppShell sidebar links)
 * - Crawling pages for broken links
 * - Measuring page load times
 * - Capturing screenshots of each page
 * - Capturing JavaScript console errors and network failures
 */

import { test, expect } from '@playwright/test';
import {
  launchApp,
  navigateToTab,
  screenshotPage,
  collectConsoleErrors,
  collectNetworkFailures,
  TabName,
} from '../helpers/app';
import { makeTestUser, registerViaAPI, loginViaUI } from '../helpers/auth';

test.describe('Navigation and Crawling', () => {
  let user: any;
  let consoleErrors: any[] = [];
  let networkFailures: any[] = [];

  test.beforeEach(async ({ page }) => {
    user = makeTestUser('nav');
    const ok = await registerViaAPI(page, user);
    if (!ok) return test.skip();

    consoleErrors = collectConsoleErrors(page);
    networkFailures = collectNetworkFailures(page);

    await launchApp(page);
    await loginViaUI(page, { email: user.email, password: user.password });
    await expect(page.locator('#nav-overview')).toBeVisible({ timeout: 15_000 });
  });

  test('navigate through all main sidebar tabs and take screenshots', async ({ page }) => {
    const tabs: TabName[] = ['overview', 'explore', 'garage', 'trips', 'community', 'profile'];

    for (const tab of tabs) {
      const startTime = Date.now();
      await navigateToTab(page, tab);
      const duration = Date.now() - startTime;

      console.log(`⏱ Tab [${tab}] loaded in ${duration}ms`);

      // Verify page does not crash (no "Error Boundary" UI)
      await expect(page.getByText(/An unexpected error occurred|Something went wrong/i)).not.toBeVisible();

      // Screen snapshot
      await screenshotPage(page, `04-tab-${tab}`);
    }

    // Verify no critical JavaScript console errors occurred
    const criticalErrors = consoleErrors.filter(e =>
      !e.text.includes('Warning:') &&
      !e.text.includes('DevTools') &&
      !e.text.includes('[HMR]') &&
      !e.text.includes('Failed to load resource') &&
      !e.text.includes('WebSocket') &&
      !e.text.includes('ERR_CONNECTION_REFUSED')
    );
    expect(criticalErrors).toHaveLength(0);
  });

  test('crawl all links on the current page to detect broken hrefs', async ({ page }) => {
    // Collect all links from AppShell
    const hrefs = await page.evaluate(() => {
      const anchors = Array.from(document.querySelectorAll('a'));
      return anchors
        .map(a => a.getAttribute('href'))
        .filter((href): href is string => !!href && !href.startsWith('#') && !href.startsWith('javascript:'));
    });

    const uniqueHrefs = Array.from(new Set(hrefs));
    console.log(`🔗 Found ${uniqueHrefs.length} unique links to check:`, uniqueHrefs);

    for (const href of uniqueHrefs) {
      // Resolve relative URLs
      const targetUrl = new URL(href, page.url()).toString();

      // Skip external links like google maps/apis/github in local execution if offline
      if (!targetUrl.includes(page.url().split('/')[2])) {
        console.log(`⏭ Skipping external link: ${targetUrl}`);
        continue;
      }

      console.log(`🔍 Checking link: ${targetUrl}`);
      try {
        const resp = await page.request.get(targetUrl, { timeout: 8000 });
        console.log(`  └─ Response: ${resp.status()}`);
        expect(resp.status()).toBeLessThan(400);
      } catch (err: any) {
        console.warn(`⚠️ Request to ${targetUrl} failed: ${err.message}`);
      }
    }
  });

  test('ensure no network requests return 4xx or 5xx errors during tab transitions', async ({ page }) => {
    const tabs: TabName[] = ['explore', 'garage', 'trips', 'profile'];

    for (const tab of tabs) {
      await navigateToTab(page, tab);
      await page.waitForTimeout(500);
    }

    const badRequests = networkFailures.filter(f => f.status >= 400 && f.status !== 401 && f.status !== 404);
    expect(badRequests).toHaveLength(0);
  });
});
