# Nexora Logistics Management System

Nexora Logistics Management System is a web application for managing shipments,
drivers, vehicles, dispatch assignments, delivery progress, and public shipment
tracking. It provides separate workflows for administrators, logistics staff,
drivers, and unauthenticated customers using the tracking page.

## Features

- Staff login and logout with role-based access for Admin, Logistics Staff, and
  Driver accounts.
- Admin management of staff accounts, driver profiles, and vehicle records.
- Shipment creation, search, status filtering, and eligible shipment updates.
- Cryptographically random shipment tracking numbers.
- Staff assignment of available drivers and vehicles, with transactional
  availability and capacity validation.
- Driver access to assigned shipments and delivery status updates.
- Shipment status history, including initial creation and delivery events.
- Cancellation of Pending or Assigned shipments.
- Public tracking with a limited response containing shipment route, current
  status, and status timeline.
- Operational dashboard statistics for Admin and Logistics Staff.

The application does not implement live GPS tracking, route optimization,
payments, external notifications, mobile apps, or reassignment of an already
assigned shipment.

## Technology Stack

### Frontend

- React 19 and JavaScript (ES modules)
- Vite
- React Router
- Tailwind CSS with the Vite plugin
- Lucide React icons
- React Context for authentication state

### Backend

- Node.js and Express 5
- REST API with JSON over HTTP
- `pg` PostgreSQL client
- `bcrypt` for password hashing
- `jsonwebtoken` for access tokens

### Database

- PostgreSQL
- SQL schema with primary/foreign keys, unique and CHECK constraints, indexes,
  and partial unique indexes for active assignments

### Security

- JWT authentication and role authorization
- bcrypt password hashing
- Helmet security headers and CORS configuration
- Login failure cooldown and public tracking rate limiting
- Database transactions for multi-record workflows
- Restricted public tracking response fields
- Environment-based secrets and configuration

### Development and verification tools

- npm
- ESLint
- Vite production build
- Node.js built-in test runner (`node --test`)
- Git and GitHub
- PostgreSQL command-line client (`psql`)

## Architecture

The project is a three-layer client-server application:

1. **Presentation:** React single-page application served during development by
   Vite.
2. **Application:** Express REST API, which authenticates requests, applies
   role checks, validates input, enforces business rules, and coordinates
   database transactions.
3. **Data:** PostgreSQL, accessed by the backend through the `pg` connection
   pool.

The browser communicates with the API; the API communicates with PostgreSQL.
Internal API calls use Bearer access tokens. Public tracking does not require
authentication. The frontend API base URL defaults to `http://localhost:5000`;
set the Vite build variable `VITE_API_URL` when the API is hosted elsewhere.

## Repository Structure

```text
nexora-logistics-semira-bereka/
├── .env.example
├── .gitignore
├── README.md
├── docs/
│   └── specification-decisions.md
├── client/
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── components/     # Shared UI and layouts
│       ├── context/        # Authentication state
│       ├── hooks/
│       ├── lib/            # API, constants, and formatting helpers
│       ├── pages/          # Public, staff, admin, and driver screens
│       ├── routes/
│       └── services/       # Frontend API service functions
└── server/
    ├── package.json
    ├── server.js
    ├── config/              # PostgreSQL connection pool
    ├── controllers/
    ├── database/
    │   └── schema.sql
    ├── middleware/
    ├── routes/
    ├── scripts/
    │   └── seedAdmin.js
    └── tests/
        └── requirements.integration.test.js
```

There is no root `package.json`; install dependencies and run scripts separately
in `client/` and `server/`.

## Prerequisites

- Node.js 20.19+ or 22.12+ and npm (Vite's declared Node.js engine range)
- PostgreSQL
- PostgreSQL command-line tools, including `psql` (and `createdb` if using the
  example database-creation command)
- Git to clone the repository

## Setup

Run the following commands from a PowerShell terminal at the repository root.

### 1. Get the project and install dependencies

```powershell
git clone https://github.com/semura135/nexora-logistics-semira-bereka.git
Set-Location nexora-logistics-semira-bereka

Set-Location client
npm install
Set-Location ..

Set-Location server
npm install
Set-Location ..
```

### 2. Create and initialize the database

Create a new, empty development database (or use an existing empty database):

```powershell
createdb -U postgres nexora_logistics
```

Apply the project schema:

```powershell
psql -U postgres -d nexora_logistics -f server/database/schema.sql
```

The schema creates the application tables and indexes. It is intended for a
new, empty database; do not apply it over an existing populated database without
first reviewing and backing up that database.

### 3. Configure environment variables

Copy the example file to a private root `.env` file and edit it:

```powershell
Copy-Item .env.example .env
```

Set values appropriate for your local PostgreSQL installation. The root
`.env.example` lists the supported backend configuration keys:

| Variable | Purpose |
|---|---|
| `PORT` | Backend HTTP port (defaults to `5000` in the server). |
| `CLIENT_URL` | Allowed browser origin for CORS. |
| `DATABASE_URL` | PostgreSQL connection string for the application database. |
| `JWT_SECRET` | Private signing secret for access tokens. |
| `TRUST_PROXY_HOPS` | Number of trusted proxy hops; use `0` when not behind a proxy. |
| `PUBLIC_TRACKING_RATE_LIMIT` | Public tracking request limit per IP per minute. |
| `CONTACT_SUBMISSION_RATE_LIMIT` | Public contact form submission limit per IP per 15 minutes (defaults to `8`). |
| `SMTP_HOST` | SMTP server hostname for Admin replies sent from the Inbox. |
| `SMTP_PORT` | SMTP server port (for example, `587` or `465`). |
| `SMTP_SECURE` | Optional `true` or `false`; defaults to `true` when `SMTP_PORT` is `465`. |
| `SMTP_USER` | Optional SMTP username (must be paired with `SMTP_PASS`). |
| `SMTP_PASS` | Optional SMTP password (must be paired with `SMTP_USER`). |
| `SMTP_FROM` | Sender address used on outbound reply emails. |
| `ADMIN_NAME` | Name for the initial seeded Admin. |
| `ADMIN_EMAIL` | Email for the initial seeded Admin. |
| `ADMIN_PASSWORD` | Password for the initial seeded Admin. |

Use a strong, private JWT secret and Admin password. Do not commit `.env` or
real credentials. The example values are placeholders, not usable credentials.
The seed script requires the three `ADMIN_*` values and stores the password as a
bcrypt hash.

For a frontend build that uses a non-default API URL, set `VITE_API_URL` in the
client build environment. The frontend otherwise uses `http://localhost:5000`.

### 3b. Run database migrations (existing databases)

For an already-initialized local database (`nexora_logistics` or
`nexora_logistics_test`), apply pending SQL migrations from `server/`:

```powershell
Set-Location server
npm run migrate
```

The migration runner tracks applied files in `schema_migrations`, executes each
new migration inside a transaction, and refuses non-local hosts or database
names other than `nexora_logistics` and `nexora_logistics_test`. To target a
different allowed local database explicitly, set `MIGRATE_DATABASE_URL` when
invoking the command. Fresh databases initialized from `server/database/schema.sql`
already include the contact inquiry tables and record `001_contact_inquiries`
in `schema_migrations`.

### 4. Seed the first Admin account

Run the seed script from `server/` after configuring `.env` and initializing the
database:

```powershell
Set-Location server
npm run seed:admin
```

If an account with the configured Admin email already exists, the script makes
no changes to it. It does not reset or print the account password.

### 5. Start the backend

In the `server/` directory:

```powershell
npm run dev
```

The API listens on port `5000` by default (or the configured `PORT`). The
`/api/health` endpoint requires a valid Bearer token.

### 6. Start the frontend

Open a second terminal and run from the repository root:

```powershell
Set-Location client
npm run dev
```

Vite prints the local development URL when it starts (normally
`http://localhost:5173`). Keep the backend running in the first terminal.

## Available Scripts

### `client/`

| Command | Purpose |
|---|---|
| `npm run dev` | Start the Vite development server. |
| `npm run build` | Create the production frontend build in `client/dist/`. |
| `npm run lint` | Run ESLint against the client source. |
| `npm test` | Run focused auth-storage tests with Node's test runner. |
| `npm run preview` | Preview a previously created Vite build locally. |

### `server/`

| Command | Purpose |
|---|---|
| `npm run dev` | Run the API with Node's watch mode. |
| `npm start` | Start the API without watch mode. |
| `npm run seed:admin` | Create the configured initial Admin if the email is not already present. |
| `npm run seed:admin:test` | Seed the Admin only in the guarded local integration-test database. |
| `npm run migrate` | Apply pending SQL migrations to the allowed local database. |
| `npm test` | Run the Node.js test suite. |

## Automated Tests and Limitations

Run the backend tests from `server/`:

```powershell
npm test
```

The integration suite requires `TEST_DATABASE_URL`, `JWT_SECRET`, and Admin
seed credentials in the root `.env`. `TEST_DATABASE_URL` must point to a
dedicated local database named `nexora_logistics_test`; the suite refuses all
other hosts and database names. Keep the application `DATABASE_URL` separate.

Create and initialize the dedicated test database, configure
`TEST_DATABASE_URL` in the root `.env`, then seed its Admin and run the suite
from `server/`:

```powershell
createdb -U postgres nexora_logistics_test
psql -U postgres -d nexora_logistics_test -f database/schema.sql
npm run seed:admin:test
npm test
```

The test seed script is also restricted to the local `nexora_logistics_test`
database. The suite creates tagged test records and deletes those records
during cleanup. Never point it at production or a database containing valuable
data.

The automated tests cover authentication and roles, user/driver lifecycle,
shipment creation and search, assignment concurrency and validation, delivery
and cancellation workflows, status history, dashboard data, public tracking
privacy, and rate limiting. The test suite is not a substitute for complete
formal acceptance testing, manual browser/responsive testing, or load testing.

## API Overview

All API paths are prefixed with `/api`. Endpoints that are not public require a
valid Bearer token, with authorization determined by the route's role checks.
Responses use JSON.

| Method | Path | Access / purpose |
|---|---|---|
| `POST` | `/api/auth/login` | Public login; rate limited. |
| `POST` | `/api/auth/logout` | Authenticated; invalidates previously issued tokens for that user. |
| `GET` | `/api/auth/me` | Authenticated; returns the current user. |
| `GET`, `POST` | `/api/users` | Admin lists or creates users. |
| `PUT` | `/api/users/:id` | Admin updates a user. |
| `GET` | `/api/drivers`, `/api/drivers/:id` | Admin and Staff read driver records. |
| `POST` | `/api/drivers` | Admin creates a driver account and profile. |
| `PUT` | `/api/drivers/:id` | Admin updates a driver. |
| `GET` | `/api/vehicles`, `/api/vehicles/:id` | Admin and Staff read vehicle records. |
| `POST` | `/api/vehicles` | Admin creates a vehicle. |
| `PUT` | `/api/vehicles/:id` | Admin updates a vehicle. |
| `GET`, `POST` | `/api/shipments` | Admin and Staff list or create shipments. |
| `PUT` | `/api/shipments/:id` | Admin and Staff update shipment details. |
| `PATCH` | `/api/shipments/:id/cancel` | Admin and Staff cancel eligible shipments. |
| `POST` | `/api/shipments/:id/assign` | Staff assigns an available driver and vehicle. |
| `PATCH` | `/api/shipments/:id/status` | Driver updates an assigned shipment's delivery status. |
| `GET` | `/api/driver/shipments` | Driver reads their assigned shipments. |
| `GET` | `/api/track/:trackingNumber` | Public shipment tracking; rate limited. |
| `GET` | `/api/public/track/:trackingNumber` | Public tracking alias; rate limited. |
| `GET` | `/api/dashboard`, `/api/dashboard/summary` | Admin and Staff dashboard statistics. |
| `POST` | `/api/contact` | Public contact and job inquiry submission (supports optional driver CV upload); rate limited. |
| `GET` | `/api/contact-messages` | Admin lists inquiries with optional `category` and `status` filters. |
| `GET` | `/api/contact-messages/:id` | Admin reads a single inquiry and its reply history. |
| `GET` | `/api/contact-messages/:id/attachment` | Admin downloads an inquiry's CV attachment. |
| `POST` | `/api/contact-messages/:id/read` | Admin marks a `new` inquiry as `read`. |
| `POST` | `/api/contact-messages/:id/replies` | Admin sends an SMTP email reply and logs delivery status (`sent` or `failed`). |
| `GET` | `/api/health` | Authenticated API health response. |

The public tracking response contains the tracking number, origin, destination,
current status, and status timeline. It does not return sender/receiver contact
details or internal notes. The API does not provide a reassignment endpoint.

## Security Notes

- Passwords are stored as bcrypt hashes.
- Protected routes verify JWTs, account activity, token version, and
  authorization role.
- Access tokens expire; logout and account deactivation invalidate previously
  issued tokens through the account's token version.
- Login attempts are limited by IP and normalized email. Repeated failures
  trigger a temporary cooldown.
- Public tracking requests are rate limited using the configured per-IP limit.
- Express trusts only the configured number of proxy hops. Configure
  `TRUST_PROXY_HOPS` to match a known proxy topology; do not blindly trust
  forwarded headers.
- Helmet adds security headers, CORS is restricted to `CLIENT_URL`, and request
  JSON bodies are size limited.
- The database enforces integrity constraints; multi-record operations use
  transactions.
- Keep secrets in the untracked root `.env` file and never in frontend code or
  source control.

## Project Status

The repository contains implemented frontend, backend, database schema, and
automated integration tests. The project is **not declared production-ready**.
Formal acceptance testing and completion of the documented test-results record,
performance/load testing, and deployment remain outstanding. Manual responsive
browser verification and final submission/presentation work should also be
completed as required by the supervisor.

The repository does not establish whether formal written supervisor approval
was received or whether pending requirements and deployment decisions were
confirmed. Current Version 1.1 requirements, implementation assumptions, and
unresolved items are summarized in
[docs/specification-decisions.md](docs/specification-decisions.md).

## Project Documentation

- [Version 1.1 specification decisions and implementation notes](docs/specification-decisions.md)
- [Database schema](server/database/schema.sql)
- [Backend integration tests](server/tests/requirements.integration.test.js)
- [Environment variable template](.env.example)
