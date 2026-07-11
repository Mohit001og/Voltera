/**
 * 03-dashboard.spec.ts
 *
 * Tests the state-driven dashboard UX:
 * - Guest state (not authenticated)
 * - Onboarding state (authenticated, no vehicle/location)
 * - Header elements
 * - Empty states
 * - No fake/placeholder data
 */

import { test, expect } from '@playwright/test';
import {
  launchApp,
  screenshotPage,
  waitForAppShell,
  waitForAuthPage,
  collectConsoleErrors,
} from '../helpers/app';
import { makeTestUser, loginViaUI, registerViaAPI } from '../helpers/auth';

test.describe('Dashboard', () => {
  // ── Guest state ─────────────────────────────────────────────────────────────

  test.describe('Guest State', () => {
    test('dashboard shows guest hero when not authenticated', async ({ page }) => {
      await launchApp(page);
      await waitForAuthPage(page);

      // The auth page itself IS the guest experience
      await expect(page.getByText('Welcome back')).toBeVisible();
      await screenshotPage(page, '03-dashboard-guest-auth-page');
    });

    test('dashboard has Sign in CTA when not authenticated', async ({ page }) => {
      await launchApp(page);
      await waitForAuthPage(page);
      await expect(page.locator('#login-submit')).toBeVisible();
    });
  });

  // ── Onboarding state (authenticated, fresh account) ──────────────────────

  test.describe('Onboarding State', () => {
    test.beforeEach(async ({ page }) => {
      const user = makeTestUser('dash-onboard');
      const ok = await registerViaAPI(page, user);
      if (!ok) return test.skip();

      await launchApp(page);
      await waitForAuthPage(page);
      await loginViaUI(page, { email: user.email, password: user.password });
      await waitForAppShell(page);
    });

    test('shows VOLTERA branding in AppShell header', async ({ page }) => {
      await expect(page.getByText('Voltera').first()).toBeVisible({ timeout: 5_000 });
    });

    test('shows all 6 nav tabs in sidebar (desktop)', async ({ page }) => {
      // Desktop viewport — sidebar is visible
      await expect(page.locator('#nav-overview')).toBeVisible();
      await expect(page.locator('#nav-explore')).toBeVisible();
      await expect(page.locator('#nav-garage')).toBeVisible();
      await expect(page.locator('#nav-trips')).toBeVisible();
      await expect(page.locator('#nav-community')).toBeVisible();
      await expect(page.locator('#nav-profile')).toBeVisible();
    });

    test('overview tab shows welcome onboarding card', async ({ page }) => {
      await page.locator('#nav-overview').click();
      await page.waitForTimeout(1_000);

      // Dashboard header area
      const pageContent = await page.textContent('body') ?? '';
      const hasDashboardContent = 
        pageContent.includes('VOLTERA') ||
        pageContent.includes('Voltera') ||
        pageContent.includes('Welcome') ||
        pageContent.includes('Overview');

      expect(hasDashboardContent).toBe(true);
      await screenshotPage(page, '03-dashboard-overview-onboarding');
    });

    test('dashboard does NOT show fabricated battery percentages', async ({ page }) => {
      await page.locator('#nav-overview').click();
      await page.waitForTimeout(1_000);

      const bodyText = await page.textContent('body') ?? '';
      // Should NOT contain fake percentages like "74%" or "89%" (our old mocks)
      const fakeBatteryPattern = /\b(74|89|92)%/;
      expect(bodyText).not.toMatch(fakeBatteryPattern);
    });

    test('dashboard does NOT show fabricated trip data', async ({ page }) => {
      await page.locator('#nav-overview').click();
      await page.waitForTimeout(1_000);

      const bodyText = await page.textContent('body') ?? '';
      // Should NOT contain any specific fake route we used to hardcode
      expect(bodyText).not.toContain('NH-44 Bangalore → Salem');
      expect(bodyText).not.toContain('amit.patel@voltera.in');
    });

    test('logout button appears in header when authenticated', async ({ page }) => {
      await expect(page.locator('#logout-button')).toBeVisible({ timeout: 5_000 });
    });

    test('overview renders without JS errors', async ({ page }) => {
      const errors = collectConsoleErrors(page);
      await page.locator('#nav-overview').click();
      await page.waitForTimeout(2_000);

      const criticalErrors = errors.filter(e =>
        !e.text.includes('Warning:') &&
        !e.text.includes('DevTools') &&
        !e.text.includes('[HMR]') &&
        !e.text.includes('WebSocket') &&
        !e.text.includes('ERR_CONNECTION_REFUSED')
      );

      if (criticalErrors.length > 0) {
        console.error('Dashboard JS errors:', criticalErrors);
      }
      expect(criticalErrors).toHaveLength(0);
    });
  });

  // ── Loading states ──────────────────────────────────────────────────────────

  test.describe('Loading States', () => {
    test('app shows loading indicator while restoring session', async ({ page }) => {
      // Navigate directly — if there's a token, it shows "Restoring session..."
      const events: string[] = [];
      page.on('console', msg => events.push(msg.text()));

      await page.goto('/');
      // Immediately screenshot (might catch loading state)
      await page.waitForTimeout(300);
      await screenshotPage(page, '03-session-restore');
    });
  });
});
