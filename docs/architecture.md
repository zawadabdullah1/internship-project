# LeadFlow System Architecture

## Implemented architecture

This repository is a single-page React frontend built with Vite. `src/main.jsx` mounts `App` inside React Router's `BrowserRouter`. The dashboard layout renders the shared sidebar, navbar, and nested route outlet. Page components compose feature UI; services contain mock operations and browser storage access; data files hold illustrative sample records.

```text
Browser
  React 18 + React Router 7 (declarative APIs)
    DashboardLayout
      Dashboard / Find Leads / All Leads / Enrichment / Qualification
      Activity Logs / Settings (placeholder pages)
    Feature components
    Service modules
      leadSearchService -> fictional in-memory records
      leadEnrichmentService -> generated fictional example values
      leadQualificationService -> deterministic five-rule score
      leadStore -> localStorage-backed shared browser state
      searchHistory -> localStorage-backed search history
      DashboardLayout -> persistent bright/dark theme preference
    Nginx (optional container) -> static dist/ and SPA fallback
```

## Technologies

- React 18 and JSX
- Vite 6
- React Router DOM 7
- Tailwind CSS 4 through `@tailwindcss/vite`
- Lucide React icons
- Recharts
- Node built-in `node:test` and `node:assert`
- Optional Docker multi-stage build and Nginx static hosting

Exact dependency versions and ranges are recorded in `package.json` and `package-lock.json`.

## Lead data design

There is no SQL/NoSQL database or migration system in this project. The shared lead collection is stored in browser localStorage at `leadflow.allLeads.v1`. Its records are JSON objects with fields such as:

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

## API endpoints

There are **no implemented HTTP API endpoints**. Find, enrich, qualify, and persistence calls execute in the browser against fixture data/localStorage. The frontend therefore cannot verify backend authentication, authorization, request validation, database consistency, or API failure behavior.

Suggested future REST surface (design suggestion only; not implemented):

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

`npm run build` emits a static `dist/` folder. The optional `Dockerfile` copies that output into an Nginx image; `nginx.conf` falls back to `index.html` for React Router routes. No API proxy or backend service is configured.
