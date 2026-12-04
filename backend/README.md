# LeadFlow Backend

This folder contains the Node.js/Express API and MariaDB schema for account authentication and lead management. The React frontend uses this API for registration, login/logout, session restoration, and account-owned lead workflows.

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

The migration command creates the `users`, `sessions`, and `leads` tables and account-scoped indexes. It also updates the earlier global lead indexes if present. It is safe to rerun. Old leads without an account owner remain unassigned and are not exposed to newly registered accounts.

## API

The API listens on `http://localhost:3001` by default.

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | API liveness check. |
| `GET` | `/api/health/database` | Checks MariaDB with `SELECT 1`. |
| `POST` | `/api/auth/register` | Create an account and start a session. |
| `POST` | `/api/auth/login` | Verify credentials and start a session. |
| `POST` | `/api/auth/logout` | Revoke the current session and clear its cookie. |
| `GET` | `/api/auth/me` | Return the current authenticated account. |
| `GET` | `/api/leads` | Authenticated search/filter/sort/pagination for the account's leads. |
| `GET` | `/api/leads/stats` | Authenticated dynamic lead status totals. |
| `GET` | `/api/leads/:id` | Read an account-owned lead. |
| `POST` | `/api/leads` | Create an account-owned lead; duplicate keys return HTTP 409. |
| `PATCH` | `/api/leads/:id` | Validate and update an account-owned lead. |
| `DELETE` | `/api/leads/:id` | Delete an account-owned lead. |
| `POST` | `/api/leads/bulk-delete` | Delete selected account-owned IDs. |
| `PATCH` | `/api/leads/bulk-status` | Set selected account-owned leads to Qualified, Unqualified, or Pending. |
| `POST` | `/api/leads/:id/qualification` | Recalculate an account-owned lead's five-rule score. |
| `POST` | `/api/leads/qualification/bulk` | Recalculate selected account-owned leads. |
| `POST` | `/api/leads/:id/enrichment` | Fill up to three missing fields with clearly simulated `.example` values. |

List filters include `search`, `industry`, `location`, `status`, `minimumScore`, and `maximumScore`; pagination uses `page` and `limit`. Sort fields are `businessName`, `industry`, `location`, `leadScore`, and `dateAdded`; direction is `asc` or `desc`.

Sessions are opaque random tokens stored only as SHA-256 hashes in MariaDB and sent to the browser in an HttpOnly, SameSite=Lax cookie. Passwords are hashed with Node.js scrypt. Unsafe requests with an Origin header must match `FRONTEND_ORIGIN`; configure HTTPS and `NODE_ENV=production` to enable the Secure cookie flag.

This is a local development backend, not a production-ready public service. Email verification, password recovery, rate limiting, CSV/XLSX import, a server-side CSV export endpoint, audit history, and actual external scraping/enrichment still need implementation. The simulated enrichment endpoint does not contact external sites.
