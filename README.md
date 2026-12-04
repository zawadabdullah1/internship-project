# LeadFlow Frontend

LeadFlow is a frontend-only demonstration of a B2B lead generation, lead management, enrichment, and qualification workspace. All business records are fictional sample data. Discovery, enrichment, and qualification are local simulations; this project does not scrape websites or call a backend.

## Requirements

- Node.js 20.19+ (or a current Node.js 22 LTS release)
- npm
- Docker Desktop only if using the optional container deployment

## Windows quick start

Open PowerShell in the project directory:

```powershell
cd C:\Users\asus\OneDrive\Desktop\project
npm ci
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`). Stop the development server with `Ctrl+C`.

## Tests and production build

```powershell
npm test
npm run build
```

The test suite uses Node's built-in test runner and does not require installing a test framework. To preview the generated production bundle locally:

```powershell
npm run preview
```

Vite prints the preview URL in the terminal.

## Included frontend features

- Dashboard with shared lead totals and charts.
- Find Leads with fictional sample records, simulated search, search history, filters, and CSV export.
- All Leads with add/edit/delete, filters, pagination, bulk updates, and CSV export.
- Lead Enrichment with simulated, fictional data and persistent shared lead updates.
- Lead Qualification with a transparent 100-point sample score and shared status updates.
- Responsive navigation and dashboard layout with bright and dark themes.

Lead records are stored in browser `localStorage` under `leadflow.allLeads.v1`; Find Leads search history uses `leadflow.searchHistory.v1`; the selected theme uses `leadflow.theme.v1`. This is local demo storage, not a server database or a secure multi-user store. Clearing browser site data removes these preferences and records.

## Optional Docker deployment

The Docker image serves the static Vite production build using Nginx and includes SPA route fallback for direct navigation and refreshes.

Install and start Docker Desktop first, then in PowerShell:

```powershell
cd C:\Users\asus\OneDrive\Desktop\project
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

There are currently no frontend environment variables or secrets. `.env.example` records this explicitly. Do not put credentials in `VITE_*` variables: Vite embeds those values into public browser assets. A future backend should keep secrets server-side and provide an authenticated API.

## Project documentation

- [System architecture, data model, and API status](docs/architecture.md)
- [QA scope, automated tests, and manual checklist](docs/testing-and-qa.md)
- [Local and Docker deployment instructions](docs/deployment.md)
- [Project demonstration guide](docs/demo-guide.md)
- [Internship report outline](docs/internship-report-outline.md)
- [Demonstration screenshots](docs/screenshots/)

## Current project limitations

No Python/backend service, authentication, server database, migrations, REST API, Excel import, or real external enrichment/search exists in this repository. Those requirements cannot be tested or deployed until their implementation and configuration are added. See the architecture and QA documents for detailed scope and recommended next steps.
