# LeadFlow Backend

This folder contains the separate Node.js/Express API. It currently provides API and MariaDB health checks only; lead CRUD, authentication, and schema migrations have not been implemented. The React frontend continues to use browser localStorage for lead records.

## Requirements

- Node.js 22 or newer and npm.
- The XAMPP MariaDB service running locally on port 3306.

## Configure MariaDB

Create a database and a dedicated local application user using XAMPP phpMyAdmin or the MariaDB command line. In phpMyAdmin's SQL tab, run the following after replacing the example password with a private password:

```sql
CREATE DATABASE leadflow CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'leadflow_app'@'localhost' IDENTIFIED BY 'replace_with_a_local_password';
GRANT ALL PRIVILEGES ON leadflow.* TO 'leadflow_app'@'localhost';
FLUSH PRIVILEGES;
```

In PowerShell, from the project root:

```powershell
Copy-Item backend\.env.example backend\.env
```

Edit `backend\.env` with the same database name, user, and password. Never commit this file or put database credentials in frontend `VITE_*` variables.

## Install and run

```powershell
Set-Location backend
npm ci
npm test
npm run dev
```

The API listens on `http://localhost:3001` by default:

- `GET /api/health` checks that the API process is responding.
- `GET /api/health/database` runs `SELECT 1` against MariaDB and returns HTTP 503 if configuration or connectivity is unavailable.

The API is not yet connected to the frontend lead workflows. Add and test lead endpoints and database migrations before switching the frontend from localStorage.
