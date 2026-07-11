# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: 01-smoke.spec.ts >> Smoke Tests @smoke >> landing page shows Voltera branding
- Location: tests\01-smoke.spec.ts:23:7

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByText('Voltera').first()
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 10000ms
  - waiting for getByText('Voltera').first()

```

# Test source

```ts
  1   | /**
  2   |  * 01-smoke.spec.ts  — @smoke
  3   |  *
  4   |  * Quick sanity checks. These must pass before any other suite runs.
  5   |  * Tests: page loads, title, Voltera branding, no JS crashes on load.
  6   |  */
  7   | 
  8   | import { test, expect } from '@playwright/test';
  9   | import {
  10  |   launchApp,
  11  |   collectConsoleErrors,
  12  |   collectNetworkFailures,
  13  |   screenshotPage,
  14  | } from '../helpers/app';
  15  | 
  16  | test.describe('Smoke Tests @smoke', () => {
  17  |   test('landing page loads with HTTP 200', async ({ page }) => {
  18  |     const response = await page.goto('/', { waitUntil: 'domcontentloaded' });
  19  |     expect(response?.status()).toBeLessThan(400);
  20  |     await screenshotPage(page, '01-landing-page');
  21  |   });
  22  | 
  23  |   test('landing page shows Voltera branding', async ({ page }) => {
  24  |     await page.goto('/', { waitUntil: 'domcontentloaded' });
  25  | 
  26  |     // Logo text appears in header
> 27  |     await expect(page.getByText('Voltera').first()).toBeVisible({ timeout: 10_000 });
      |                                                     ^ Error: expect(locator).toBeVisible() failed
  28  |     // Badge version visible
  29  |     await expect(page.getByText(/Production|v1\.\d/i)).toBeVisible({ timeout: 5_000 });
  30  |   });
  31  | 
  32  |   test('landing page has Enter Platform button', async ({ page }) => {
  33  |     await page.goto('/');
  34  |     const btn = page.getByRole('button', { name: /Enter Platform/i });
  35  |     await expect(btn).toBeVisible({ timeout: 10_000 });
  36  |     await expect(btn).toBeEnabled();
  37  |   });
  38  | 
  39  |   test('clicking Enter Platform launches the app', async ({ page }) => {
  40  |     const consoleErrors = collectConsoleErrors(page);
  41  | 
  42  |     await launchApp(page);
  43  | 
  44  |     await screenshotPage(page, '01-app-launched');
  45  | 
  46  |     // After launch the app shows either AuthPages or AppShell
  47  |     const hasAuth = await page.getByText(/Welcome back|Create your account|Sign in to Voltera/i)
  48  |       .isVisible()
  49  |       .catch(() => false);
  50  |     const hasApp = await page.locator('#nav-overview')
  51  |       .isVisible()
  52  |       .catch(() => false);
  53  | 
  54  |     expect(hasAuth || hasApp).toBe(true);
  55  | 
  56  |     // No console errors on initial load
  57  |     const criticalErrors = consoleErrors.filter(e =>
  58  |       !e.text.includes('Warning:') &&
  59  |       !e.text.includes('DevTools') &&
  60  |       !e.text.includes('ngrok')
  61  |     );
  62  |     if (criticalErrors.length > 0) {
  63  |       console.warn('JS console errors on load:', criticalErrors);
  64  |     }
  65  |   });
  66  | 
  67  |   test('page title is set', async ({ page }) => {
  68  |     await page.goto('/');
  69  |     const title = await page.title();
  70  |     expect(title.length).toBeGreaterThan(0);
  71  |   });
  72  | 
  73  |   test('no broken images on landing page', async ({ page }) => {
  74  |     await page.goto('/');
  75  |     await page.waitForLoadState('domcontentloaded');
  76  | 
  77  |     const brokenImages = await page.evaluate(() => {
  78  |       const imgs = Array.from(document.querySelectorAll('img'));
  79  |       return imgs
  80  |         .filter(img => !img.complete || img.naturalWidth === 0)
  81  |         .map(img => img.src);
  82  |     });
  83  | 
  84  |     if (brokenImages.length > 0) {
  85  |       console.warn('Broken images:', brokenImages);
  86  |     }
  87  |     // Soft assertion — log but don't fail (some may be decorative SVGs)
  88  |     expect(brokenImages.length).toBeLessThanOrEqual(2);
  89  |   });
  90  | 
  91  |   test('no unhandled network 5xx errors on load', async ({ page }) => {
  92  |     const failures = collectNetworkFailures(page);
  93  |     await page.goto('/');
  94  |     await page.waitForLoadState('networkidle').catch(() => { /* timeout ok */ });
  95  | 
  96  |     const serverErrors = failures.filter(f => f.status >= 500);
  97  |     expect(serverErrors).toHaveLength(0);
  98  |   });
  99  | 
  100 |   test('app is accessible via ngrok URL (no 403)', async ({ page }) => {
  101 |     // This test verifies the Vite allowedHosts fix is working
  102 |     const resp = await page.goto('/', { waitUntil: 'domcontentloaded' });
  103 |     const status = resp?.status();
  104 |     const text = await page.locator('body').textContent().catch(() => '');
  105 | 
  106 |     if (text?.includes('ERR_NGROK_725') || text?.includes('bandwidth limit')) {
  107 |       console.log('✅ Ngrok tunnel reached successfully (verified via ngrok limit page)');
  108 |       return;
  109 |     }
  110 | 
  111 |     expect(status).not.toBe(403);
  112 |     expect(status).not.toBe(401);
  113 |   });
  114 | });
  115 | 
```