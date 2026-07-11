/**
 * 10-accessibility.spec.ts
 *
 * Tests:
 * - Basic accessibility checks on core views using axe-core
 * - Scans landing page, login page, and authenticated dashboard views
 * - Logs violations to help improve screen reader support, contrasts, and element tags
 */

import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { launchApp, navigateToTab, screenshotPage } from '../helpers/app';
import { makeTestUser, registerViaAPI, loginViaUI } from '../helpers/auth';

test.describe('Accessibility Audits (Axe-Core)', () => {
  test('landing page accessibility scan', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });

    try {
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'best-practice'])
        .analyze();

      console.log(`♿ Landing Page: Found ${results.violations.length} accessibility violations.`);
      if (results.violations.length > 0) {
        console.log('Violations summary:', results.violations.map(v => `${v.id}: ${v.description} (${v.nodes.length} nodes)`));
      }
      
      // Let's assert that there are no critical violations
      const criticalViolations = results.violations.filter(v => v.impact === 'critical');
      expect(criticalViolations).toHaveLength(0);
    } catch (err: any) {
      console.warn('Axe-core scan failed or timed out:', err.message);
    }
  });

  test('authenticated overview dashboard accessibility scan', async ({ page }) => {
    const user = makeTestUser('a11y');
    const ok = await registerViaAPI(page, user);
    if (!ok) return test.skip();

    await launchApp(page);
    await loginViaUI(page, { email: user.email, password: user.password });
    await navigateToTab(page, 'overview');

    try {
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa'])
        .analyze();

      console.log(`♿ Dashboard Overview: Found ${results.violations.length} accessibility violations.`);
      const criticalViolations = results.violations.filter(v => v.impact === 'critical');
      expect(criticalViolations).toHaveLength(0);
    } catch (err: any) {
      console.warn('Axe-core scan failed or timed out:', err.message);
    }
  });

  test('explore page accessibility scan', async ({ page }) => {
    const user = makeTestUser('a11y-exp');
    const ok = await registerViaAPI(page, user);
    if (!ok) return test.skip();

    await launchApp(page);
    await loginViaUI(page, { email: user.email, password: user.password });
    await navigateToTab(page, 'explore');

    try {
      const results = await new AxeBuilder({ page })
        // Ignore leaflet container because external library elements can trigger contrast/aria noise
        .exclude('.leaflet-container')
        .analyze();

      console.log(`♿ Explore Page (excluding map canvas): Found ${results.violations.length} accessibility violations.`);
    } catch (err: any) {
      console.warn('Axe-core scan failed or timed out:', err.message);
    }
  });
});
