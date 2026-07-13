# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: 08-forms.spec.ts >> Form Controls and EV Garage Management >> closing form modal discards edits
- Location: tests\08-forms.spec.ts:90:7

# Error details

```
TimeoutError: locator.click: Timeout 15000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: /Edit Profile/i })

```

# Page snapshot

```yaml
- generic [ref=e3]:
  - banner [ref=e4]:
    - generic [ref=e5]:
      - button "Go to dashboard" [ref=e6] [cursor=pointer]:
        - img [ref=e8]
        - generic [ref=e10]:
          - paragraph [ref=e11]: Voltera
          - paragraph [ref=e12]: EV Platform
      - generic [ref=e13]:
        - generic [ref=e16]: Live
        - button "Toggle theme" [ref=e17] [cursor=pointer]:
          - img [ref=e18]
        - button "Notifications" [ref=e24] [cursor=pointer]:
          - img [ref=e25]
        - generic [ref=e28]:
          - generic [ref=e29]: QT
          - generic [ref=e31]: QA Tester
          - button "Sign out" [ref=e32] [cursor=pointer]:
            - img [ref=e33]
            - generic [ref=e36]: Sign out
  - generic [ref=e37]:
    - complementary [ref=e38]:
      - navigation "Main navigation" [ref=e39]:
        - link "Dashboard" [ref=e40] [cursor=pointer]:
          - /url: /dashboard
          - img [ref=e41]
          - generic [ref=e46]: Dashboard
        - link "Explore Map" [ref=e47] [cursor=pointer]:
          - /url: /explore
          - img [ref=e48]
          - generic [ref=e51]: Explore Map
        - link "My Garage" [active] [ref=e52] [cursor=pointer]:
          - /url: /garage
          - img [ref=e53]
          - generic [ref=e56]: My Garage
        - link "Trip History" [ref=e57] [cursor=pointer]:
          - /url: /trips
          - img [ref=e58]
          - generic [ref=e62]: Trip History
        - link "Charging History" [ref=e63] [cursor=pointer]:
          - /url: /charging-history
          - img [ref=e64]
          - generic [ref=e68]: Charging History
        - link "Charging Session" [ref=e69] [cursor=pointer]:
          - /url: /charging-session
          - img [ref=e70]
          - generic [ref=e74]: Charging Session
        - link "Wallet" [ref=e75] [cursor=pointer]:
          - /url: /wallet
          - img [ref=e76]
          - generic [ref=e80]: Wallet
        - link "Community" [ref=e81] [cursor=pointer]:
          - /url: /community
          - img [ref=e82]
          - generic [ref=e86]: Community
        - link "Notifications" [ref=e87] [cursor=pointer]:
          - /url: /notifications
          - img [ref=e88]
          - generic [ref=e91]: Notifications
        - link "Profile" [ref=e92] [cursor=pointer]:
          - /url: /profile
          - img [ref=e93]
          - generic [ref=e96]: Profile
        - link "Settings" [ref=e97] [cursor=pointer]:
          - /url: /settings
          - img [ref=e98]
          - generic [ref=e101]: Settings
      - generic [ref=e103]:
        - generic [ref=e104]: QT
        - generic [ref=e105]:
          - paragraph [ref=e106]: QA Tester
          - paragraph [ref=e107]: qa.1783937178386forms@voltera-test.in
    - main [ref=e108]:
      - generic [ref=e109]:
        - generic [ref=e110]:
          - generic [ref=e111]:
            - paragraph [ref=e112]: Fleet Management
            - heading "Fleet Garage" [level=1] [ref=e113]
            - paragraph [ref=e114]: Monitor battery health, range, and charging status across your vehicles.
          - button "Add EV" [ref=e115] [cursor=pointer]:
            - img [ref=e116]
            - text: Add EV
        - generic [ref=e117]:
          - generic [ref=e118]:
            - paragraph [ref=e119]: "0"
            - paragraph [ref=e120]: Vehicles
          - generic [ref=e121]:
            - paragraph [ref=e122]: "0"
            - paragraph [ref=e123]: Charging
          - generic [ref=e124]:
            - paragraph [ref=e125]: "--"
            - paragraph [ref=e126]: Avg Battery
          - generic [ref=e127]:
            - paragraph [ref=e128]: 0 km
            - paragraph [ref=e129]: Total Range
        - button "Add a vehicle Connect your EV to start tracking" [ref=e131] [cursor=pointer]:
          - img [ref=e133]
          - generic [ref=e134]:
            - paragraph [ref=e135]: Add a vehicle
            - paragraph [ref=e136]: Connect your EV to start tracking
        - generic [ref=e137]:
          - paragraph [ref=e138]: Quick Actions
          - generic [ref=e139]:
            - button "Schedule Charge" [ref=e140] [cursor=pointer]:
              - img [ref=e141]
              - generic [ref=e143]: Schedule Charge
            - button "Vehicle Settings" [ref=e144] [cursor=pointer]:
              - img [ref=e145]
              - generic [ref=e148]: Vehicle Settings
            - button "Diagnostics" [ref=e149] [cursor=pointer]:
              - img [ref=e150]
              - generic [ref=e153]: Diagnostics
            - button "Analytics" [ref=e154] [cursor=pointer]:
              - img [ref=e155]
              - generic [ref=e157]: Analytics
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
  72  |     await expect(editBtn).toBeVisible();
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
> 92  |     await editBtn.click();
      |                   ^ TimeoutError: locator.click: Timeout 15000ms exceeded.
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