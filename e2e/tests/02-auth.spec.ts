/**
 * 02-auth.spec.ts
 *
 * Full authentication flow tests:
 * - Registration (valid + invalid inputs)
 * - Login (valid + wrong password)
 * - Logout
 * - Session persistence
 */

import { test, expect } from '@playwright/test';
import { launchApp, screenshotPage, waitForAppShell, waitForAuthPage } from '../helpers/app';
import {
  makeTestUser,
  registerViaUI,
  loginViaUI,
  logoutViaUI,
  registerViaAPI,
} from '../helpers/auth';

test.describe('Authentication', () => {
  // ── Registration ────────────────────────────────────────────────────────────

  test.describe('Registration', () => {
    test('shows registration form when Create one is clicked', async ({ page }) => {
      await launchApp(page);
      await waitForAuthPage(page);

      await page.getByRole('button', { name: /Create one/i }).click();
      await expect(page.getByText('Create your account')).toBeVisible({ timeout: 5_000 });

      await screenshotPage(page, '02-register-form');
    });

    test('registration form has all required fields', async ({ page }) => {
      await launchApp(page);
      await waitForAuthPage(page);
      await page.getByRole('button', { name: /Create one/i }).click();

      await expect(page.locator('#reg-first')).toBeVisible();
      await expect(page.locator('#reg-last')).toBeVisible();
      await expect(page.locator('#reg-email')).toBeVisible();
      await expect(page.locator('#reg-password')).toBeVisible();
      await expect(page.locator('#reg-confirm')).toBeVisible();
      await expect(page.locator('#register-submit')).toBeVisible();
    });

    test('shows validation errors on empty submission', async ({ page }) => {
      await launchApp(page);
      await waitForAuthPage(page);
      await page.getByRole('button', { name: /Create one/i }).click();
      await expect(page.getByText('Create your account')).toBeVisible();

      await page.click('#register-submit');

      // At least one validation error should appear
      await expect(page.getByText(/required|valid email/i).first()).toBeVisible({ timeout: 5_000 });
      await screenshotPage(page, '02-register-validation-errors');
    });

    test('shows error when passwords do not match', async ({ page }) => {
      await launchApp(page);
      await waitForAuthPage(page);
      await page.getByRole('button', { name: /Create one/i }).click();

      const user = makeTestUser();
      await page.fill('#reg-first', user.firstName);
      await page.fill('#reg-last',  user.lastName);
      await page.fill('#reg-email', user.email);
      await page.fill('#reg-password', user.password);
      await page.fill('#reg-confirm', 'DifferentPassword@1');
      await page.click('#register-submit');

      await expect(page.getByText(/do not match/i)).toBeVisible({ timeout: 5_000 });
    });

    test('shows error for invalid email format', async ({ page }) => {
      await launchApp(page);
      await waitForAuthPage(page);
      await page.getByRole('button', { name: /Create one/i }).click();

      await page.fill('#reg-first', 'QA');
      await page.fill('#reg-last',  'Tester');
      await page.fill('#reg-email', 'not-an-email');
      await page.fill('#reg-password', 'ValidPass@1');
      await page.fill('#reg-confirm', 'ValidPass@1');
      await page.click('#register-submit');

      await expect(page.getByText(/valid email/i)).toBeVisible({ timeout: 5_000 });
    });

    test('shows error for password shorter than 8 characters', async ({ page }) => {
      await launchApp(page);
      await waitForAuthPage(page);
      await page.getByRole('button', { name: /Create one/i }).click();

      await page.fill('#reg-first', 'QA');
      await page.fill('#reg-last',  'Tester');
      await page.fill('#reg-email', `short.pw.${Date.now()}@test.in`);
      await page.fill('#reg-password', 'Ab1!');
      await page.fill('#reg-confirm', 'Ab1!');
      await page.click('#register-submit');

      await expect(page.getByText(/8 characters/i)).toBeVisible({ timeout: 5_000 });
    });

    test('successful registration shows email verification screen', async ({ page }) => {
      const user = makeTestUser();
      await launchApp(page);
      await waitForAuthPage(page);
      await page.getByRole('button', { name: /Create one/i }).click();

      await registerViaUI(page, user);

      // Should show verify screen
      await expect(page.getByText(/Check your email|Almost there/i).first()).toBeVisible({ timeout: 15_000 });
      await screenshotPage(page, '02-register-verify-screen');
    });
  });

  // ── Login ───────────────────────────────────────────────────────────────────

  test.describe('Login', () => {
    test('shows login form by default', async ({ page }) => {
      await launchApp(page);
      await waitForAuthPage(page);

      await expect(page.getByText('Welcome back')).toBeVisible({ timeout: 5_000 });
      await expect(page.locator('#login-email')).toBeVisible();
      await expect(page.locator('#login-password')).toBeVisible();
      await expect(page.locator('#login-submit')).toBeVisible();

      await screenshotPage(page, '02-login-form');
    });

    test('shows validation errors on empty login submission', async ({ page }) => {
      await launchApp(page);
      await waitForAuthPage(page);

      await page.click('#login-submit');
      await expect(page.getByText(/valid email|required/i).first()).toBeVisible({ timeout: 5_000 });
    });

    test('shows error on wrong password', async ({ page }) => {
      // Use a pre-registered user via API
      const user = makeTestUser('login-wp');
      const registered = await registerViaAPI(page, user);

      if (!registered) {
        test.skip(); // Backend offline, skip
        return;
      }

      await launchApp(page);
      await waitForAuthPage(page);
      await page.fill('#login-email', user.email);
      await page.fill('#login-password', 'WrongPassword@99');
      await page.click('#login-submit');

      // Error banner should appear
      await expect(
        page.getByText(/incorrect|invalid|wrong|unauthorized|401/i)
      ).toBeVisible({ timeout: 10_000 });

      await screenshotPage(page, '02-login-wrong-password');
    });

    test('successful login → authenticated app shell is shown', async ({ page }) => {
      const user = makeTestUser('login-ok');
      const registered = await registerViaAPI(page, user);
      if (!registered) { test.skip(); return; }

      await launchApp(page);
      await waitForAuthPage(page);
      await loginViaUI(page, { email: user.email, password: user.password });

      await waitForAppShell(page);
      await screenshotPage(page, '02-login-success-appshell');
    });

    test('can switch between login and register views', async ({ page }) => {
      await launchApp(page);
      await waitForAuthPage(page);

      // Login → Register
      await page.getByRole('button', { name: /Create one/i }).click();
      await expect(page.getByText('Create your account')).toBeVisible();

      // Register → Login
      await page.getByRole('button', { name: /^Sign in$/i }).click();
      await expect(page.getByText('Welcome back')).toBeVisible();
    });
  });

  // ── Logout ──────────────────────────────────────────────────────────────────

  test.describe('Logout', () => {
    test('logout button is visible when authenticated', async ({ page }) => {
      const user = makeTestUser('logout');
      const registered = await registerViaAPI(page, user);
      if (!registered) { test.skip(); return; }

      await launchApp(page);
      await waitForAuthPage(page);
      await loginViaUI(page, { email: user.email, password: user.password });
      await waitForAppShell(page);

      const logoutBtn = page.locator('#logout-button');
      await expect(logoutBtn).toBeVisible({ timeout: 5_000 });
    });

    test('logout redirects back to auth pages', async ({ page }) => {
      const user = makeTestUser('logout-redirect');
      const registered = await registerViaAPI(page, user);
      if (!registered) { test.skip(); return; }

      await launchApp(page);
      await waitForAuthPage(page);
      await loginViaUI(page, { email: user.email, password: user.password });
      await waitForAppShell(page);

      await logoutViaUI(page);

      await expect(page.getByText('Welcome back')).toBeVisible({ timeout: 8_000 });
      await screenshotPage(page, '02-after-logout');
    });
  });

  // ── Password visibility toggle ────────────────────────────────────────────

  test('password visibility toggle works on login form', async ({ page }) => {
    await launchApp(page);
    await waitForAuthPage(page);

    const pwInput = page.locator('#login-password');
    expect(await pwInput.getAttribute('type')).toBe('password');

    // Click the show/hide toggle
    await page.getByRole('button', { name: /Show password/i }).click();
    expect(await pwInput.getAttribute('type')).toBe('text');

    await page.getByRole('button', { name: /Hide password/i }).click();
    expect(await pwInput.getAttribute('type')).toBe('password');
  });
});
