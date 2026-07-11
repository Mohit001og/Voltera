/**
 * 11-performance.spec.ts
 *
 * Tests:
 * - Load time and paint metrics (First Paint, First Contentful Paint)
 * - Verifying that the app finishes initial loading within performance thresholds
 * - Compares load times across views
 */

import { test, expect } from '@playwright/test';
import { launchApp, navigateToTab } from '../helpers/app';
import { makeTestUser, registerViaAPI, loginViaUI } from '../helpers/auth';

test.describe('Web Performance Audits', () => {
  let user: any;

  test.beforeEach(async ({ page }) => {
    user = makeTestUser('perf');
    const ok = await registerViaAPI(page, user);
    if (!ok) return test.skip();
  });

  test('measure landing page load and paint timings', async ({ page }, testInfo) => {
    const startTime = Date.now();
    await page.goto('/', { waitUntil: 'networkidle' });
    const loadTimeMs = Date.now() - startTime;

    console.log(`⏱ Landing page full network idle load time: ${loadTimeMs}ms`);
    expect(loadTimeMs).toBeLessThan(15_000); // 15 seconds threshold through ngrok tunnels

    // Retrieve paint metrics from window performance
    const paintMetrics = await page.evaluate(() => {
      const paintEntries = performance.getEntriesByType('paint');
      const navEntries = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      
      const fp = paintEntries.find(entry => entry.name === 'first-paint')?.startTime;
      const fcp = paintEntries.find(entry => entry.name === 'first-contentful-paint')?.startTime;
      const loadEventEnd = navEntries?.loadEventEnd;

      return {
        firstPaint: fp ? Math.round(fp) : null,
        firstContentfulPaint: fcp ? Math.round(fcp) : null,
        domInteractive: navEntries ? Math.round(navEntries.domInteractive) : null,
        loadEventEnd: loadEventEnd ? Math.round(loadEventEnd) : null,
      };
    });

    console.log('⚡ Paint and Lifecycle Timings (ms):', paintMetrics);

    // Save attachment so reporters can read the stats
    await testInfo.attach('perf', {
      body: JSON.stringify({ page: 'landing', loadMs: loadTimeMs, passed: loadTimeMs < 15_000 }),
      contentType: 'application/json',
    });
  });

  test('measure tab switching response times', async ({ page }, testInfo) => {
    await launchApp(page);
    await loginViaUI(page, { email: user.email, password: user.password });
    await expect(page.locator('#nav-overview')).toBeVisible({ timeout: 10000 });

    const tabs = ['explore', 'garage', 'trips', 'profile'];
    const results: Record<string, number> = {};

    for (const tab of tabs) {
      const start = Date.now();
      await navigateToTab(page, tab as any);
      const diff = Date.now() - start;
      results[tab] = diff;
      console.log(`⚡ Transition to [${tab}] tab completed in ${diff}ms`);
      // Assert tab switches are fast (< 2.5s)
      expect(diff).toBeLessThan(2500);
    }

    await testInfo.attach('perf', {
      body: JSON.stringify({ page: 'tab-transitions', loadMs: Math.max(...Object.values(results)), passed: true }),
      contentType: 'application/json',
    });
  });
});
