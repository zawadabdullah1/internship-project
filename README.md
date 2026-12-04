# LeadFlow

LeadFlow is organized as a small monorepo with separate `frontend/` and `backend/` folders. The React frontend demonstrates B2B lead generation, lead management, enrichment, and qualification using fictional sample data. The Node.js/Express backend provides MariaDB-backed lead CRUD, filtering, bulk updates, qualification, and simulated enrichment APIs. The frontend is not yet connected to those APIs.

## Requirements

- Node.js 22 or newer and npm.
- XAMPP MariaDB running locally on port 3306 for backend database operations.
- Docker Desktop only if using the optional frontend container deployment.

## Run the frontend

Open PowerShell and install the frontend dependencies:

```powershell
Set-Location C:\Users\asus\OneDrive\Desktop\project\frontend
npm ci
npm test
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`). Stop the development server with `Ctrl+C`.

To build or preview the production frontend, run these from `frontend/`:

```powershell
npm run build
npm run preview
```

## Run the backend

The backend uses Express, `mysql2`, and the local XAMPP MariaDB server. First create the `leadflow` database and a dedicated database user using the steps in [`backend/README.md`](backend/README.md). Then copy the example configuration from the project root:

```powershell
Set-Location C:\Users\asus\OneDrive\Desktop\project
Copy-Item backend\.env.example backend\.env
```

Edit `backend\.env` with the database credentials you configured. In a separate PowerShell terminal:

```powershell
Set-Location C:\Users\asus\OneDrive\Desktop\project\backend
npm ci
npm test
npm run db:migrate
npm run dev
```

The backend health endpoints are `http://localhost:3001/api/health` and `http://localhost:3001/api/health/database`. See [`backend/README.md`](backend/README.md) for all API routes.

## Included frontend features

- Dashboard with shared lead totals and charts.
- Find Leads with fictional sample records, simulated search, search history, filters, and CSV export.
- All Leads with add/edit/delete, filters, pagination, bulk updates, and CSV export.
- Lead Enrichment with simulated, fictional data and persistent shared lead updates.
- Lead Qualification with a transparent 100-point sample score and shared status updates.
- Responsive navigation and dashboard layout with bright and dark themes.

Lead records are stored in browser `localStorage` under `leadflow.allLeads.v1`; Find Leads search history uses `leadflow.searchHistory.v1`; the selected theme uses `leadflow.theme.v1`. The frontend is not yet connected to the backend for lead data.

## Folder structure

- `frontend/` — React, Vite, Tailwind CSS, frontend tests, and static Nginx container files.
- `backend/` — Node.js/Express API, MariaDB schema and connection pool, lead services, and backend tests.
- `docs/` — architecture, QA, deployment, demo, report outline, and screenshots.
- `compose.yaml` — optional static frontend container; it does not start the backend or database.

## Optional Docker deployment

The Docker image serves only the static Vite production build using Nginx and includes SPA route fallback for direct navigation and refreshes.

Install and start Docker Desktop first, then run from the project root:

```powershell
Set-Location C:\Users\asus\OneDrive\Desktop\project
docker compose config
docker compose up --build -d
docker compose ps
```

Visit `http://localhost:8080`. To stop the service:

```powershell
docker compose down
```

Docker was unavailable in the implementation environment, so the Docker build, health check, and browser deployment have **not** been executed here. Run the commands above to verify them on a machine with Docker Desktop. No production deployment is claimed.

## Configuration and secrets

The backend reads its local database settings from `backend/.env`; start from `backend/.env.example`. The frontend has no required environment variables. Never put database credentials in frontend `VITE_*` variables because Vite embeds those values into public browser assets.

## Project documentation

- [Backend setup](backend/README.md)
- [System architecture, data model, and API status](docs/architecture.md)
- [QA scope, automated tests, and manual checklist](docs/testing-and-qa.md)
- [Local and Docker deployment instructions](docs/deployment.md)
- [Project demonstration guide](docs/demo-guide.md)
- [Internship report outline](docs/internship-report-outline.md)
- [Demonstration screenshots](docs/screenshots/)

## Current project limitations

The backend has no authentication/authorization, CSV/XLSX imports, CSV export endpoint, or real external scraping/enrichment. The frontend still uses browser localStorage and is not connected to backend lead APIs. Database connectivity has not been verified using configured credentials. See the architecture and QA documents for detailed scope and next steps.
