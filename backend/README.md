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

The migration command creates the `users`, `sessions`, `leads`, and `notifications` tables and account-scoped indexes. Existing accounts keep access with the default `approved` status; new public registrations are `pending` until an administrator decides. Existing roles default to `user`. It also updates the earlier global lead indexes if present. It is safe to rerun. Old leads without an account owner remain unassigned and are not exposed to regular users.

### Create a local administrator

Public sign-up always creates a regular user. To create an administrator, run this once from Git Bash in the `backend/` directory, replacing the example password with a private value of 12–128 characters:

```bash
ADMIN_NAME='LeadFlow Administrator' \
ADMIN_EMAIL='admin@example.test' \
ADMIN_PASSWORD='replace_with_a_private_password' \
npm run db:create-admin
```

The command stores a scrypt password hash, creates the account with the `admin` role, and does not save the password to a file. Then sign in through the frontend. Admins can manage account roles, delete accounts, and manage all leads. The last administrator cannot be demoted or deleted, and admins cannot delete their own account.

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
| `GET` | `/api/admin/users` | Administrator-only account list and owned lead counts. |
| `PATCH` | `/api/admin/users/:id/status` | Approve or reject a pending registration and create a persistent user notification. |
| `PATCH` | `/api/admin/users/:id/role` | Administrator-only role change (`user` or `admin`). |
| `DELETE` | `/api/admin/users/:id` | Administrator-only account deletion; owned leads and sessions cascade-delete. |
| `GET` | `/api/notifications` | List the signed-in user's notifications. |
| `PATCH` | `/api/notifications/:id/read` | Mark one of the signed-in user's notifications as read. |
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

Administrator accounts can view and manage leads across all accounts through the lead routes. Regular users remain restricted to their own leads. New accounts cannot use lead routes until approved; rejected accounts can sign in only to view their decision notification. Role and account-status checks are enforced by the API; hiding navigation in the frontend is not the security boundary. Decision notifications are in-app only; no email service is configured.

Sessions are opaque random tokens stored only as SHA-256 hashes in MariaDB and sent to the browser in an HttpOnly, SameSite=Lax cookie. Passwords are hashed with Node.js scrypt. Unsafe requests with an Origin header must match `FRONTEND_ORIGIN`; configure HTTPS and `NODE_ENV=production` to enable the Secure cookie flag.

This is a local development backend, not a production-ready public service. Email verification, password recovery, rate limiting, CSV/XLSX import, a server-side CSV export endpoint, audit history, and actual external scraping/enrichment still need implementation. The simulated enrichment endpoint does not contact external sites.
