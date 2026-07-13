# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: 08-forms.spec.ts >> Form Controls and EV Garage Management >> can edit an existing EV specs successfully
- Location: tests\08-forms.spec.ts:69:7

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByRole('button', { name: /Edit Profile/i })
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 10000ms
  - waiting for getByRole('button', { name: /Edit Profile/i })

```

```yaml
- banner:
  - button "Go to dashboard":
    - img
    - paragraph: Voltera
    - paragraph: EV Platform
  - text: Live
  - button "Toggle theme":
    - img
  - button "Notifications":
    - img
  - text: QT QA Tester
  - button "Sign out":
    - img
    - text: Sign out
- complementary:
  - navigation "Main navigation":
    - link "Dashboard":
      - /url: /dashboard
      - img
      - text: Dashboard
    - link "Explore Map":
      - /url: /explore
      - img
      - text: Explore Map
    - link "My Garage":
      - /url: /garage
      - img
      - text: My Garage
    - link "Trip History":
      - /url: /trips
      - img
      - text: Trip History
    - link "Charging History":
      - /url: /charging-history
      - img
      - text: Charging History
    - link "Charging Session":
      - /url: /charging-session
      - img
      - text: Charging Session
    - link "Wallet":
      - /url: /wallet
      - img
      - text: Wallet
    - link "Community":
      - /url: /community
      - img
      - text: Community
    - link "Notifications":
      - /url: /notifications
      - img
      - text: Notifications
    - link "Profile":
      - /url: /profile
      - img
      - text: Profile
    - link "Settings":
      - /url: /settings
      - img
      - text: Settings
  - text: QT
  - paragraph: QA Tester
  - paragraph: qa.1783937164227forms@voltera-test.in
- main:
  - paragraph: Fleet Management
  - heading "Fleet Garage" [level=1]
  - paragraph: Monitor battery health, range, and charging status across your vehicles.
  - button "Add EV":
    - img
    - text: Add EV
  - paragraph: "0"
  - paragraph: Vehicles
  - paragraph: "0"
  - paragraph: Charging
  - paragraph: "--"
  - paragraph: Avg Battery
  - paragraph: 0 km
  - paragraph: Total Range
  - button "Add a vehicle Connect your EV to start tracking":
    - img
    - paragraph: Add a vehicle
    - paragraph: Connect your EV to start tracking
  - paragraph: Quick Actions
  - button "Schedule Charge":
    - img
    - text: Schedule Charge
  - button "Vehicle Settings":
    - img
    - text: Vehicle Settings
  - button "Diagnostics":
    - img
    - text: Diagnostics
  - button "Analytics":
    - img
    - text: Analytics
```

# Test source

```ts
  1   | /**
  2   |  * 08-forms.spec.ts
  3   |  *
  4   |  * Tests:
  5   |  * - Dynamic form controls in the "Fleet Garage" tab
  6   |  * - Adding a new EV with spec specifications (Name, Model, Battery Capacity, range, connector type)
  7   |  * - Editing specs and updating telemetry
  8   |  * - Validating form inputs and error messages
  9   |  */
  10  | 
  11  | import { test, expect } from '@playwright/test';
  12  | import { launchApp, navigateToTab, screenshotPage } from '../helpers/app';
  13  | import { makeTestUser, registerViaAPI, loginViaUI } from '../helpers/auth';
  14  | 
  15  | test.describe('Form Controls and EV Garage Management', () => {
  16  |   let user: any;
  17  | 
  18  |   test.beforeEach(async ({ page }) => {
  19  |     user = makeTestUser('forms');
  20  |     const ok = await registerViaAPI(page, user);
  21  |     if (!ok) return test.skip();
  22  | 
  23  |     await launchApp(page);
  24  |     await loginViaUI(page, { email: user.email, password: user.password });
  25  |     await navigateToTab(page, 'garage');
  26  |   });
  27  | 
  28  |   test('can open "Add EV" form modal', async ({ page }) => {
  29  |     // Click "Add EV" button
  30  |     const addEvBtn = page.getByRole('button', { name: /Add EV/i });
  31  |     await expect(addEvBtn).toBeVisible();
  32  |     await addEvBtn.click();
  33  |     await page.waitForTimeout(500);
  34  | 
  35  |     // Modal should be visible
  36  |     await expect(page.getByText('New EV Registration')).toBeVisible();
  37  |     await screenshotPage(page, '08-add-ev-modal');
  38  |   });
  39  | 
  40  |   test('successfully registers a new EV via form submission', async ({ page }) => {
  41  |     const addEvBtn = page.getByRole('button', { name: /Add EV/i });
  42  |     await addEvBtn.click();
  43  |     await page.waitForTimeout(500);
  44  | 
  45  |     // Fill the inputs using relative selectors or labels
  46  |     // Name label maps to next sibling input or simple css
  47  |     await page.locator('label:has-text("Vehicle Name") + input').fill('My Nexon');
  48  |     await page.locator('label:has-text("Model") + input').fill('Tata Nexon EV Max');
  49  |     await page.locator('label:has-text("Battery Size") + input').fill('40.5');
  50  |     await page.locator('label:has-text("Estimated range") + input').fill('453');
  51  |     await page.locator('label:has-text("Efficiency") + input').fill('7.4');
  52  |     await page.locator('label:has-text("Connector Standard") + input').fill('CCS2');
  53  |     await page.locator('label:has-text("Peak Charging Speed") + input').fill('50');
  54  | 
  55  |     await screenshotPage(page, '08-filled-add-ev-form');
  56  | 
  57  |     // Click submit
  58  |     const submitBtn = page.getByRole('button', { name: /Register EV/i });
  59  |     await submitBtn.click();
  60  |     await page.waitForTimeout(800);
  61  | 
  62  |     // Modal should be closed
  63  |     await expect(page.getByText('New EV Registration')).not.toBeVisible();
  64  | 
  65  |     // Verify it is listed in the sidebar list
  66  |     await expect(page.getByText('My Nexon').first()).toBeVisible({ timeout: 5000 });
  67  |   });
  68  | 
  69  |   test('can edit an existing EV specs successfully', async ({ page }) => {
  70  |     // Click "Edit Profile" button to edit the first listed vehicle
  71  |     const editBtn = page.getByRole('button', { name: /Edit Profile/i });
> 72  |     await expect(editBtn).toBeVisible();
      |                           ^ Error: expect(locator).toBeVisible() failed
  73  |     await editBtn.click();
  74  |     await page.waitForTimeout(500);
  75  | 
  76  |     // Change battery capacity and peak speed
  77  |     const batteryInput = page.locator('label:has-text("Battery Size") + input');
  78  |     await batteryInput.fill('80.0');
  79  | 
  80  |     const submitBtn = page.getByRole('button', { name: /Update Telemetry/i });
  81  |     await submitBtn.click();
  82  |     await page.waitForTimeout(800);
  83  | 
  84  |     // Verify the specifications on the main specs grid updated to 80 kWh
  85  |     await expect(page.getByText('80 kWh').first()).toBeVisible({ timeout: 5000 });
  86  | 
  87  |     await screenshotPage(page, '08-updated-ev-telemetry');
  88  |   });
  89  | 
  90  |   test('closing form modal discards edits', async ({ page }) => {
  91  |     const editBtn = page.getByRole('button', { name: /Edit Profile/i });
  92  |     await editBtn.click();
  93  |     await page.waitForTimeout(500);
  94  | 
  95  |     // Change name in form
  96  |     const nameInput = page.locator('label:has-text("Vehicle Name") + input');
  97  |     await nameInput.fill('Discarded Name Change');
  98  | 
  99  |     // Click Cancel
  100 |     const cancelBtn = page.getByRole('button', { name: /Cancel/i }).first();
  101 |     await cancelBtn.click();
  102 |     await page.waitForTimeout(500);
  103 | 
  104 |     // Value should not be updated in the main UI
  105 |     await expect(page.getByText('Discarded Name Change')).not.toBeVisible();
  106 |   });
  107 | });
  108 | 
```