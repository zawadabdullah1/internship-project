# LeadFlow Project Demonstration Guide

## Before presenting

1. Install Node.js 22 or newer and start the XAMPP MariaDB service if showing backend health checks.
2. In one PowerShell terminal, run `Set-Location C:\Users\asus\OneDrive\Desktop\project\frontend`, then `npm ci`, `npm test`, and `npm run dev`.
3. If demonstrating the backend, create the `leadflow` database and user, copy `backend\.env.example` to `backend\.env`, and set the matching credentials.
4. In a second terminal, run `Set-Location C:\Users\asus\OneDrive\Desktop\project\backend`, then `npm ci`, `npm test`, and `npm run dev`.
5. Use fictional sample data and avoid entering real personal/contact information.
6. For a clean browser demonstration, clear this site's local storage from browser developer tools; this resets local changes, theme preference, and search history.

## Suggested 5-minute walkthrough

1. **Dashboard** — show live shared-lead counts and charts; explain sample fixture data.
2. **Find Leads** — search a sample industry/location and call out that results are simulated and no sites/APIs are contacted.
3. **All Leads** — add a fictional record, edit it, filter it, export a CSV, then delete the temporary record using the confirmation dialog.
4. **Lead Enrichment** — choose a pending profile, inspect Available/Missing fields, simulate enrichment, and show that values are labeled mock data.
5. **Lead Qualification** — inspect the five 20-point criteria, requalify a profile, and show its score/status in All Leads.
6. **Responsive design** — resize to a phone width; demonstrate navigation and table-local horizontal scrolling.
7. **Backend status** — show `/api/health` and `/api/health/database` if configured. Explain that lead CRUD APIs, authentication, lead tables/migrations, XLSX import, and real enrichment remain future work; the current frontend still uses localStorage.

## Screenshots

The following illustrative screenshots were captured from the production preview on 2026-12-04 using fictional sample data:

- [Dashboard overview](screenshots/dashboard.png) (desktop, full page).
- [Find Leads results](screenshots/find-leads.png) (desktop, simulated Dhaka search).
- [All Leads](screenshots/all-leads.png) (desktop).
- [Enrichment field review](screenshots/enrichment-review.png) (desktop modal).
- [Qualification scoring breakdown](screenshots/qualification-review.png) (desktop modal).
- [Qualification at mobile width](screenshots/mobile-qualification.png) (390 px viewport).

Capture replacements after material UI changes and ensure no personal/contact data is visible in any new screenshot.
