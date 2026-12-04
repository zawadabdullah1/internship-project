# LeadFlow Backend

This folder contains the Node.js/Express API and MariaDB schema for lead management. It supports lead CRUD, filtering, pagination, duplicate protection, bulk status/deletion, qualification, and simulated enrichment. It is not yet connected to the React frontend; the frontend still uses browser localStorage.

## Requirements

- Node.js 22 or newer and npm.
- XAMPP MariaDB running locally on port 3306.

## Configure MariaDB

Create the `leadflow` database and a dedicated local application user using XAMPP phpMyAdmin or the MariaDB command line. In phpMyAdmin's SQL tab, run the following after replacing the example password with a private password:

```sql
CREATE DATABASE IF NOT EXISTS leadflow CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS 'leadflow_app'@'localhost' IDENTIFIED BY 'replace_with_a_local_password';
GRANT ALL PRIVILEGES ON leadflow.* TO 'leadflow_app'@'localhost';
FLUSH PRIVILEGES;
```

In PowerShell from the project root:

```powershell
Copy-Item backend\.env.example backend\.env
```

Edit `backend\.env` with the database credentials you configured. Never commit this file or put database credentials in frontend `VITE_*` variables.

## Install, migrate, and run

```powershell
Set-Location C:\Users\asus\OneDrive\Desktop\project\backend
npm ci
npm test
npm run db:migrate
npm run dev
```

The migration command creates the `leads` table and indexes in the existing `leadflow` database. It is safe to rerun.

## API

The API listens on `http://localhost:3001` by default.

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | API liveness check. |
| `GET` | `/api/health/database` | Checks MariaDB with `SELECT 1`. |
| `GET` | `/api/leads` | Search/filter/sort/paginate leads. |
| `GET` | `/api/leads/stats` | Dynamic lead status totals. |
| `GET` | `/api/leads/:id` | Read a lead. |
| `POST` | `/api/leads` | Create a lead; duplicate keys return HTTP 409. |
| `PATCH` | `/api/leads/:id` | Validate and update a lead. |
| `DELETE` | `/api/leads/:id` | Delete a lead. |
| `POST` | `/api/leads/bulk-delete` | Delete selected IDs. |
| `PATCH` | `/api/leads/bulk-status` | Set selected leads to Qualified, Unqualified, or Pending. |
| `POST` | `/api/leads/:id/qualification` | Recalculate a lead's five-rule score. |
| `POST` | `/api/leads/qualification/bulk` | Recalculate selected leads. |
| `POST` | `/api/leads/:id/enrichment` | Fill up to three missing fields with clearly simulated `.example` values. |

List filters include `search`, `industry`, `location`, `status`, `minimumScore`, and `maximumScore`; pagination uses `page` and `limit`. Sort fields are `businessName`, `industry`, `location`, `leadScore`, and `dateAdded`; direction is `asc` or `desc`.

This is a local development backend, not a production-ready public service. Authentication, authorization, lead import, CSV export endpoints, additional schema migrations, frontend API integration, and actual external scraping/enrichment still need implementation. The simulated enrichment endpoint does not contact external sites.
