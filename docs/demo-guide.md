# LeadFlow Project Demonstration Guide

## Before presenting

1. Install Node.js 22 or newer and start the XAMPP MariaDB service.
2. Create the `leadflow` database and local DB user, copy `backend\.env.example` to `backend\.env`, and enter the matching credentials.
3. In a PowerShell terminal, run `Set-Location C:\Users\asus\OneDrive\Desktop\project\backend`, then `npm ci`, `npm test`, `npm run db:migrate`, and `npm run dev`.
4. In another terminal, run `Set-Location C:\Users\asus\OneDrive\Desktop\project\frontend`, then `npm ci`, `npm test`, and `npm run dev`.
5. Open `http://localhost:5173/signup`, create an account with a password of at least 12 characters, then sign out and sign back in to demonstrate session handling.
6. Use fictional sample data and avoid entering real personal/contact information.
7. Lead data persists in MariaDB. Browser local storage contains only theme/search-history preferences; clearing it does not delete database leads.

## Suggested 5-minute walkthrough

1. **Account flow** — create an account, sign out, sign back in, and show that protected pages redirect to login when signed out.
2. **Dashboard** — show account-specific totals and charts; a new account starts with no saved leads.
3. **Find Leads** — search a sample industry/location and call out that results are simulated and no sites/APIs are contacted; add selected results to the account.
4. **All Leads** — add/edit/filter/export/delete a fictional record, then refresh to demonstrate database persistence.
5. **Lead Enrichment** — choose a profile, inspect available/missing fields, simulate enrichment, and show the mock-data notice.
6. **Lead Qualification** — requalify a profile and show the score/status update in the account's All Leads data.
7. **Account isolation** — optionally create a second account and show it does not see the first account's leads.
8. **Responsive design** — resize to a phone width; demonstrate navigation and table-local horizontal scrolling.
9. **Backend status** — show `/api/health` and `/api/health/database`. Database-backed registration and CRUD require the configured MariaDB credentials and completed migration.

## Screenshots

The following illustrative screenshots were captured from the production preview on 2026-12-04 using fictional sample data. They predate account authentication and should be recaptured for a final account-flow presentation:

- [Dashboard overview](screenshots/dashboard.png) (desktop, full page).
- [Find Leads results](screenshots/find-leads.png) (desktop, simulated Dhaka search).
- [All Leads](screenshots/all-leads.png) (desktop).
- [Enrichment field review](screenshots/enrichment-review.png) (desktop modal).
- [Qualification scoring breakdown](screenshots/qualification-review.png) (desktop modal).
- [Qualification at mobile width](screenshots/mobile-qualification.png) (390 px viewport).

Capture replacements after material UI changes and ensure no personal/contact data is visible in any new screenshot.
