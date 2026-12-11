# LeadFlow — Tentative Product Requirements Document

| Document detail | Value |
| --- | --- |
| Status | Draft for review |
| Version | 0.1 |
| Last updated | 2026-12-11 |
| Product | LeadFlow |
| Project context | CSE internship project: Automated B2B Lead Generation and Data Enrichment Engine |

This is a tentative product requirements document for the current internship-project scope. It describes the implemented prototype and separates simulated capabilities from future production features.

## 1. Product overview

LeadFlow is a web application for organizing B2B business prospects. New users request access through sign-up; an administrator approves or rejects the request, and the decision is shown in an in-app notification. Approved users manage their own leads, while administrators can manage accounts and leads across the application. Discovery and enrichment are clearly labeled simulations.

The application is a frontend and Node.js/Express backend backed by MariaDB. It does not currently scrape external websites or retrieve real enrichment data.

## 2. Problem and opportunity

Small sales and business-development workflows often rely on scattered spreadsheets, making it difficult to organize prospects, track qualification, and keep contact information consistent. LeadFlow demonstrates a single workspace for managing lead records and provides a foundation for later integration with real data sources.

## 3. Goals and success criteria

### Product goals

- Provide a responsive CRM-style workspace for B2B lead records.
- Support account registration, sign-in, session restoration, and sign-out.
- Keep each user's lead records private to that account, except for authorized administrator access.
- Make lead status, qualification score, and simulated enrichment visible and editable.
- Demonstrate a clean path toward future backend and data-provider integrations.

### Success criteria

- A user can register, sign in, and sign out using the web interface.
- An administrator can manage accounts and access leads across accounts; regular users remain account-scoped.
- Public sign-up cannot grant administrator privileges.
- New accounts cannot access lead-management workflows until approved, and users can view the admin decision in-app.
- Unauthenticated users cannot access protected lead-management routes.
- Lead create, read, update, and delete operations persist in MariaDB.
- Dashboard totals and lead lists reflect the signed-in user's records; administrators can review all accounts' leads.
- Qualification changes and enrichment simulations persist without overwriting existing profile data.
- CSV output is usable and correctly escapes cell values.
- The main workflows adapt to desktop, tablet, and mobile layouts.

## 4. Users and roles

### Primary persona: Sales or business-development user

Needs to organize prospects, review contact information, prioritize follow-up, and export records for other workflows.

### Secondary persona: Project evaluator or maintainer

Needs to demonstrate the application architecture, authentication, lead lifecycle, and clearly disclosed mock data behavior.

### Application roles

- **User:** requests access through the public sign-up form; after approval, manages only their own lead records.
- **Administrator:** provisioned by a local backend command; can manage account roles, delete accounts, and view or manage all leads.

Public registration cannot assign administrator privileges. The MariaDB `root` account is a database administrator, not an application role.

## 5. Main user journey

1. A visitor submits the sign-up form and receives a pending account.
2. The visitor can sign in to a status page while awaiting a decision; lead routes remain blocked.
3. An administrator approves or rejects the pending account.
4. The user sees the persistent in-app decision notification; approved users enter the workspace, while rejected users remain on the status page.
5. Approved users review account-specific lead metrics, manage their own leads, and use simulated discovery, qualification, enrichment, and CSV export.
6. An administrator may review accounts, change account roles, delete accounts, and manage leads across accounts.
7. The user signs out from the profile menu.

## 6. Functional requirements

| ID | Priority | Requirement | Acceptance criteria |
| --- | --- | --- | --- |
| FR-01 | Must | Account registration and sign-in | Registration validates required fields and unique email and creates a pending account; sign-in reports invalid credentials without exposing account existence. |
| FR-02 | Must | Session management | The backend issues an HttpOnly session cookie, restores the signed-in user, and revokes the session on sign-out. |
| FR-03 | Must | Account isolation | Regular users can only read or change their own leads; authorized administrators can manage leads across accounts. |
| FR-04 | Must | Dashboard | Show lead totals and summaries calculated from the current user's records. |
| FR-05 | Must | Lead management | Create, view, edit, and delete leads; validate required data and prevent duplicates within an account. |
| FR-06 | Must | Search and organization | Search and filter leads, sort supported fields, paginate results, and select individual or visible records. |
| FR-07 | Must | Bulk actions | Support bulk status changes, selected-record deletion with confirmation, and selected-record export. |
| FR-08 | Must | Lead qualification | Score leads using five criteria worth 20 points each: valid business email, website, complete profile, relevant industry, and business phone. Categories are High (80–100), Medium (50–79), and Low (0–49). |
| FR-09 | Must | Simulated enrichment | Fill only missing fields with clearly identified fictional values; preserve existing values and never claim external retrieval. |
| FR-10 | Must | CSV export | Export lead data with correctly escaped cells and a descriptive filename. |
| FR-11 | Should | Discovery simulation | Present fictional sample businesses and allow users to filter and select records for their own workspace. Clearly label discovery as simulated. |
| FR-12 | Should | Preferences and responsive UI | Provide bright/dark appearance and usable layouts on desktop, tablet, and mobile. |
| FR-13 | Must | Clear feedback | Show validation, loading, empty, success, and error states for relevant user actions. |
| FR-14 | Must | Administrator account management | Provision administrators outside public sign-up; allow administrators to list accounts, change roles, and delete accounts while preventing self-deletion and removal of the last administrator. |
| FR-15 | Must | Account approval | Administrators can approve or reject pending registrations; only approved accounts can use lead-management routes. |
| FR-16 | Must | Decision notifications | Persist an in-app notification for each approval/rejection and show it to that account, including rejected users; support marking notifications read. |

## 7. Data requirements

The MariaDB schema contains:

- **Users**: account name, unique email, password hash, and timestamps.
- **Role and account status**: `user` or `admin`; `pending`, `approved`, or `rejected`. Public sign-ups default to `user` and `pending`; existing accounts and provisioned administrators are approved.
- **Sessions**: a hash of the session token, associated user, expiry, and creation time.
- **Notifications**: user-owned decision messages with read and creation timestamps.
- **Leads**: business profile, contact details, qualification status and score, enrichment metadata, dates, and owner ID.

Lead records are owned by a user through `owner_id`. Normalized email, website, and business identity fields support per-account duplicate prevention. Browser localStorage is used for appearance and per-account search-history preferences, not as the authoritative lead store.

## 8. Non-functional requirements

- **Security:** Hash passwords; store only hashes of session tokens; use HttpOnly cookies; validate input; enforce account ownership and configured origin checks.
- **Privacy:** Do not expose password hashes or session data in the UI or documentation; only administrators may access leads across accounts.
- **Reliability:** Surface API and database errors clearly; do not show success when persistence fails.
- **Usability:** Use clear labels, confirmations for destructive actions, keyboard-accessible controls, and responsive layouts.
- **Maintainability:** Keep API/data operations separate from UI components and retain a consistent lead object shape.
- **Configuration:** Keep database credentials in backend environment configuration; never put secrets in frontend variables.

## 9. Scope exclusions and current limitations

The following are not part of the current prototype:

- Real scraping, external data-provider calls, or real enrichment.
- CSV/XLSX import or a server-side export API.
- Email verification, password recovery, multi-factor authentication, or account lockout.
- Email delivery of approval decisions; notifications are in-app only.
- Organization/team sharing and multi-tenant workspaces.
- Rate limiting, audit history, billing, and production security hardening.
- A full Docker Compose stack for the API and database.
- Automatic import of leads from the previous localStorage-only version.

## 10. Technical constraints

- Frontend: React, JSX, React Router, Vite, Tailwind CSS, and Lucide React.
- Backend: Node.js 22 or newer, Express, `mysql2`, and `dotenv`.
- Database: MariaDB, with schema changes applied by the backend migration command.
- Authentication: server-managed sessions conveyed through an HttpOnly cookie.
- The current Docker deployment serves the static frontend only; backend and database setup remain separate.

## 11. Risks and assumptions

- Database-backed behavior depends on a correctly configured MariaDB service, application user, environment file, and successful migration.
- Simulated discovery and enrichment are suitable for demonstration but must not be presented as real external data retrieval.
- Users with records from the previous browser-only implementation must export or migrate those records separately; automatic import is not implemented.
- Administrator access is limited to this prototype's local account and lead management. Team sharing and multi-tenant workspace rules remain future product decisions.

## 12. Suggested future decisions

1. Should administrators be able to suspend accounts or reset passwords?
2. Which real lead sources and enrichment providers are acceptable, and what are their usage and privacy constraints?
3. Which import formats, maximum file sizes, and validation rules should be supported?
4. What deployment target, backup strategy, availability target, and data-retention policy are required?
5. Should leads be shareable across a team or remain private to each user?

## 13. Current verification status

The backend and frontend automated test suites and frontend production build passed during development. The local MariaDB schema migration, database health check, and account registration were subsequently confirmed during setup. Not every lead workflow or cross-account scenario has been manually verified end to end; consult [testing and QA](testing-and-qa.md) for the current test scope and remaining manual checks.
