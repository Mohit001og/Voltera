# Voltera E2E Test Report

> Generated: **2026-07-13 15:09:09 UTC**
> Suite duration: **306.3s** · Status: ✅ PASSED

## Summary

| Metric | Value |
|--------|-------|
| ✅ Passed | 64 |
| ❌ Failed | 0 |
| ⏭ Skipped | 0 |
| 📊 Total | 64 |
| 🎯 Pass Rate | 100% |
| ⏱ Duration | 306.3s |

## 🔴 Critical Issues

> No critical issues detected. Core auth and dashboard flows are working.
## 🟠 Major Issues

> No major issues detected.
## 🟡 Minor Issues

> No minor issues detected.

## ⚡ Performance Issues

| Test | File | Duration |
|------|------|----------|
| mobile bottom navigation transitions tabs correctly | `05-responsive.spec.ts` | 12.62s |
| tablet viewport hides mobile navigation and displays desktop sidebar | `05-responsive.spec.ts` | 10.49s |

## 📋 Full Test Results

| # | Test | File | Status | Duration |
|---|------|------|--------|----------|
| 1 | landing page loads with HTTP 200 | `01-smoke.spec.ts` | ✅ passed | 7.27s |
| 2 | landing page shows Voltera branding | `01-smoke.spec.ts` | ✅ passed | 3.12s |
| 3 | landing page has Enter Platform button | `01-smoke.spec.ts` | ✅ passed | 2.57s |
| 4 | clicking Enter Platform launches the app | `01-smoke.spec.ts` | ✅ passed | 3.58s |
| 5 | page title is set | `01-smoke.spec.ts` | ✅ passed | 2.31s |
| 6 | no broken images on landing page | `01-smoke.spec.ts` | ✅ passed | 2.74s |
| 7 | no unhandled network 5xx errors on load | `01-smoke.spec.ts` | ✅ passed | 2.75s |
| 8 | app is accessible via ngrok URL (no 403) | `01-smoke.spec.ts` | ✅ passed | 3.52s |
| 9 | shows registration form when Create one is clicked | `02-auth.spec.ts` | ✅ passed | 1.66s |
| 10 | registration form has all required fields | `02-auth.spec.ts` | ✅ passed | 2.88s |
| 11 | shows validation errors on empty submission | `02-auth.spec.ts` | ✅ passed | 2.90s |
| 12 | shows error when passwords do not match | `02-auth.spec.ts` | ✅ passed | 2.96s |
| 13 | shows error for invalid email format | `02-auth.spec.ts` | ✅ passed | 3.15s |
| 14 | shows error for password shorter than 8 characters | `02-auth.spec.ts` | ✅ passed | 2.90s |
| 15 | successful registration shows email verification screen | `02-auth.spec.ts` | ✅ passed | 2.40s |
| 16 | shows login form by default | `02-auth.spec.ts` | ✅ passed | 2.32s |
| 17 | shows validation errors on empty login submission | `02-auth.spec.ts` | ✅ passed | 1.52s |
| 18 | shows error on wrong password | `02-auth.spec.ts` | ✅ passed | 2.73s |
| 19 | successful login → authenticated app shell is shown | `02-auth.spec.ts` | ✅ passed | 4.26s |
| 20 | can switch between login and register views | `02-auth.spec.ts` | ✅ passed | 1.90s |
| 21 | logout button is visible when authenticated | `02-auth.spec.ts` | ✅ passed | 3.04s |
| 22 | logout redirects back to auth pages | `02-auth.spec.ts` | ✅ passed | 2.24s |
| 23 | password visibility toggle works on login form | `02-auth.spec.ts` | ✅ passed | 1.96s |
| 24 | dashboard shows guest hero when not authenticated | `03-dashboard.spec.ts` | ✅ passed | 1.91s |
| 25 | dashboard has Sign in CTA when not authenticated | `03-dashboard.spec.ts` | ✅ passed | 1.91s |
| 26 | shows VOLTERA branding in AppShell header | `03-dashboard.spec.ts` | ✅ passed | 3.56s |
| 27 | shows all 6 nav tabs in sidebar (desktop) | `03-dashboard.spec.ts` | ✅ passed | 2.61s |
| 28 | overview tab shows welcome onboarding card | `03-dashboard.spec.ts` | ✅ passed | 7.27s |
| 29 | dashboard does NOT show fabricated battery percentages | `03-dashboard.spec.ts` | ✅ passed | 3.13s |
| 30 | dashboard does NOT show fabricated trip data | `03-dashboard.spec.ts` | ✅ passed | 3.95s |
| 31 | logout button appears in header when authenticated | `03-dashboard.spec.ts` | ✅ passed | 2.45s |
| 32 | overview renders without JS errors | `03-dashboard.spec.ts` | ✅ passed | 4.68s |
| 33 | app shows loading indicator while restoring session | `03-dashboard.spec.ts` | ✅ passed | 3.21s |
| 34 | navigate through all main sidebar tabs and take screenshots | `04-navigation.spec.ts` | ✅ passed | 9.88s |
| 35 | crawl all links on the current page to detect broken hrefs | `04-navigation.spec.ts` | ✅ passed | 3.66s |
| 36 | ensure no network requests return 4xx or 5xx errors during tab transitions | `04-navigation.spec.ts` | ✅ passed | 7.62s |
| 37 | mobile viewport hides desktop sidebar and shows mobile bottom navigation | `05-responsive.spec.ts` | ✅ passed | 3.91s |
| 38 | mobile bottom navigation transitions tabs correctly | `05-responsive.spec.ts` | ✅ passed | 5.21s |
| 39 | tablet viewport hides mobile navigation and displays desktop sidebar | `05-responsive.spec.ts` | ✅ passed | 4.76s |
| 40 | Leaflet map container loads successfully | `06-map.spec.ts` | ✅ passed | 5.06s |
| 41 | filtering / searching stations via map search bar works | `06-map.spec.ts` | ✅ passed | 4.23s |
| 42 | clicking a station displays selected station detail overlay at the bottom | `06-map.spec.ts` | ✅ passed | 5.68s |
| 43 | displays detailed station name, partner badge, and telemetry online status | `07-station.spec.ts` | ✅ passed | 6.83s |
| 44 | interactive calculator handles value changes | `07-station.spec.ts` | ✅ passed | 7.68s |
| 45 | displays community trust score and community reviews | `07-station.spec.ts` | ✅ passed | 7.92s |
| 46 | back button returns to live map exploration view | `07-station.spec.ts` | ✅ passed | 9.15s |
| 47 | can open "Add EV" form modal | `08-forms.spec.ts` | ✅ passed | 7.59s |
| 48 | successfully registers a new EV via form submission | `08-forms.spec.ts` | ✅ passed | 7.48s |
| 49 | can edit an existing EV specs successfully | `08-forms.spec.ts` | ✅ passed | 6.96s |
| 50 | closing form modal discards edits | `08-forms.spec.ts` | ✅ passed | 5.04s |
| 51 | explore page shows retry banner when search stations API returns 500 | `09-apifailures.spec.ts` | ✅ passed | 7.68s |
| 52 | garage page stays responsive when vehicles list API returns 500 | `09-apifailures.spec.ts` | ✅ passed | 4.65s |
| 53 | dashboard handles pricing policy API failure gracefully | `09-apifailures.spec.ts` | ✅ passed | 4.44s |
| 54 | landing page accessibility scan | `10-accessibility.spec.ts` | ✅ passed | 8.93s |
| 55 | authenticated overview dashboard accessibility scan | `10-accessibility.spec.ts` | ✅ passed | 5.11s |
| 56 | explore page accessibility scan | `10-accessibility.spec.ts` | ✅ passed | 5.85s |
| 57 | measure landing page load and paint timings | `11-performance.spec.ts` | ✅ passed | 3.02s |
| 58 | measure tab switching response times | `11-performance.spec.ts` | ✅ passed | 5.36s |
| 59 | mobile viewport hides desktop sidebar and shows mobile bottom navigation | `05-responsive.spec.ts` | ✅ passed | 5.39s |
| 60 | mobile bottom navigation transitions tabs correctly | `05-responsive.spec.ts` | ✅ passed | 12.62s |
| 61 | tablet viewport hides mobile navigation and displays desktop sidebar | `05-responsive.spec.ts` | ✅ passed | 10.49s |
| 62 | mobile viewport hides desktop sidebar and shows mobile bottom navigation | `05-responsive.spec.ts` | ✅ passed | 5.28s |
| 63 | mobile bottom navigation transitions tabs correctly | `05-responsive.spec.ts` | ✅ passed | 6.19s |
| 64 | tablet viewport hides mobile navigation and displays desktop sidebar | `05-responsive.spec.ts` | ✅ passed | 5.72s |

## 📸 Screenshots

Screenshots are saved in `playwright-report/screenshots/` and embedded in the HTML report.
Open `playwright-report/index.html` in a browser for the interactive report.

---
*Report generated by Voltera E2E Playwright Suite · 2026-07-13 15:09:09 UTC*