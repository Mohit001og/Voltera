/**
 * helpers/auth.ts
 *
 * Authentication helpers: register, login, logout via the Playwright page.
 * All selectors are derived from the actual AuthPages.tsx IDs.
 */

import { type Page, expect } from '@playwright/test';
import { launchApp, waitForAppShell, waitForAuthPage } from './app';

// ─── Test user factory ────────────────────────────────────────────────────────

let _counter = 0;

export function makeTestUser(suffix = '') {
  _counter++;
  const ts = Date.now() + _counter;
  return {
    firstName: 'QA',
    lastName: 'Tester',
    email: `qa.${ts}${suffix}@voltera-test.in`,
    password: 'VoltQA@2024!',
  };
}

// Stable shared user created once per test run (by global-setup or first test)
export const SHARED_USER = {
  firstName: 'Shared',
  lastName: 'QA',
  email: `shared.qa.${Math.floor(Date.now() / 60_000)}@voltera-test.in`, // stable for ~1 min
  password: 'VoltQA@2024!',
};

// ─── Register via UI ──────────────────────────────────────────────────────────

export async function registerViaUI(
  page: Page,
  user: { firstName: string; lastName: string; email: string; password: string }
) {
  await waitForAuthPage(page);

  // Switch to register if on login view
  const createOneBtn = page.getByRole('button', { name: /Create one/i });
  if (await createOneBtn.isVisible()) {
    await createOneBtn.click();
  }

  await expect(page.getByText('Create your account')).toBeVisible({ timeout: 8_000 });

  await page.fill('#reg-first', user.firstName);
  await page.fill('#reg-last',  user.lastName);
  await page.fill('#reg-email', user.email);
  await page.fill('#reg-password', user.password);
  await page.fill('#reg-confirm', user.password);

  await page.click('#register-submit');
}

// ─── Login via UI ─────────────────────────────────────────────────────────────

export async function loginViaUI(
  page: Page,
  credentials: { email: string; password: string }
) {
  await waitForAuthPage(page);

  // Make sure we're on the login view
  const signInBtn = page.getByRole('button', { name: /^Sign in$/i });
  if (await signInBtn.isVisible()) {
    await signInBtn.click();
  }

  await expect(page.getByText('Welcome back')).toBeVisible({ timeout: 8_000 });

  await page.fill('#login-email', credentials.email);
  await page.fill('#login-password', credentials.password);
  await page.click('#login-submit');
}

// ─── Register + Login full flow ───────────────────────────────────────────────

export async function registerAndLogin(
  page: Page,
  user: ReturnType<typeof makeTestUser>
) {
  await launchApp(page);
  await waitForAuthPage(page);

  // Register
  await registerViaUI(page, user);

  // After register → verify screen appears
  await expect(page.getByText('Check your email')).toBeVisible({ timeout: 10_000 });
  await page.click('#verify-continue');

  // Login with the same credentials
  await expect(page.getByText('Welcome back')).toBeVisible({ timeout: 8_000 });
  await loginViaUI(page, { email: user.email, password: user.password });

  // Wait for AppShell (authenticated state)
  await waitForAppShell(page);
}

// ─── Logout via UI ────────────────────────────────────────────────────────────

export async function logoutViaUI(page: Page) {
  // Desktop: #logout-button in header
  // Mobile: sidebar "Sign out" button
  const logoutBtn = page.locator('#logout-button');
  if (await logoutBtn.isVisible({ timeout: 3_000 }).catch(() => false)) {
    await logoutBtn.click();
  } else {
    await page.getByRole('button', { name: /Sign out/i }).first().click();
  }

  // Wait for auth pages to appear
  await waitForAuthPage(page);
}

// ─── Register via API (faster, skips UI) ─────────────────────────────────────

export async function registerViaAPI(
  page: Page,
  user: ReturnType<typeof makeTestUser>
): Promise<boolean> {
  const BACKEND = process.env.BACKEND_URL ?? 'http://localhost:8000';
  const resp = await page.request.post(`${BACKEND}/api/v1/auth/register`, {
    data: {
      email: user.email,
      password: user.password,
      first_name: user.firstName,
      last_name: user.lastName,
      role: 'DRIVER',
    },
    headers: { 'Content-Type': 'application/json' },
    timeout: 10_000,
  });
  return resp.ok();
}
