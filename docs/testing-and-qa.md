# Testing and Quality Assurance

## Automated coverage

Run the frontend suite and production build from `frontend/`, then the API suite from `backend/`:

```powershell
Set-Location C:\Users\asus\OneDrive\Desktop\project\frontend
npm test
npm run build
Set-Location ..\backend
npm test
```

Frontend tests cover credentialed API requests/error handling, CSV escaping and formula neutralization, simulated search/enrichment, and qualification scoring. Backend tests cover health responses, registration validation and password hashing, login errors, HttpOnly sessions/logout, origin rejection, unauthenticated route protection, account-scoped lead reads, lead validation/duplicate conflicts, qualification, and simulated enrichment.

The backend tests use stubbed database responses. They do not prove that the configured MariaDB accepts credentials or that migrations and persistent CRUD work against the real database.

## Manual end-to-end checklist

Configure MariaDB and `backend/.env` using [`../backend/README.md`](../backend/README.md). Run `npm run db:migrate`, start the backend, then start the frontend from a second terminal. Test:

1. `/signup` rejects short/mismatched passwords and creates an account with a valid password.
2. A duplicate email is rejected; `/login` accepts the correct password and rejects an incorrect one.
3. Refreshing while signed in restores the session; `/logout` signs out; protected dashboard URLs redirect signed-out visitors to `/login`.
4. Create two accounts. Leads created by one account must not appear or be editable/deletable by the other.
5. Add a lead manually and from Find Leads; edit, filter, qualify, enrich, delete, bulk-update, and export it; refresh and verify persisted changes.
6. Confirm Dashboard charts and totals use the current account's records.
7. Test responsive layout, inspect the browser console, and check CSV output.
8. Verify `/api/health` and `/api/health/database`; the latter must be HTTP 200 with correctly configured database credentials.

## Known gaps

Email verification, password recovery, rate limiting, CSV/XLSX imports, server-side CSV export, audit history, and live external scraping/enrichment are not implemented. Find Leads and enrichment are simulations. The optional Compose setup still hosts only the static frontend.

## Execution record

Implementation environment: 2026-12-04.

- Frontend `npm test`: **passed**, 13 tests.
- Frontend `npm run build`: **passed** after auth/API and dashboard changes; Vite emits the existing React Router `"use client"` directive warning.
- Backend `npm test`: **passed**, 13 tests including auth/session and owner-scoping checks.
- Browser check: `/signup` and `/login` render; opening `/dashboard` while signed out redirects to `/login`. The preview could not reach `http://127.0.0.1:3001/api/auth/me` because the backend was not running, so account creation and authenticated browser workflows were not verified.
- Database operations and `npm run db:migrate`: **not verified**; no local `backend/.env` credentials or configured `leadflow` database were available.
- The SQL schema parser check found three migration statements (`users`, `sessions`, `leads`); this does not replace applying the migration to MariaDB.
- Docker configuration: **not verified**; Docker is not installed in the environment.
- Existing screenshots under `screenshots/` predate authentication and should be recaptured for a final presentation.

Do not report database integration, live account creation, Docker deployment, or real enrichment as passed until those checks have actually been completed.
