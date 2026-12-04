# Deployment and Clean Setup

## Requirements

- Node.js 22 or newer and npm.
- XAMPP MariaDB for authenticated backend operations and persistent leads.
- Docker Desktop only for the optional static frontend container.

## Clean frontend setup on Windows

From PowerShell:

```powershell
Set-Location C:\Users\asus\OneDrive\Desktop\project\frontend
npm ci
npm test
npm run build
npm run dev
```

Open the URL Vite prints, normally `http://localhost:5173`. Create an account at `/signup` after the backend and database are running. Lead data is stored in MariaDB; the browser retains only theme and per-account search-history preferences.

To serve the production bundle locally, run from `frontend/`:

```powershell
npm run preview
```

## Clean backend setup on Windows

Ensure the XAMPP MariaDB service is running on port 3306. Create a `leadflow` database and a dedicated database user using the steps in [`../backend/README.md`](../backend/README.md). Then copy the environment template from the project root:

```powershell
Set-Location C:\Users\asus\OneDrive\Desktop\project
Copy-Item backend\.env.example backend\.env
```

Edit `backend\.env` with the database credentials you configured. In another PowerShell terminal:

```powershell
Set-Location C:\Users\asus\OneDrive\Desktop\project\backend
npm ci
npm test
npm run db:migrate
npm run dev
```

Run the migration after creating the database and configuring `backend\.env`. Check `http://localhost:3001/api/health` for API liveness and `http://localhost:3001/api/health/database` for a MariaDB `SELECT 1` connectivity check. Lead API routes are documented in [`../backend/README.md`](../backend/README.md).

## Environment configuration and secrets

Backend settings belong in the ignored `backend/.env`, based on `backend/.env.example`. The API URL defaults to the current browser host on port 3001. Copy `frontend/.env.example` to `frontend/.env.local` only to override that public API URL. Never add database credentials to `frontend/.env` or `VITE_*` variables; compiled frontend values are public. `FRONTEND_ORIGIN` in `backend/.env` must include the exact frontend origin (a comma-separated allowlist is supported).

## Docker Compose static hosting

Install and start Docker Desktop, then run from the project root:

```powershell
Set-Location C:\Users\asus\OneDrive\Desktop\project
docker compose config
docker compose up --build -d
docker compose ps
```

Visit `http://localhost:8080`. Validate the service and SPA fallback by refreshing a nested route such as `http://localhost:8080/all-leads`. Stop the container with:

```powershell
docker compose down
```

Compose builds only the static React app through Nginx. It does not start the backend or MariaDB. Docker configuration has not been executed in this environment; verify it on a Docker-enabled machine before relying on it.

## Production considerations

For real deployment, use HTTPS, host the API separately, configure secure cookie/CORS origins, add email verification, password recovery, rate limiting, audit history, tested backups, and production database migrations. Authentication is implemented for local demonstration but has not had an independent security review. Do not treat simulated discovery/enrichment as real external data.
