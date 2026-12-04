# Testing and Quality Assurance

## Automated coverage in this repository

Run the frontend suite from `frontend/` and the backend suite from `backend/`:

```powershell
Set-Location C:\Users\asus\OneDrive\Desktop\project\frontend
npm test
npm run build
Set-Location ..\backend
npm test
```

The Node built-in test suite covers:

- Qualification points, exact category boundaries, invalid email/website cases, and missing profile values.
- Mock search filters, result limits, source metadata, and zero-result behavior.
- Enrichment preserving existing fields, partial-to-complete enrichment, and status normalization.
- Shared-store duplicate checks, stable IDs, qualification persistence, and missing-record error behavior.
- CSV download helper, headers, quoted/escaped values, BOM, and spreadsheet formula-prefix neutralization.

These are frontend service/unit checks; they do not represent backend or browser end-to-end coverage.

Backend unit/API tests cover liveness, request validation, unique-conflict handling, qualification rules, and simulated enrichment. Database-dependent CRUD tests require a configured MariaDB database and are not yet run.

## Manual browser checklist

Run `npm run dev` from `frontend/`, then check:

1. `/dashboard`, `/find-leads`, `/all-leads`, `/enrichment`, and `/qualification` load from direct navigation and after refresh.
2. Mobile navigation opens/closes and desktop navigation collapses/expands.
3. Find Leads rejects an empty search, performs a simulated query, filters results, saves/repeats history, adds unique leads, and exports CSV.
4. All Leads creates, edits, searches, filters, sorts, paginates, bulk-updates, deletes with confirmation, exports, and retains changes after refresh.
5. Enrichment marks missing mock fields, shows progress, supports individual and bulk runs, and updates All Leads after refresh.
6. Qualification search/category/industry filters and score sorting work; requalification updates score/status in All Leads and Dashboard.
7. Verify small-screen pages have no document-level horizontal overflow; wide tables should scroll inside their own container.
8. Inspect the browser console and downloads for errors.

Run `npm run db:migrate` and `npm run dev` from `backend/` after configuring `backend/.env`, then check:

1. `GET http://localhost:3001/api/health` returns HTTP 200.
2. `GET http://localhost:3001/api/health/database` returns HTTP 200 only when the MariaDB credentials and database are configured correctly.
3. Use a configured MariaDB database to manually exercise create, list/filter, update, delete, bulk status, qualification, and enrichment endpoints.
4. An unconfigured or unavailable database returns HTTP 503 without exposing credentials.

## Requirements not testable in this repository

Authentication/authorization, CSV/XLSX file import, server-side CSV export, real external scraping/enrichment, and frontend-to-API integration remain unimplemented. Search and enrichment are simulations. The tests use a stubbed database for route-level checks; do not mark actual MariaDB persistence as passed until exercised with a configured database.

## Execution record

Execution in the implementation environment on 2026-12-04:

- Frontend `npm test` after moving the app into `frontend/`: **passed**, 12 tests, 0 failures.
- Frontend `npm ci` after the move: **blocked** because a pre-existing Vite process was holding the Windows Lightning CSS native module open (`EPERM` on unlink). Stop that older dev server and retry `npm ci` from `frontend/`.
- Frontend `npm install`: **completed** and restored dependencies; it reported cleanup warnings for the same locked native modules. The lockfile package versions remained unchanged.
- Frontend `npm run build`: **passed** with Vite 6.4.6. Route-level splitting kept the largest chunk below Vite's 500 kB advisory threshold. Rollup still warns that React Router's `"use client"` module directives are ignored in the client-side bundle.
- Backend dependency installation: **passed**; npm reported 0 vulnerabilities.
- Backend clean install (`npm ci`): **passed**, 78 packages audited, 0 vulnerabilities.
- Backend `npm test`: **passed**, 5 tests covering health, lead validation/conflict responses, qualification, and simulated enrichment.
- Frontend `npm ls --depth=0`: **passed**, all declared frontend dependencies are present.
- Frontend `npm audit`: **passed**, 0 vulnerabilities after upgrading React Router DOM to 7.18.7; backend dependency installation also reported 0 vulnerabilities.
- Backend HTTP smoke test: `/api/health` returned HTTP 200. `/api/health/database` returned the expected HTTP 503 because no private backend `.env` credentials or `leadflow` database have been configured yet.
- Frontend post-move preview: the built dashboard rendered in the browser, and `/`, `/dashboard`, `/all-leads`, `/enrichment`, `/qualification`, and `/find-leads` returned HTTP 200.
- Production preview smoke test before the folder move: **passed**; `/` and all seven app routes returned HTTP 200 after the router upgrade and code splitting. Nested routes served the SPA entry point. The frontend build and unit tests passed again after moving files.
- `docker compose config`: **not run**; the Docker command is not installed in this environment.
- Manual browser checks: all seven routes loaded after the router upgrade with no page/console errors; qualification at a 390 px viewport had no document-level overflow. Simulated search returned four Dhaka records and the CSV export action completed with its success toast. Adding a sample to All Leads and deleting it worked. A temporary lead persisted after refresh; enrichment advanced it from partial to full and appeared in All Leads; qualification saved a 60-point score and Pending status. Temporary QA records were removed afterward.
- Screenshots: five desktop/full-page screenshots and one mobile screenshot were captured under `docs/screenshots/`.
- Direct browser download event: **not verified**; the automated CSV helper test verifies Blob creation, filename assignment, and the download link click, but the integrated browser did not report a download event during this run.
- MySQL/MariaDB environment: the Windows `mysql` service is running MariaDB 10.4.32 and TCP port 3306 is reachable. Actual authenticated database connectivity remains **unverified** until credentials and the `leadflow` database are configured.
- A pre-existing Vite dev server still occupies port 5173 and was left running; stop it from its original terminal before starting the relocated frontend dev server or retrying `npm ci`.
- Full manual checklist: **partially executed**. Database CRUD, migrations, authentication, CSV/XLSX imports, backend cleaning, and real enrichment have not been tested end-to-end. See the limitation list above.
- Install note: `npm ci` reports that Recharts 2.15.4 is deprecated and that esbuild's install script is not covered by npm's install-script approval policy. The production build and automated tests nevertheless passed; do not treat this as an upgrade recommendation without checking compatibility.
