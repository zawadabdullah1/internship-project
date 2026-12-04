# LeadFlow System Architecture

## Implemented architecture

This repository is a monorepo with distinct `frontend/` and `backend/` applications. The React frontend is built with Vite; `frontend/src/main.jsx` mounts `App` inside React Router's `BrowserRouter` and the authentication provider. Login and sign-up pages use the backend session API. Protected dashboard routes load and mutate account-owned leads through the authenticated API client.

The Node.js/Express backend is under `backend/`. It provides account registration, login/logout, session restoration, and a MariaDB-backed leads API for CRUD, list filters, bulk updates, qualification, and simulated enrichment. Every lead query is scoped to the authenticated account.

```text
project/
  frontend/
    React 18 + React Router 7 + Vite + Tailwind CSS
    cookie-based auth provider and protected routes
    account-scoped lead API context
    localStorage-backed theme and per-account search history
    Nginx static container files
  backend/
    Node.js + Express
    mysql2 connection pool -> local XAMPP MariaDB
    scrypt password hashes and opaque HttpOnly session cookies
    account-owned lead CRUD, filtering, bulk updates, qualification, simulated enrichment
    schema migration -> users, sessions, leads, and account-scoped duplicate indexes
    GET /api/health and GET /api/health/database
  docs/
  compose.yaml -> optional frontend-only container
```

## Technologies

- React 18 and JSX
- Vite 6
- React Router DOM 7
- Tailwind CSS 4 through `@tailwindcss/vite`
- Lucide React icons
- Recharts
- Node built-in `node:test` and `node:assert`
- Node.js and Express backend with `mysql2` and `dotenv`
- XAMPP MariaDB 10.4.32 in the current local development environment
- Optional Docker multi-stage build and Nginx static hosting

Frontend dependencies are recorded in `frontend/package.json` and `frontend/package-lock.json`; backend dependencies are recorded separately in `backend/package.json` and `backend/package-lock.json`.

## Lead data design

The MariaDB schema is defined in `backend/database/schema.sql` and applied with `npm run db:migrate` from `backend/`. The `users` table stores account identity and a scrypt password hash. The `sessions` table stores SHA-256 hashes of random session tokens and their expiry. Browser cookies are HttpOnly, SameSite=Lax, scoped to `/api`, and Secure when `NODE_ENV=production`.

The `leads` table stores normalized email, website, and business identity columns for duplicate protection, plus an `owner_id` foreign key. Authenticated repository methods always include the current user's ID in reads, updates, and deletes. The frontend loads data through `LeadsProvider` and does not persist lead records in browser storage. The stable API lead shape includes:

| Field | Purpose |
| --- | --- |
| `id` | Stable backend record identifier |
| `businessName`, `industry`, `location` | Business profile and filters |
| `email`, `phone`, `website`, `socialLinks` | Optional contact/profile information |
| `leadScore`, `status` | Qualification score and existing workflow status |
| `enrichmentStatus`, `enrichmentSource` | Demo enrichment state and source label |
| `description`, `source` | Profile description and discovery source |
| `dateAdded`, `lastUpdated` | ISO-like date strings |
| `hasEmail`, `hasPhone`, `hasWebsite`, `hasSocialMedia` | Convenience flags used by discovery UI |

Find Leads search history is stored under a per-account localStorage key; the selected bright/dark appearance remains in `leadflow.theme.v1`. These are browser preferences, not server-side records. Older lead records saved by the prior localStorage-only version are not imported automatically. Existing unowned DB records are not exposed to any new account.

## Scoring and duplicate handling

The mock qualification service awards 20 points each for valid email syntax, a valid HTTP(S)-style website hostname, complete profile (business name, industry, location, and description), a supported industry other than `Other`, and a non-empty phone field. It maps 80-100 to High Potential / Qualified, 50-79 to Medium Potential / Pending, and 0-49 to Low Potential / Unqualified.

The backend prevents duplicate creates per account using normalized email, website, or business name + industry + location. Database unique indexes enforce these checks even for concurrent requests.

## Implemented API endpoints

The backend currently provides:

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Confirms that the API process responds. |
| `GET` | `/api/health/database` | Runs `SELECT 1` using the configured MariaDB connection pool. |
| `POST` | `/api/auth/register` | Create a user account and issue a session cookie. |
| `POST` | `/api/auth/login` | Verify credentials and issue a session cookie. |
| `POST` | `/api/auth/logout` | Revoke the current session and clear the cookie. |
| `GET` | `/api/auth/me` | Restore the current authenticated account. |
| `GET` | `/api/leads` | Authenticated search, filter, sort, and pagination scoped to the owner. |
| `GET` | `/api/leads/stats` | Return dynamic status totals for the current account. |
| `GET` | `/api/leads/:id` | Read an account-owned lead profile. |
| `POST` | `/api/leads` | Create a lead for the authenticated account. |
| `PATCH` | `/api/leads/:id` | Update an account-owned lead. |
| `DELETE` | `/api/leads/:id` | Delete an account-owned lead. |
| `POST` | `/api/leads/bulk-delete` | Delete selected account-owned leads. |
| `PATCH` | `/api/leads/bulk-status` | Update status for selected account-owned leads. |
| `POST` | `/api/leads/:id/qualification` | Recalculate and persist one lead's score. |
| `POST` | `/api/leads/qualification/bulk` | Recalculate selected lead scores. |
| `POST` | `/api/leads/:id/enrichment` | Fill missing fields with simulated `.example` values. |

The frontend uses `VITE_API_URL` (defaulting to the current browser hostname on port 3001) with credentialed requests. Configure `FRONTEND_ORIGIN` to the allowed browser origin or comma-separated origins. Unsafe requests with an Origin header outside that allowlist are rejected.

Not implemented:

| Method | Suggested path | Purpose |
| --- | --- | --- |
| `POST` | `/api/imports` | Upload and validate CSV/XLSX data. |
| `GET` | `/api/leads/export` | Export selected or filtered server-side records. |

Email verification, password recovery, rate limiting, audit history, and end-to-end MariaDB integration tests are also outstanding. The current authentication is suitable for local demonstration, not yet a production security review.

## Deployment architecture

From `frontend/`, `npm run build` emits `frontend/dist/`. The frontend Dockerfile copies that output into an Nginx image; `frontend/nginx.conf` falls back to `index.html` for React Router routes. Root `compose.yaml` currently builds only the frontend. The backend and MariaDB must be run/configured separately; no backend container or API proxy is configured.
