# LeadFlow

LeadFlow is organized as a small monorepo with separate `frontend/` and `backend/` folders. New sign-ups wait for administrator approval, with the decision delivered as an in-app notification. Regular users manage their own leads; administrators can manage accounts and leads across accounts. Find Leads and enrichment remain clearly labeled simulations; no external scraping is performed.

## System diagrams

### Application architecture

```mermaid
flowchart LR
    user["User"]

    subgraph browser["Browser - React and Vite"]
        pages["Pages and React Router"]
        auth["AuthProvider and protected routes"]
        leads["LeadsProvider"]
        apiClient["API client - credentialed HTTP"]
        localPrefs["localStorage - theme and search history"]

        pages --> auth
        pages --> leads
        auth --> apiClient
        leads --> apiClient
        pages --> localPrefs
    end

    subgraph backend["Node.js and Express API"]
        origin["CORS and trusted-origin checks"]
        authRoutes["Authentication routes"]
        sessionAuth["Session authentication"]
        leadRoutes["Lead routes"]
        services["Lead repository and scoring services"]
        enrichment["Simulated enrichment service"]

        origin --> authRoutes
        origin --> sessionAuth
        sessionAuth --> leadRoutes
        leadRoutes --> services
        leadRoutes --> enrichment
    end

    database[("MariaDB")]

    user --> pages
    apiClient -->|"JSON requests and HttpOnly cookie"| origin
    authRoutes --> database
    sessionAuth --> database
    services --> database
```

### Entity relationship diagram

```mermaid
erDiagram
    USERS {
        CHAR36 id PK
        VARCHAR80 name
        VARCHAR254 email UK
        VARCHAR255 password_hash
        ENUM role
        ENUM account_status
        TIMESTAMP created_at
        TIMESTAMP updated_at
    }

    SESSIONS {
        CHAR64 token_hash PK
        CHAR36 user_id FK
        DATETIME expires_at
        TIMESTAMP created_at
    }

    NOTIFICATIONS {
        CHAR36 id PK
        CHAR36 user_id FK
        VARCHAR120 title
        VARCHAR500 message
        DATETIME read_at
        TIMESTAMP created_at
    }

    LEADS {
        VARCHAR64 id PK
        CHAR36 owner_id FK "nullable for legacy unassigned records"
        VARCHAR200 business_name
        VARCHAR200 business_name_normalized
        VARCHAR120 industry
        VARCHAR120 industry_normalized
        VARCHAR320 email
        VARCHAR320 email_normalized
        VARCHAR80 phone
        VARCHAR512 website
        VARCHAR512 website_normalized
        VARCHAR255 location
        VARCHAR255 location_normalized
        TEXT description
        TINYINT lead_score
        VARCHAR24 status
        VARCHAR32 enrichment_status
        VARCHAR120 enrichment_source
        VARCHAR120 source
        JSON social_links
        DATE date_added
        DATE last_updated
    }

    USERS ||--o{ SESSIONS : owns
    USERS ||--o{ LEADS : owns
    USERS ||--o{ NOTIFICATIONS : receives
```

### UML sequence diagram: sign in and request leads

```mermaid
sequenceDiagram
    actor User
    participant Browser as React frontend
    participant API as Express API
    participant DB as MariaDB

    User->>Browser: Submit email and password
    Browser->>API: POST /api/auth/login
    API->>DB: Find user by email
    DB-->>API: User record and password hash
    API->>API: Verify password and create session token
    API->>DB: Store SHA-256 hash of session token
    API-->>Browser: Set HttpOnly cookie and return user profile
    Browser->>API: GET /api/leads with session cookie
    API->>DB: Validate session and query leads for owner_id
    DB-->>API: Leads belonging to signed-in user
    API-->>Browser: Return lead data
    Browser-->>User: Render account dashboard
```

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

Open `http://localhost:5173/signup` to request an account or `http://localhost:5173/login` to sign in. New accounts can view their approval status while waiting; an administrator decision appears in-app. Use one hostname consistently for the frontend and API; the backend defaults allow Vite at `localhost:5173` and the existing preview at `127.0.0.1:4174`. Stop the development server with `Ctrl+C`.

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

The API uses an HttpOnly session cookie. Passwords are hashed by the backend. Pending and rejected accounts cannot access lead routes; regular users are limited to their own leads, while administrators can access all leads. New sign-ups require an admin decision. Email delivery, email verification, and password recovery are not configured.

## Included frontend features

- Dashboard with account-specific lead totals and charts.
- Find Leads with fictional sample records, simulated search, search history, filters, and CSV export.
- All Leads with add/edit/delete, filters, pagination, bulk updates, and CSV export.
- Lead Enrichment with simulated, fictional data and persistent shared lead updates.
- Lead Qualification with a transparent 100-point sample score and shared status updates.
- Administrator workspace for managing accounts and viewing/editing leads across accounts.
- Pending account approval/rejection with persistent in-app decision notifications.
- Responsive navigation, bright/dark themes, account creation, sign-in, and sign-out.

Lead records are stored in MariaDB and scoped to the signed-in account. Find Leads search history and the selected theme remain in browser `localStorage`; search history is keyed per account. Existing records from earlier localStorage-only versions are not imported automatically.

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

The backend reads its local database settings from `backend/.env`; start from `backend/.env.example`. The frontend defaults to `http://localhost:3001/api`; copy `frontend/.env.example` to `frontend/.env.local` only to override that public API URL. Never put database credentials in frontend `VITE_*` variables because Vite embeds those values into public browser assets.

Administrators are provisioned locally with the backend `db:create-admin` command; public sign-up always creates a regular user. See [`backend/README.md`](backend/README.md) for the setup command.

## Project documentation

- [Tentative product requirements](docs/product-requirements.md)
- [Backend setup](backend/README.md)
- [System architecture, data model, and API status](docs/architecture.md)
- [QA scope, automated tests, and manual checklist](docs/testing-and-qa.md)
- [Local and Docker deployment instructions](docs/deployment.md)
- [Project demonstration guide](docs/demo-guide.md)
- [Internship report outline](docs/internship-report-outline.md)
- [Demonstration screenshots](docs/screenshots/)

## Current project limitations

The backend does not include email verification, password recovery, CSV/XLSX imports, a server-side CSV export endpoint, or real external scraping/enrichment. Database-backed operation requires a configured MariaDB account and a successful schema migration. Docker Compose still serves only the static frontend; a full containerized API/database deployment has not been configured or verified. See the architecture and QA documents for detailed scope and next steps.
