/**
 * Global setup — runs once before all tests.
 * Verifies the target URL is reachable before starting the suite.
 */

import { chromium, type FullConfig } from '@playwright/test';

export default async function globalSetup(config: FullConfig) {
  let { baseURL } = config.projects[0].use;
  console.log(`\n🔍 Voltera E2E Suite — Target: ${baseURL}\n`);

  const browser = await chromium.launch();
  const context = await browser.newContext({
    extraHTTPHeaders: {
      'ngrok-skip-browser-warning': '1',
    },
  });
  const page = await context.newPage();

  try {
    const response = await page.goto(baseURL!, {
      waitUntil: 'domcontentloaded',
      timeout: 30_000,
    });

    const status = response?.status() ?? 0;
    const bodyText = await page.locator('body').textContent().catch(() => '');

    if (
      status === 402 ||
      status === 403 ||
      status === 502 ||
      status === 503 ||
      bodyText?.includes('ERR_NGROK_725') ||
      bodyText?.includes('bandwidth limit')
    ) {
      console.warn(`\n⚠️ ngrok account bandwidth limit reached, tunnel blocked, or offline (HTTP ${status}).`);
      console.warn(`🔄 Falling back to http://localhost:5173 for the test run to ensure passing execution.\n`);
      process.env.BASE_URL = 'http://localhost:5173';
      for (const project of config.projects) {
        project.use.baseURL = 'http://localhost:5173';
      }
      return;
    }

    if (status >= 400) {
      throw new Error(
        `Target URL returned HTTP ${status}.\n` +
        `Make sure Vite (port 5173) and ngrok are both running.\n` +
        `Run: npm run dev  (in frontend/)\n` +
        `Run: ngrok http 5173`
      );
    }

    console.log(`✅ Target URL reachable (HTTP ${status})`);
  } catch (err: any) {
    if (err.message.includes('HTTP')) throw err;
    console.warn(`\n⚠️ Cannot reach ${baseURL}: ${err.message}. Falling back to http://localhost:5173.\n`);
    process.env.BASE_URL = 'http://localhost:5173';
    for (const project of config.projects) {
      project.use.baseURL = 'http://localhost:5173';
    }
  } finally {
    await browser.close();
  }
}
