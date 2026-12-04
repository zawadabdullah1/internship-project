# LeadFlow Project Demonstration Guide

## Before presenting

1. Install Node.js 20.19+ or Node.js 22 LTS.
2. In PowerShell, run `cd C:\Users\asus\OneDrive\Desktop\project`.
3. Run `npm ci`, `npm test`, and `npm run build`.
4. Start with `npm run dev` and open the URL printed by Vite.
5. Use the fictional sample data and avoid entering real personal/contact information.
6. For a clean browser demonstration, clear this site's local storage from browser developer tools; this resets local changes and search history.

## Suggested 5-minute walkthrough

1. **Dashboard** — show live shared-lead counts and charts; explain sample fixture data.
2. **Find Leads** — search a sample industry/location and call out that results are simulated and no sites/APIs are contacted.
3. **All Leads** — add a fictional record, edit it, filter it, export a CSV, then delete the temporary record using the confirmation dialog.
4. **Lead Enrichment** — choose a pending profile, inspect Available/Missing fields, simulate enrichment, and show that values are labeled mock data.
5. **Lead Qualification** — inspect the five 20-point criteria, requalify a profile, and show its score/status in All Leads.
6. **Responsive design** — resize to a phone width; demonstrate navigation and table-local horizontal scrolling.
7. **Close honestly** — explain that backend APIs, authentication, SQL storage, XLSX import, and real enrichment are future work rather than implemented features.

## Screenshots

The following illustrative screenshots were captured from the production preview on 2026-12-04 using fictional sample data:

- [Dashboard overview](screenshots/dashboard.png) (desktop, full page).
- [Find Leads results](screenshots/find-leads.png) (desktop, simulated Dhaka search).
- [All Leads](screenshots/all-leads.png) (desktop).
- [Enrichment field review](screenshots/enrichment-review.png) (desktop modal).
- [Qualification scoring breakdown](screenshots/qualification-review.png) (desktop modal).
- [Qualification at mobile width](screenshots/mobile-qualification.png) (390 px viewport).

Capture replacements after material UI changes and ensure no personal/contact data is visible in any new screenshot.
