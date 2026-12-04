# Testing and Quality Assurance

## Automated coverage in this repository

Run from PowerShell in the project folder:

```powershell
npm test
npm run build
```

The Node built-in test suite covers:

- Qualification points, exact category boundaries, invalid email/website cases, and missing profile values.
- Mock search filters, result limits, source metadata, and zero-result behavior.
- Enrichment preserving existing fields, partial-to-complete enrichment, and status normalization.
- Shared-store duplicate checks, stable IDs, qualification persistence, and missing-record error behavior.
- CSV download helper, headers, quoted/escaped values, BOM, and spreadsheet formula-prefix neutralization.

These are frontend service/unit checks; they do not represent backend or browser end-to-end coverage.

## Manual browser checklist

Run `npm run dev`, then check:

1. `/dashboard`, `/find-leads`, `/all-leads`, `/enrichment`, and `/qualification` load from direct navigation and after refresh.
2. Mobile navigation opens/closes and desktop navigation collapses/expands.
3. Find Leads rejects an empty search, performs a simulated query, filters results, saves/repeats history, adds unique leads, and exports CSV.
4. All Leads creates, edits, searches, filters, sorts, paginates, bulk-updates, deletes with confirmation, exports, and retains changes after refresh.
5. Enrichment marks missing mock fields, shows progress, supports individual and bulk runs, and updates All Leads after refresh.
6. Qualification search/category/industry filters and score sorting work; requalification updates score/status in All Leads and Dashboard.
7. Verify small-screen pages have no document-level horizontal overflow; wide tables should scroll inside their own container.
8. Inspect the browser console and downloads for errors.

## Requirements not testable in this repository

The repository currently contains no backend service or tests for authentication, REST APIs, database operations/migrations, Excel/XLSX import, backend data cleaning, server-side duplicate constraints, or real external enrichment. Search and enrichment are deliberately local simulations. Do not mark those items as passed until the corresponding backend exists and has integration tests.

## Execution record

Execution in the implementation environment on 2026-12-04:

- `npm test`: **passed**, 12 tests, 0 failures.
- `npm ci`: **passed** from the lockfile after stopping the preview server.
- `npm run build`: **passed** with Vite 6.4.6. Route-level splitting reduced the largest emitted chunk below Vite's 500 kB advisory threshold. Rollup still warns that React Router's `"use client"` module directives are ignored in this client-side Vite bundle.
- `npm ls --depth=0`: **passed**, all declared top-level dependencies are present.
- `npm audit`: **passed**, 0 vulnerabilities.
- `npm audit`: **passed**, 0 vulnerabilities after upgrading React Router DOM to 7.18.7.
- Production preview smoke test: **passed**; `/` and all seven app routes returned HTTP 200 after the router upgrade and code splitting. Nested routes served the SPA entry point.
- `docker compose config`: **not run**; the Docker command is not installed in this environment.
- Manual browser checks: all seven routes loaded after the router upgrade with no page/console errors; qualification at a 390 px viewport had no document-level overflow. Simulated search returned four Dhaka records and the CSV export action completed with its success toast. Adding a sample to All Leads and deleting it worked. A temporary lead persisted after refresh; enrichment advanced it from partial to full and appeared in All Leads; qualification saved a 60-point score and Pending status. Temporary QA records were removed afterward.
- Screenshots: five desktop/full-page screenshots and one mobile screenshot were captured under `docs/screenshots/`.
- Direct browser download event: **not verified**; the automated CSV helper test verifies Blob creation, filename assignment, and the download link click, but the integrated browser did not report a download event during this run.
- Full manual checklist: **partially executed**. Authentication, API/database operations, CSV/XLSX imports, backend cleaning, and real enrichment cannot be tested because the corresponding backend features do not exist. See the limitation list above.
- Install note: `npm ci` reports that Recharts 2.15.4 is deprecated and that esbuild's install script is not covered by npm's install-script approval policy. The production build and automated tests nevertheless passed; do not treat this as an upgrade recommendation without checking compatibility.
