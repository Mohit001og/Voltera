# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: 02-auth.spec.ts >> Authentication >> Registration >> registration form has all required fields
- Location: tests\02-auth.spec.ts:35:9

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: locator('#login-email, #reg-email, #nav-overview, .leaflet-container, #logout-button').first()
Expected: visible
Timeout: 25000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 25000ms
  - waiting for locator('#login-email, #reg-email, #nav-overview, .leaflet-container, #logout-button').first()

```

# Test source

```ts
  20  |   profile:   '#nav-profile',
  21  | } as const;
  22  | 
  23  | export type TabName = keyof typeof TAB_IDS;
  24  | 
  25  | // ─── App launch ───────────────────────────────────────────────────────────────
  26  | 
  27  | const MOCK_STATIONS = [
  28  |   {
  29  |     id: 'st-1',
  30  |     name: 'Tata Power EZ Charge - MG Road Metro Station',
  31  |     address: 'Mahatma Gandhi Rd, Ashok Nagar',
  32  |     city: 'Bengaluru',
  33  |     state: 'KA',
  34  |     postal_code: '560001',
  35  |     country: 'India',
  36  |     latitude: 12.9756,
  37  |     longitude: 77.6068,
  38  |     status: 'AVAILABLE',
  39  |     is_public: true,
  40  |     access_hours: '24/7 Access',
  41  |     distance_meters: 420,
  42  |     network: 'Tata Power EZ Charge',
  43  |     rating: 4.4,
  44  |     charging_speed_kw: 60,
  45  |     price_per_kwh: 18.0,
  46  |     amenities: ['Restrooms', 'Food Court', 'Metro Access'],
  47  |     reliability_score: 94,
  48  |     plug_count: 4,
  49  |     reviews_count: 34,
  50  |     connector_types: ['CCS2', 'Type 2'],
  51  |   },
  52  |   {
  53  |     id: 'st-2',
  54  |     name: 'Zeon Plaza - Salem Highway NH-544',
  55  |     address: 'Hotel HMR Rest Yard, Salem-Coimbatore Highway',
  56  |     city: 'Salem',
  57  |     state: 'TN',
  58  |     postal_code: '636005',
  59  |     country: 'India',
  60  |     latitude: 11.6644,
  61  |     longitude: 78.1452,
  62  |     status: 'AVAILABLE',
  63  |     is_public: true,
  64  |     access_hours: '24/7 Access',
  65  |     distance_meters: 345000,
  66  |     network: 'Zeon Charging',
  67  |     rating: 4.8,
  68  |     charging_speed_kw: 150,
  69  |     price_per_kwh: 24.0,
  70  |     amenities: ['Restrooms', 'Dhaba Food', 'Coffee Shop', 'EV Lounge'],
  71  |     reliability_score: 98,
  72  |     plug_count: 2,
  73  |     reviews_count: 89,
  74  |     connector_types: ['CCS2'],
  75  |   }
  76  | ];
  77  | 
  78  | /**
  79  |  * Navigates to the landing page and clicks "Enter Platform".
  80  |  * Waits for the app to be in a stable state (auth guard resolved).
  81  |  */
  82  | export async function launchApp(page: Page) {
  83  |   // Globally mock search API to avoid AsEWKB SQLite errors during E2E navigation
  84  |   await page.route(/\/api\/v1\/stations\/search/, async (route) => {
  85  |     await route.fulfill({
  86  |       status: 200,
  87  |       contentType: 'application/json',
  88  |       body: JSON.stringify(MOCK_STATIONS),
  89  |     });
  90  |   });
  91  | 
  92  |   // Mock individual station telemetry details endpoint
  93  |   await page.route(/\/api\/v1\/stations\/[^\/]+$/, async (route) => {
  94  |     const url = route.request().url();
  95  |     const id = url.split('/').pop() || 'st-1';
  96  |     const station = MOCK_STATIONS.find(s => s.id === id) || MOCK_STATIONS[0];
  97  |     await route.fulfill({
  98  |       status: 200,
  99  |       contentType: 'application/json',
  100 |       body: JSON.stringify(station),
  101 |     });
  102 |   });
  103 | 
  104 |   await page.goto('/', { waitUntil: 'domcontentloaded' });
  105 | 
  106 |   // The landing page shows "Enter Platform" button.
  107 |   // Wait for it with a longer timeout in case the page is still hydrating.
  108 |   const launchBtn = page.getByRole('button', { name: /Enter Platform/i });
  109 | 
  110 |   try {
  111 |     await launchBtn.waitFor({ state: 'visible', timeout: 15_000 });
  112 |     await launchBtn.click();
  113 |   } catch {
  114 |     // If landing page is not shown (e.g. already launched via localStorage),
  115 |     // continue — the app is already past the landing page.
  116 |   }
  117 | 
  118 |   // Wait for auth guard to resolve (either AuthPages or AppShell is visible)
  119 |   const targetLocator = page.locator('#login-email, #reg-email, #nav-overview, .leaflet-container, #logout-button').first();
> 120 |   await expect(targetLocator).toBeVisible({ timeout: 25_000 });
      |                               ^ Error: expect(locator).toBeVisible() failed
  121 | }
  122 | 
  123 | // ─── Tab navigation ───────────────────────────────────────────────────────────
  124 | 
  125 | /**
  126 |  * Clicks a sidebar nav tab by its ID. Waits for the tab content to appear.
  127 |  * Uses the desktop sidebar (visible at lg breakpoint, width >= 1024).
  128 |  */
  129 | export async function navigateToTab(page: Page, tab: TabName) {
  130 |   const selector = TAB_IDS[tab];
  131 |   await page.locator(selector).click();
  132 |   // Give the tab pane time to render
  133 |   await page.waitForTimeout(600);
  134 | }
  135 | 
  136 | // ─── Console error collector ──────────────────────────────────────────────────
  137 | 
  138 | export type ConsoleMessage = { type: string; text: string; url: string };
  139 | 
  140 | export function collectConsoleErrors(page: Page): ConsoleMessage[] {
  141 |   const errors: ConsoleMessage[] = [];
  142 |   page.on('console', (msg) => {
  143 |     if (msg.type() === 'error') {
  144 |       errors.push({
  145 |         type: msg.type(),
  146 |         text: msg.text(),
  147 |         url: page.url(),
  148 |       });
  149 |     }
  150 |   });
  151 |   return errors;
  152 | }
  153 | 
  154 | // ─── Network failure collector ────────────────────────────────────────────────
  155 | 
  156 | export type NetworkFailure = { url: string; status: number; method: string };
  157 | 
  158 | export function collectNetworkFailures(page: Page): NetworkFailure[] {
  159 |   const failures: NetworkFailure[] = [];
  160 |   page.on('response', (resp) => {
  161 |     if (resp.status() >= 400 && resp.status() !== 401) {
  162 |       failures.push({
  163 |         url: resp.url(),
  164 |         status: resp.status(),
  165 |         method: resp.request().method(),
  166 |       });
  167 |     }
  168 |   });
  169 |   return failures;
  170 | }
  171 | 
  172 | // ─── Page load timing ────────────────────────────────────────────────────────
  173 | 
  174 | export async function measurePageLoad(page: Page, url: string): Promise<number> {
  175 |   const start = Date.now();
  176 |   await page.goto(url, { waitUntil: 'networkidle' });
  177 |   return Date.now() - start;
  178 | }
  179 | 
  180 | // ─── Screenshot helper ────────────────────────────────────────────────────────
  181 | 
  182 | export async function screenshotPage(page: Page, name: string) {
  183 |   await page.screenshot({
  184 |     path: `playwright-report/screenshots/${name}.png`,
  185 |     fullPage: true,
  186 |   });
  187 | }
  188 | 
  189 | // ─── Wait for app shell ───────────────────────────────────────────────────────
  190 | 
  191 | /** Waits until the AppShell (authenticated layout) is visible */
  192 | export async function waitForAppShell(page: Page) {
  193 |   await expect(page.locator('#nav-overview')).toBeVisible({ timeout: 15_000 });
  194 | }
  195 | 
  196 | /** Waits until the AuthPages (login / register layout) is visible */
  197 | export async function waitForAuthPage(page: Page) {
  198 |   await expect(
  199 |     page.getByText(/Welcome back|Create your account/i)
  200 |   ).toBeVisible({ timeout: 15_000 });
  201 | }
  202 | 
```