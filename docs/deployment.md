# Deployment and Clean Setup

## Clean local setup on Windows

Use Node.js 20.19+ or Node.js 22 LTS and npm. From PowerShell:

```powershell
cd C:\Users\asus\OneDrive\Desktop\project
npm ci
npm test
npm run build
npm run dev
```

Open the URL Vite prints. `npm ci` installs the exact dependency tree from `package-lock.json`; it does not create a backend or a database.

To serve the production bundle locally:

```powershell
npm run preview
```

## Environment configuration

No Vite environment variables are currently read by application code. `.env.example` documents that no values are required. Do not add credentials to client-side `VITE_*` variables; compiled frontend values are public.

## Docker Compose static hosting

Install and start Docker Desktop, then:

```powershell
cd C:\Users\asus\OneDrive\Desktop\project
docker compose config
docker compose up --build -d
docker compose ps
```

Visit `http://localhost:8080`. Validate the service and SPA fallback by refreshing a nested route such as `http://localhost:8080/all-leads`. Stop the container with:

```powershell
docker compose down
```

The Docker image serves only the static React app through Nginx. Compose does not create a backend, database, migrations, or authentication service. The Docker configuration was prepared but not executed because Docker CLI/Desktop was unavailable during this work; verify it on a Docker-enabled machine before relying on it.

## Production considerations

For a real deployment, use HTTPS, host the API separately, implement authentication and server-side authorization, add a real database/migrations and backups, and configure CORS and API routing deliberately. Do not use this localStorage demo as a multi-user CRM or store sensitive lead data in it.
