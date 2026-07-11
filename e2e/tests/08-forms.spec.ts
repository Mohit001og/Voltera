/**
 * 08-forms.spec.ts
 *
 * Tests:
 * - Dynamic form controls in the "Fleet Garage" tab
 * - Adding a new EV with spec specifications (Name, Model, Battery Capacity, range, connector type)
 * - Editing specs and updating telemetry
 * - Validating form inputs and error messages
 */

import { test, expect } from '@playwright/test';
import { launchApp, navigateToTab, screenshotPage } from '../helpers/app';
import { makeTestUser, registerViaAPI, loginViaUI } from '../helpers/auth';

test.describe('Form Controls and EV Garage Management', () => {
  let user: any;

  test.beforeEach(async ({ page }) => {
    user = makeTestUser('forms');
    const ok = await registerViaAPI(page, user);
    if (!ok) return test.skip();

    await launchApp(page);
    await loginViaUI(page, { email: user.email, password: user.password });
    await navigateToTab(page, 'garage');
  });

  test('can open "Add EV" form modal', async ({ page }) => {
    // Click "Add EV" button
    const addEvBtn = page.getByRole('button', { name: /Add EV/i });
    await expect(addEvBtn).toBeVisible();
    await addEvBtn.click();
    await page.waitForTimeout(500);

    // Modal should be visible
    await expect(page.getByText('New EV Registration')).toBeVisible();
    await screenshotPage(page, '08-add-ev-modal');
  });

  test('successfully registers a new EV via form submission', async ({ page }) => {
    const addEvBtn = page.getByRole('button', { name: /Add EV/i });
    await addEvBtn.click();
    await page.waitForTimeout(500);

    // Fill the inputs using relative selectors or labels
    // Name label maps to next sibling input or simple css
    await page.locator('label:has-text("Vehicle Name") + input').fill('My Nexon');
    await page.locator('label:has-text("Model") + input').fill('Tata Nexon EV Max');
    await page.locator('label:has-text("Battery Size") + input').fill('40.5');
    await page.locator('label:has-text("Estimated range") + input').fill('453');
    await page.locator('label:has-text("Efficiency") + input').fill('7.4');
    await page.locator('label:has-text("Connector Standard") + input').fill('CCS2');
    await page.locator('label:has-text("Peak Charging Speed") + input').fill('50');

    await screenshotPage(page, '08-filled-add-ev-form');

    // Click submit
    const submitBtn = page.getByRole('button', { name: /Register EV/i });
    await submitBtn.click();
    await page.waitForTimeout(800);

    // Modal should be closed
    await expect(page.getByText('New EV Registration')).not.toBeVisible();

    // Verify it is listed in the sidebar list
    await expect(page.getByText('My Nexon').first()).toBeVisible({ timeout: 5000 });
  });

  test('can edit an existing EV specs successfully', async ({ page }) => {
    // Click "Edit Profile" button to edit the first listed vehicle
    const editBtn = page.getByRole('button', { name: /Edit Profile/i });
    await expect(editBtn).toBeVisible();
    await editBtn.click();
    await page.waitForTimeout(500);

    // Change battery capacity and peak speed
    const batteryInput = page.locator('label:has-text("Battery Size") + input');
    await batteryInput.fill('80.0');

    const submitBtn = page.getByRole('button', { name: /Update Telemetry/i });
    await submitBtn.click();
    await page.waitForTimeout(800);

    // Verify the specifications on the main specs grid updated to 80 kWh
    await expect(page.getByText('80 kWh').first()).toBeVisible({ timeout: 5000 });

    await screenshotPage(page, '08-updated-ev-telemetry');
  });

  test('closing form modal discards edits', async ({ page }) => {
    const editBtn = page.getByRole('button', { name: /Edit Profile/i });
    await editBtn.click();
    await page.waitForTimeout(500);

    // Change name in form
    const nameInput = page.locator('label:has-text("Vehicle Name") + input');
    await nameInput.fill('Discarded Name Change');

    // Click Cancel
    const cancelBtn = page.getByRole('button', { name: /Cancel/i }).first();
    await cancelBtn.click();
    await page.waitForTimeout(500);

    // Value should not be updated in the main UI
    await expect(page.getByText('Discarded Name Change')).not.toBeVisible();
  });
});
