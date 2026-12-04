# LeadFlow System Architecture

## Implemented architecture

This repository is a monorepo with distinct `frontend/` and `backend/` applications. The React frontend is built with Vite; `frontend/src/main.jsx` mounts `App` inside React Router's `BrowserRouter`. Its dashboard layout renders the shared sidebar, navbar, and nested route outlet. Frontend services contain mock operations and browser storage access; data files hold illustrative sample records.

The Node.js/Express backend is under `backend/`. It currently exposes API liveness and MariaDB connectivity checks. The frontend lead workflows do not call it yet.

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

There is not yet a lead SQL schema or migration system. The backend health check can verify a configured MariaDB connection, but the shared lead collection remains in browser localStorage at `leadflow.allLeads.v1`. Its records are JSON objects with fields such as:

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

The lead store prevents duplicate creates using normalized email, normalized website (trailing slashes removed), or fallback business name + industry + location. These are client-side demo checks, not concurrency-safe database constraints.

## Implemented API endpoints

The backend currently provides only these health checks:

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Confirms that the API process responds. |
| `GET` | `/api/health/database` | Runs `SELECT 1` using the configured MariaDB connection pool. |

Find, enrich, qualify, and lead persistence calls still execute in the browser against fixture data/localStorage. There are no implemented lead CRUD endpoints, authentication, authorization, or database migrations.

Suggested future lead REST surface (not implemented):

| Method | Suggested path | Purpose |
| --- | --- | --- |
| `GET` | `/api/leads` | Search/filter/paginate authorized leads |
| `POST` | `/api/leads` | Create/import a lead |
| `GET` | `/api/leads/{id}` | Read a lead profile |
| `PATCH` | `/api/leads/{id}` | Update a lead |
| `DELETE` | `/api/leads/{id}` | Delete a lead |
| `POST` | `/api/leads/{id}/enrichment` | Request authorized enrichment |
| `POST` | `/api/leads/{id}/qualification` | Recalculate qualification |
| `POST` | `/api/imports` | Upload and validate CSV/XLSX data |

A future implementation should define authentication, authorization, rate limits, validation schemas, audit history, and error response contracts before wiring these paths into the UI.

## Deployment architecture

From `frontend/`, `npm run build` emits `frontend/dist/`. The frontend Dockerfile copies that output into an Nginx image; `frontend/nginx.conf` falls back to `index.html` for React Router routes. Root `compose.yaml` currently builds only the frontend. Run the backend locally from `backend/`; no backend container or API proxy is configured.
