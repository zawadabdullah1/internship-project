# LeadFlow System Architecture

## Implemented architecture

This repository is a monorepo with distinct `frontend/` and `backend/` applications. The React frontend is built with Vite; `frontend/src/main.jsx` mounts `App` inside React Router's `BrowserRouter`. Its dashboard layout renders the shared sidebar, navbar, and nested route outlet. Frontend services contain mock operations and browser storage access; data files hold illustrative sample records.

The Node.js/Express backend is under `backend/`. It provides a MariaDB-backed leads API for CRUD, list filters, bulk updates, qualification, and simulated enrichment. The frontend lead workflows do not call it yet.

```text
project/
  frontend/
    React 18 + React Router 7 + Vite + Tailwind CSS
    lead search/enrichment/qualification demo services
    localStorage-backed lead store and search history
    Nginx static container files
  backend/
    Node.js + Express
    mysql2 connection pool -> local XAMPP MariaDB
    lead CRUD, filtering, bulk updates, qualification, simulated enrichment
    initial schema migration -> leads table and duplicate indexes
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

The initial MariaDB schema is defined in `backend/database/schema.sql` and applied with `npm run db:migrate` from `backend/`. The backend stores lead records in the `leads` table with normalized email, website, and business identity columns for duplicate protection. The React frontend's shared collection still remains in browser localStorage at `leadflow.allLeads.v1`; the frontend has not been switched to the API. Its records are JSON objects with fields such as:

| Field | Purpose |
| --- | --- |
| `id` | Stable frontend record identifier |
| `businessName`, `industry`, `location` | Business profile and filters |
| `email`, `phone`, `website`, `socialLinks` | Optional contact/profile information |
| `leadScore`, `status` | Qualification score and existing workflow status |
| `enrichmentStatus`, `enrichmentSource` | Demo enrichment state and source label |
| `description`, `source` | Profile description and discovery source |
| `dateAdded`, `lastUpdated` | ISO-like date strings |
| `hasEmail`, `hasPhone`, `hasWebsite`, `hasSocialMedia` | Convenience flags used by discovery UI |

Find Leads history is a separate JSON array in localStorage at `leadflow.searchHistory.v1`. The selected bright/dark appearance is stored at `leadflow.theme.v1`. These browser preferences and records are not shared between users, access-controlled, backed up, or suitable for production personal data.

## Scoring and duplicate handling

The mock qualification service awards 20 points each for valid email syntax, a valid HTTP(S)-style website hostname, complete profile (business name, industry, location, and description), a supported industry other than `Other`, and a non-empty phone field. It maps 80-100 to High Potential / Qualified, 50-79 to Medium Potential / Pending, and 0-49 to Low Potential / Unqualified.

The frontend store prevents duplicate creates using normalized email, website, or business name + industry + location. The backend migration adds unique indexes for these same identity checks so concurrent API creates are rejected by MariaDB.

## Implemented API endpoints

The backend currently provides:

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Confirms that the API process responds. |
| `GET` | `/api/health/database` | Runs `SELECT 1` using the configured MariaDB connection pool. |
| `GET` | `/api/leads` | Search, filter, sort, and paginate lead records. |
| `GET` | `/api/leads/stats` | Return dynamic counts for qualified, unqualified, and pending leads. |
| `GET` | `/api/leads/:id` | Read a lead profile. |
| `POST` | `/api/leads` | Create a lead with validation and duplicate-conflict handling. |
| `PATCH` | `/api/leads/:id` | Update a lead. |
| `DELETE` | `/api/leads/:id` | Delete a lead. |
| `POST` | `/api/leads/bulk-delete` | Delete selected leads. |
| `PATCH` | `/api/leads/bulk-status` | Update selected lead statuses. |
| `POST` | `/api/leads/:id/qualification` | Recalculate and persist one lead's score. |
| `POST` | `/api/leads/qualification/bulk` | Recalculate selected lead scores. |
| `POST` | `/api/leads/:id/enrichment` | Fill up to three missing fields with simulated `.example` values. |

The frontend still uses localStorage and its existing mock services, so it is not yet calling these backend endpoints. Authentication, authorization, imports, and CSV export endpoints are not implemented.

Suggested future REST surface:

| Method | Suggested path | Purpose |
| --- | --- | --- |
| `POST` | `/api/auth/login` | Authenticate a user after a user model and access controls are implemented. |
| `POST` | `/api/imports` | Upload and validate CSV/XLSX data. |
| `GET` | `/api/leads/export` | Export selected or filtered server-side records. |

Before public deployment, add authentication and authorization, rate limiting, audit history, and an API error contract; then connect the frontend to the backend.

## Deployment architecture

From `frontend/`, `npm run build` emits `frontend/dist/`. The frontend Dockerfile copies that output into an Nginx image; `frontend/nginx.conf` falls back to `index.html` for React Router routes. Root `compose.yaml` currently builds only the frontend. Run the backend locally from `backend/`; no backend container or API proxy is configured.
