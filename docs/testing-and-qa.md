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
9. Sign up a fresh user and confirm they see the pending status page and cannot access leads.
10. Approve the pending account as an administrator; confirm the user is notified in-app and gains access to the dashboard. Repeat with a rejection and confirm the rejected user can only see the decision notification.

## Known gaps

Email verification, password recovery, rate limiting, CSV/XLSX imports, server-side CSV export, audit history, and live external scraping/enrichment are not implemented. Find Leads and enrichment are simulations. The optional Compose setup still hosts only the static frontend.

## Execution record

Implementation environment: 2026-12-11.

- Frontend `npm test`: **passed**, 13 tests.
- Frontend `npm run build`: **passed**; Vite emits the existing React Router `"use client"` directive warning.
- Backend `npm test`: **passed**, 21 tests.
- Database migration: **applied** to the configured local MariaDB database. `/api/health/database` returned HTTP 200.
- Browser approval flow: a fresh signup remained pending and could not enter the workspace. An administrator approved it; the user then reached the dashboard, saw the persistent approval notification, and marked it read.
- Browser rejection flow: a second fresh signup was rejected by an administrator. On sign-in, it showed the rejection status and persistent notification. Its dashboard lead route remained gated, and its direct `GET /api/leads` request returned HTTP 403.
- Dashboard/admin data check: a temporary lead created through the UI appeared in that user's dashboard metrics and industry breakdown, and in the administrator's all-leads view with the correct account owner.
- Cleanup: all temporary E2E accounts, notifications, and the fixture lead were deleted; the admin user list confirmed they were gone.
- A stale Vite process initially served an outdated HMR module and caused a false `LeadsProvider` context error. Stopping that process and using the fresh server resolved it; no application code change was needed.
- The full manual checklist (including all lead-editing/bulk workflows), Docker deployment, and live external data integrations were **not** covered by this run. Find Leads and enrichment remain simulated as noted above.
